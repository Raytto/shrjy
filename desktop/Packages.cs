using System;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;

namespace ChengduPark {
    // A game asset update cannot change the installed Windows shell.
    internal sealed class DesktopInstallRequired : Exception {}

    // Only the site's immutable browser resources are updatable. Nothing in
    // the downloaded manifest is used as a local path or an executable name.
    internal sealed class Package {
        internal const int PageLimit=3<<20, CityLimit=64<<20, PosterLimit=4<<20;
        internal readonly byte[] Page, City, Poster;
        internal readonly string Release, Digest, Script, Image;
        internal readonly int Size;
        internal string Identity { get { return Release+":"+Digest; } }

        internal static byte[] Resource(string key) {
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream(key))
            using(var reader=new BinaryReader(stream)) return reader.ReadBytes((int)stream.Length);
        }
        internal static string Hash(byte[] bytes) {
            using(var sha=SHA256.Create())
                return BitConverter.ToString(sha.ComputeHash(bytes)).Replace("-","").ToLowerInvariant();
        }
        static string Read(string html,string pattern) {
            var found=Regex.Match(html,pattern,RegexOptions.CultureInvariant,TimeSpan.FromSeconds(1));
            if(!found.Success)throw new InvalidDataException("Missing release metadata");
            return found.Groups[1].Value;
        }
        internal Package(byte[] input) {
            if(input.Length<1 || input.Length>PageLimit)throw new InvalidDataException();
            var html=new UTF8Encoding(false,true).GetString(input);
            // A page served for this request may contain a one-use visit proof.
            // No cookies, account state, or proof belong in the offline copy.
            const string token="const visit='[^'\\r\\n]*';";
            if(Regex.Matches(html,token).Count!=1)throw new InvalidDataException();
            html=Regex.Replace(html,token,"const visit='';");
            Page=Encoding.UTF8.GetBytes(html);
            string version=Read(html,@"id=""loadVersion"">(V[0-9]+\.[0-9]+\.[0-9]+)<");
            Release=version+"-"+Read(html,@"<meta name=""park-build"" content=""([0-9a-f]{16})"">");
            Digest=Read(html,@"<meta name=""park-package"" content=""([0-9a-f]{64})"">");
            Script="/city-"+Digest.Substring(0,16)+".js";
            Image=Read(html,@"<link rel=""preload"" as=""image"" href=""(/vista-[0-9a-f]{16}\.webp)""");
            Size=int.Parse(Read(html,@"const size=([0-9]{1,8}),sha='"));
            if(Size<1 || Size>CityLimit || !html.Contains("const size="+Size+",sha='"+Digest+"',src='"+Script+"';"))
                throw new InvalidDataException("Inconsistent game package");
        }
        internal Package(Package meta,byte[] city,byte[] poster) {
            Page=meta.Page; Release=meta.Release; Digest=meta.Digest; Size=meta.Size;
            Script=meta.Script; Image=meta.Image;
            if(city.Length!=Size || Hash(city)!=Digest || poster.Length<1 || poster.Length>PosterLimit ||
               Image!="/vista-"+Hash(poster).Substring(0,16)+".webp")
                throw new InvalidDataException("Invalid game payload");
            City=city; Poster=poster;
        }
        internal static Package BuiltIn() {
            return new Package(new Package(Resource("page")),Resource("city"),Resource("poster"));
        }
    }

    internal sealed class PackageStore : IDisposable {
        readonly string folder;
        readonly Uri site;
        readonly HttpClient http;
        const string Magic="ParkWin1";

        internal PackageStore(string path,Uri origin) {
            folder=path; site=origin;
            var settings=new HttpClientHandler { AllowAutoRedirect=false, UseCookies=false,
                AutomaticDecompression=DecompressionMethods.GZip|DecompressionMethods.Deflate };
            http=new HttpClient(settings);
            http.DefaultRequestHeaders.CacheControl=new CacheControlHeaderValue{NoCache=true,NoStore=true};
            http.DefaultRequestHeaders.UserAgent.ParseAdd("ChengduParkPC/1.0");
        }
        public void Dispose(){ http.Dispose(); }
        string Active { get { return Path.Combine(folder,"active.pack"); } }
        string Previous { get { return Path.Combine(folder,"previous.pack"); } }
        static byte[] Part(BinaryReader reader,int max) {
            int length=reader.ReadInt32();
            if(length<1 || length>max)throw new InvalidDataException();
            var bytes=reader.ReadBytes(length);
            if(bytes.Length!=length)throw new EndOfStreamException();
            return bytes;
        }
        static Package Open(string path) {
            using(var input=new BinaryReader(File.Open(path,FileMode.Open,FileAccess.Read,FileShare.Read|FileShare.Delete))) {
                if(Encoding.ASCII.GetString(input.ReadBytes(8))!=Magic)throw new InvalidDataException();
                string digest=Encoding.ASCII.GetString(input.ReadBytes(64));
                var html=Part(input,Package.PageLimit);
                if(Package.Hash(html)!=digest)throw new InvalidDataException();
                var p=new Package(new Package(html),Part(input,Package.CityLimit),Part(input,Package.PosterLimit));
                if(input.BaseStream.Position!=input.BaseStream.Length)throw new InvalidDataException();
                return p;
            }
        }
        internal Package Local() {
            foreach(var path in new[]{Active,Previous}) {
                try { if(File.Exists(path))return Open(path); }
                catch(IOException){} catch(InvalidDataException){} catch(UnauthorizedAccessException){}
                catch(DecoderFallbackException){} catch(RegexMatchTimeoutException){}
            }
            return Package.BuiltIn();
        }
        void Commit(Package pack,CancellationToken cancel) {
            Directory.CreateDirectory(folder);
            var temp=Path.Combine(folder,Guid.NewGuid().ToString("N")+".part");
            try {
                using(var file=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None))
                using(var writer=new BinaryWriter(file)) {
                    writer.Write(Encoding.ASCII.GetBytes(Magic+Package.Hash(pack.Page)));
                    foreach(var bytes in new[]{pack.Page,pack.City,pack.Poster}) {
                        writer.Write(bytes.Length); writer.Write(bytes);
                    }
                    file.Flush(true);
                }
                if(Open(temp).Identity!=pack.Identity)throw new InvalidDataException();
                cancel.ThrowIfCancellationRequested();
                if(File.Exists(Active))File.Replace(temp,Active,Previous);
                else File.Move(temp,Active);
            } finally { if(File.Exists(temp))File.Delete(temp); }
        }

        internal async Task<string> Check(CancellationToken cancel,int timeout=6000) {
            using(var limit=CancellationTokenSource.CreateLinkedTokenSource(cancel))
            using(var request=new HttpRequestMessage(HttpMethod.Head,site)) {
                limit.CancelAfter(timeout);
                using(var response=await http.SendAsync(request,HttpCompletionOption.ResponseHeadersRead,limit.Token).ConfigureAwait(false)) {
                    if(response.StatusCode!=HttpStatusCode.OK || !response.Headers.Contains("X-Park-Build"))
                        throw new HttpRequestException("No build available");
                    var release=String.Join("",response.Headers.GetValues("X-Park-Build"));
                    if(!Regex.IsMatch(release,@"\AV[0-9]+\.[0-9]+\.[0-9]+-[0-9a-f]{16}\z"))
                        throw new InvalidDataException("Invalid release");
                    if(response.Headers.Contains("X-Park-Min-PC")){
                        var raw=String.Join(",",response.Headers.GetValues("X-Park-Min-PC"));
                        Version floor;
                        if(!Regex.IsMatch(raw,@"\A[0-9]+\.[0-9]+\.[0-9]+\z") || !Version.TryParse(raw,out floor))
                            throw new InvalidDataException("Invalid Windows minimum");
                        if(Assembly.GetExecutingAssembly().GetName().Version<floor)
                            throw new DesktopInstallRequired();
                    }
                    return release;
                }
            }
        }
        async Task<byte[]> Fetch(Uri url,int max,CancellationToken cancel,IProgress<int> progress=null) {
            using(var limit=CancellationTokenSource.CreateLinkedTokenSource(cancel)) {
                limit.CancelAfter(progress==null?20000:120000);
                using(var response=await http.GetAsync(url,HttpCompletionOption.ResponseHeadersRead,limit.Token).ConfigureAwait(false))
                using(limit.Token.Register(response.Dispose)) {
                    if(response.StatusCode!=HttpStatusCode.OK)throw new HttpRequestException("Unavailable");
                    using(var input=await response.Content.ReadAsStreamAsync().ConfigureAwait(false))
                    using(var output=new MemoryStream()) {
                        int n,last=-1; var block=new byte[65536];
                        while((n=await input.ReadAsync(block,0,block.Length,limit.Token).ConfigureAwait(false))>0) {
                            if(output.Length+n>max)throw new InvalidDataException("File too large");
                            output.Write(block,0,n);
                            int percent=(int)(output.Length*100/max);
                            if(progress!=null && percent!=last){progress.Report(percent);last=percent;}
                        }
                        limit.Token.ThrowIfCancellationRequested();
                        return output.ToArray();
                    }
                }
            }
        }
        internal async Task<Package> Update(string release,Package current,CancellationToken cancel,IProgress<int> progress) {
            var meta=new Package(await Fetch(site,Package.PageLimit,cancel).ConfigureAwait(false));
            if(meta.Release!=release)throw new InvalidDataException("Release changed during download");
            byte[] city=meta.Digest==current.Digest?current.City:
                await Fetch(new Uri(site,meta.Script),meta.Size,cancel,progress).ConfigureAwait(false);
            byte[] image=meta.Image==current.Image?current.Poster:
                await Fetch(new Uri(site,meta.Image),Package.PosterLimit,cancel).ConfigureAwait(false);
            var next=new Package(meta,city,image);
            if(await Check(cancel).ConfigureAwait(false)!=release)
                throw new InvalidDataException("Release changed during verification");
            Commit(next,cancel);
            return next;
        }
    }
}
