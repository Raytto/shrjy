using System;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace ChengduPark {
    internal sealed class Game : Form {
        static readonly Uri Local=new Uri("https://chengdu-park.invalid/");
        readonly Uri site;
        readonly bool diagnostic;
        readonly System.Windows.Forms.Timer memory=new System.Windows.Forms.Timer{Interval=5000};
        readonly System.Windows.Forms.Timer startup=new System.Windows.Forms.Timer{Interval=12000};
        readonly CancellationTokenSource lifetime=new CancellationTokenSource();
        readonly Label status=new Label{Dock=DockStyle.Fill,ForeColor=Color.White,TextAlign=ContentAlignment.MiddleCenter};
        CancellationTokenSource checking;
        CoreWebView2Environment engine;
        CoreWebView2Controller controller;
        CoreWebView2 web;
        PackageStore store;
        Package package;
        string displayed,notice;
        bool closing,resume,fullscreen;
        Rectangle window;
        FormWindowState state;
        ulong navigation;

        [STAThread]
        static void Main(string[] args) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
            bool check=Array.IndexOf(args,"--check")>=0;
            Uri origin=new Uri("https://tfgta.com/"+(check?"?qa=1":""));
#if TEST_HOST
            if(args.Length!=2 || !check || !Uri.TryCreate(args[1],UriKind.Absolute,out origin) ||
               origin.Scheme!="http" || origin.Host!="127.0.0.1" || origin.AbsolutePath!="/")return;
#endif
            using(var app=new Game(origin,check))Application.Run(app);
        }
        Game(Uri origin,bool check) {
            var player=new UriBuilder(origin);
            player.Query=String.IsNullOrEmpty(origin.Query)?"play=1":origin.Query.Substring(1)+"&play=1";
            site=player.Uri; diagnostic=check;
            Text="天府 GTA"; Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
            AutoScaleMode=AutoScaleMode.None; BackColor=Color.FromArgb(10,24,39);
            var area=Screen.PrimaryScreen.WorkingArea;
            double scale=Math.Min(1,Math.Min((area.Width-32)/1280.0,(area.Height-64)/720.0));
            MinimumSize=new Size(640,400); ClientSize=new Size((int)(1280*scale),(int)(720*scale));
            StartPosition=FormStartPosition.CenterScreen;
            if(check){StartPosition=FormStartPosition.Manual;Location=new Point(-6000,-3000);ShowInTaskbar=false;}
            status.Text="正在加载成都街区…";Controls.Add(status);
            memory.Tick+=(s,e)=>ReportMemory();
            startup.Tick+=(s,e)=>{startup.Stop();if(!closing && displayed==null)Fallback();};
            Shown+=Start;
        }
        protected override bool ShowWithoutActivation { get {return diagnostic;} }
        async void Start(object sender,EventArgs e) {
            try {
                string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"ChengduParkPC");
                // A separate WebView2 profile keeps browser cookies and the old PC saves untouched.
                string custom=Environment.GetEnvironmentVariable("WEBVIEW2_USER_DATA_FOLDER");
                if(diagnostic && String.IsNullOrEmpty(custom))throw new InvalidOperationException("An isolated QA profile is required");
                string cache=String.IsNullOrEmpty(custom)?profile:custom;
                store=new PackageStore(Path.Combine(cache,"Packages"),site);
                var check=StartupRelease();
                var read=Task.Run(()=>store.Local());
                engine=await CoreWebView2Environment.CreateAsync(null,Path.Combine(profile,"Profile"));
                if(closing)return;
                controller=await engine.CreateCoreWebView2ControllerAsync(Handle);
                if(closing){controller.Close();return;}
                controller.DefaultBackgroundColor=BackColor;
                controller.AcceleratorKeyPressed+=Shortcut;
                web=controller.CoreWebView2;
                web.Settings.AreHostObjectsAllowed=false;
                web.Settings.AreDefaultContextMenusEnabled=false;
                web.Settings.AreBrowserAcceleratorKeysEnabled=false;
                web.Settings.AreDevToolsEnabled=diagnostic;
                web.Settings.IsStatusBarEnabled=false;
                web.Settings.IsZoomControlEnabled=false;
                web.Settings.IsPasswordAutosaveEnabled=false;
                web.Settings.IsBuiltInErrorPageEnabled=false;
                web.NewWindowRequested+=OpenDownload;
                web.PermissionRequested+=(s,a)=>a.State=CoreWebView2PermissionState.Deny;
                web.NavigationStarting+=Navigating;
                web.NavigationCompleted+=(s,a)=>{
                    if(a.NavigationId==navigation && (!a.IsSuccess || a.HttpStatusCode>=400) && !closing)Fallback();
                };
                web.WebMessageReceived+=Message;
                web.AddWebResourceRequestedFilter(Local+"*",CoreWebView2WebResourceContext.All);
                var root=site.GetLeftPart(UriPartial.Authority);
                web.AddWebResourceRequestedFilter(root+"/city-*",CoreWebView2WebResourceContext.All);
                web.AddWebResourceRequestedFilter(root+"/vista-*",CoreWebView2WebResourceContext.All);
                web.WebResourceRequested+=Resource;
                await web.AddScriptToExecuteOnDocumentCreatedAsync(Encoding.UTF8.GetString(Package.Resource("window")));
                package=await read;
                string live=await check;
                if(closing)return;
                ResizeView();status.Hide();
                if(live==package.Release)web.Navigate(site.AbsoluteUri);
                else {notice=notice??(live==null?"offline":"new");web.Navigate(Local.AbsoluteUri);}
            } catch(WebView2RuntimeNotFoundException){
                if(!closing) {
                    if(!diagnostic && MessageBox.Show(this,"需要 Microsoft Edge WebView2 运行时。打开微软官方下载页？",
                        Text,MessageBoxButtons.YesNo)==DialogResult.Yes)
                        System.Diagnostics.Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
                    Close();
                }
            } catch(Exception error) {
                if(!closing) {
                    status.Text="无法启动。请完整解压游戏，并检查 WebView2 运行时和本地文件夹权限。\n"+error.GetType().Name;
                    if(diagnostic)Console.Error.WriteLine(error);
                }
            }
        }
        // Only a deliberate click can open this fixed address in the system browser.
        void OpenDownload(object sender,CoreWebView2NewWindowRequestedEventArgs e) {
            e.Handled=true;
            const string Home="https://tfgta.com/";
            if(closing || !e.IsUserInitiated || e.Uri!=Home || displayed==null)return;
#if TEST_HOST
            Send("official-open:"+Home);
#else
            try {
                System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(Home){UseShellExecute=true});
            } catch(System.ComponentModel.Win32Exception) {Send("official-error");}
#endif
        }
        async Task<string> StartupRelease() {
            try {return await store.Check(lifetime.Token,3000);}
            catch(DesktopInstallRequired){notice="reinstall";return null;}
            catch(Exception){return null;}
        }
        static bool Same(Uri address,Uri root) {
            return address.Scheme==root.Scheme && address.Authority==root.Authority && address.UserInfo.Length==0;
        }
        void Navigating(object sender,CoreWebView2NavigationStartingEventArgs e) {
            Uri uri;
            if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out uri) || uri.AbsolutePath!="/" ||
               !(Same(uri,site)||Same(uri,Local))){e.Cancel=true;return;}
            Cancel();navigation=e.NavigationId;displayed=null;memory.Stop();startup.Stop();
            if(Same(uri,site))startup.Start();
        }
        void Fallback() {
            startup.Stop();resume=false;
            Uri current;
            if(Uri.TryCreate(web.Source,UriKind.Absolute,out current) && Same(current,Local))return;
            notice="offline";web.Navigate(Local.AbsoluteUri);
        }
        void Resource(object sender,CoreWebView2WebResourceRequestedEventArgs e) {
            var url=new Uri(e.Request.Uri);
            bool local=Same(url,Local);
            if(package==null || (!local && !Same(url,site)))return;
            var path=url.AbsolutePath;
            byte[] data=null;
            string mime="text/plain";
            if(e.Request.Method=="GET") {
                if(local && path=="/"){data=package.Page;mime="text/html; charset=utf-8";}
                else if(path==package.Script){data=package.City;mime="application/javascript; charset=utf-8";}
                else if(path==package.Image){data=package.Poster;mime="image/webp";}
            }
            if(data==null && !local)return; // The live site's HTML and services always use the actual HTTPS origin.
            string headers="Cache-Control: no-store\r\nContent-Type: "+mime+"\r\nX-Content-Type-Options: nosniff\r\n";
            if(local)headers+="Content-Security-Policy: default-src 'self' 'unsafe-inline' 'unsafe-eval' blob: data:; connect-src 'self' blob: data:; base-uri 'none'; object-src 'none'; frame-src 'none'\r\n";
            if(data!=null)headers+="Content-Length: "+data.Length+"\r\n";
            e.Response=engine.CreateWebResourceResponse(new MemoryStream(data??new byte[0],false),
                data==null?503:200,data==null?"Offline":"OK",headers);
        }
        void Send(string value) { if(!closing && displayed!=null)web.PostWebMessageAsString(value); }
        void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
            Uri from;
            if(closing || e.Source!=web.Source || !Uri.TryCreate(e.Source,UriKind.Absolute,out from) ||
               (!Same(from,site) && !Same(from,Local)))return;
            string value;
            try{value=e.TryGetWebMessageAsString();}catch(ArgumentException){return;}
            if(value==null || value.Length>128)return;
            if(value.StartsWith("ready:",StringComparison.Ordinal) && displayed==null) {
                startup.Stop();displayed=value.Substring(6);
                memory.Start();ReportMemory();
                if(resume && Same(from,site) && displayed==package.Identity)Send("resume");
                else if(displayed!=package.Identity)Send("new");
                else if(notice!=null)Send(notice);
                notice=null;resume=false;
                if(!diagnostic && ContainsFocus)controller.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
            } else if(value=="cancel")Cancel();
            else if((value=="online" || value=="update" || value=="refresh") && displayed!=null && checking==null)
                CheckEntry(value,Same(from,site));
        }
        void Cancel() {
            if(checking!=null){var old=checking;checking=null;old.Cancel();}
        }
        async void CheckEntry(string action,bool online) {
            // No admission on a stale client. Never navigate during an ongoing game
            // or replay an SMS, purchase, or avatar edit after an upgrade.
            using(var request=CancellationTokenSource.CreateLinkedTokenSource(lifetime.Token)) {
                checking=request;
                var token=request.Token;
                try {
                    string live=await store.Check(token);
                    token.ThrowIfCancellationRequested();
                    if(live!=package.Release || (online && displayed!=package.Identity)) {
                        Send("fetch");
                        var progress=new Progress<int>(amount=>{if(checking==request)Send("fetch:"+amount);});
                        var next=await store.Update(live,package,token,progress);
                        token.ThrowIfCancellationRequested();
                        package=next;
                    }
                    // The in-game dialog owns reset/keep and does its own final
                    // release check before reload. Feed that reload the verified files.
                    if(action=="refresh" || (online && displayed==package.Identity && action=="online"))Send("pass");
                    else {resume=action=="online";web.Navigate(site.AbsoluteUri);}
                } catch(DesktopInstallRequired) {
                    if(!token.IsCancellationRequested)Send("reinstall");
                } catch(Exception error) {
                    if(!token.IsCancellationRequested)Send(error is InvalidDataException?"error:package":"error:network");
                } finally {if(checking==request)checking=null;}
            }
        }
        [StructLayout(LayoutKind.Sequential)]
        struct MemoryStatus {
            public uint Length,Load;
            public ulong Total,Available,PageFile,FreePageFile,Virtual,FreeVirtual,ExtendedVirtual;
        }
        [DllImport("kernel32.dll")]
        static extern bool GlobalMemoryStatusEx(ref MemoryStatus status);
        void ReportMemory() {
            if(WindowState==FormWindowState.Minimized)return;
            var m=new MemoryStatus{Length=(uint)Marshal.SizeOf(typeof(MemoryStatus))};
            if(GlobalMemoryStatusEx(ref m))Send("memory:"+(m.Total>>20)+":"+(m.Available>>20)+":"+m.Load);
        }
        void Shortcut(object sender,CoreWebView2AcceleratorKeyPressedEventArgs e) {
            bool alt=e.PhysicalKeyStatus.IsMenuKeyDown!=0;
            if(e.VirtualKey!=(uint)Keys.F11 && !(alt && e.VirtualKey==(uint)Keys.Return))return;
            e.Handled=true;
            if(e.PhysicalKeyStatus.WasKeyDown==0 && e.PhysicalKeyStatus.IsKeyReleased==0)
                BeginInvoke(new Action(Toggle));
        }
        protected override bool ProcessCmdKey(ref Message msg,Keys keys) {
            if(keys==Keys.F11 || keys==(Keys.Alt|Keys.Enter)) {
                if((msg.LParam.ToInt64() & (1L<<30))==0)Toggle();
                return true;
            }
            return base.ProcessCmdKey(ref msg,keys);
        }
        void Toggle() {
            if(fullscreen) {
                FormBorderStyle=FormBorderStyle.Sizable;
                Bounds=window;WindowState=state;
            } else {
                state=WindowState;window=state==FormWindowState.Normal?Bounds:RestoreBounds;
                var monitor=Screen.FromControl(this);
                WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;
                Bounds=diagnostic?new Rectangle(window.Location,monitor.Bounds.Size):monitor.Bounds;
            }
            fullscreen=!fullscreen;ResizeView();
        }
        void ResizeView() {
            if(controller==null || closing)return;
            bool visible=WindowState!=FormWindowState.Minimized;
            if(visible)controller.Bounds=ClientRectangle;
            controller.IsVisible=visible;
        }
        protected override void OnResize(EventArgs e){base.OnResize(e);ResizeView();}
        protected override void OnMove(EventArgs e){
            base.OnMove(e);if(controller!=null&&!closing)controller.NotifyParentWindowPositionChanged();
        }
        protected override void OnActivated(EventArgs e) {
            base.OnActivated(e);
            if(controller!=null&&!closing&&!diagnostic)controller.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
        }
        protected override void OnFormClosed(FormClosedEventArgs e) {
            closing=true;Cancel();lifetime.Cancel();memory.Dispose();startup.Dispose();
            if(controller!=null)controller.Close();
            if(store!=null)store.Dispose();
            lifetime.Dispose();base.OnFormClosed(e);
        }
    }
}
