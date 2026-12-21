using System;
using System.IO;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Windows.Forms;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
public class Host:Form{
 CoreWebView2CompositionController cc;
 string[] steps;string game;int status=1;
 protected override bool ShowWithoutActivation {get{return true;}}
 protected override CreateParams CreateParams {get{var c=base.CreateParams;c.ExStyle|=0x08000000;return c;}}
 static void Log(string v){Console.WriteLine(v);}
 Host(string[] args){
#if ONLINE_QA
  var uri=new Uri(args[0],UriKind.Absolute);
  bool test=uri.Scheme=="http"&&uri.Host=="127.0.0.1";
  bool site=uri.Scheme=="https"&&(uri.Host=="shrjy.pangruitao.com"||uri.Host=="tfgta.com")&&uri.IsDefaultPort;
  if((!test&&!site)||!String.IsNullOrEmpty(uri.UserInfo))throw new ArgumentException("Invalid game origin");
  game=uri.AbsoluteUri;
#else
  game=Path.GetFullPath(args[0]);
#endif
  steps=File.ReadAllLines(args[1],Encoding.UTF8);
  ShowInTaskbar=false;Opacity=0;FormBorderStyle=FormBorderStyle.None;
  StartPosition=FormStartPosition.Manual;Location=new Point(-16000,-14000);AutoScaleMode=AutoScaleMode.None;
  ClientSize=new Size(int.Parse(args[2]),int.Parse(args[3]));
  var limit=new System.Windows.Forms.Timer();limit.Interval=600000;limit.Tick+=delegate{Log("ERROR timeout");limit.Stop();Close();};limit.Start();
  Shown+=async delegate{
   try{
    string dir=args.Length>4?args[4]:"profile";
    var env=await CoreWebView2Environment.CreateAsync(null,Path.GetFullPath(dir),new CoreWebView2EnvironmentOptions("--disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --disable-features=CalculateNativeWinOcclusion --force-device-scale-factor=1"));
    cc=await env.CreateCoreWebView2CompositionControllerAsync(Handle);cc.Bounds=ClientRectangle;cc.IsVisible=true;
    var e=cc.CoreWebView2;e.IsMuted=true;e.ProcessFailed+=(a,b)=>Log("ERROR renderer "+b.ProcessFailedKind);
    await e.AddScriptToExecuteOnDocumentCreatedAsync("window.faults=[]; window.addEventListener('error',e=>window.faults.push('error '+e.message+' at '+e.lineno)); window.addEventListener('unhandledrejection',e=>window.faults.push('rejection '+String(e.reason)));");
    var ready=new TaskCompletionSource<bool>();e.NavigationCompleted+=(a,b)=>ready.TrySetResult(b.IsSuccess);e.Navigate(new Uri(game).AbsoluteUri);
    if(!await ready.Task)throw new Exception("load");
    // An asynchronous cover is visible before Defer/async work finishes.
    // Wait for the ready screen itself and fail early on application errors.
    var boot=System.Diagnostics.Stopwatch.StartNew();
    bool coverCaptured=false;
    while(true){
      var loading=await e.ExecuteScriptAsync("Boolean(document.getElementById('splash') && !document.getElementById('splash').hidden && !window.faults.length && document.getElementById('loadRetry')?.hidden)");
      if(loading!="true")break;
      if(boot.ElapsedMilliseconds>90000)throw new Exception("Timed out waiting for the game to start");
      if(!coverCaptured && args.Length>5){
        using(var image=File.Create(args[5])) await e.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,image);
        coverCaptured=true;
      }
      await Task.Delay(80);
    }
    await Task.Delay(160);Log(await e.ExecuteScriptAsync("[document.title,document.getElementById('splash')?.hidden,innerWidth,innerHeight,window.faults]"));
    foreach(var raw in steps){
     var s=raw.Trim();if(s.Length==0||s[0]=='#')continue;
     var a=s.Split(' ');
     if(s.StartsWith(":wait ")){await Task.Delay(int.Parse(a[1]));continue;}
     // Change the actual WebView bounds so rotation also exercises the
     // canvas renderer, resize handlers and pointer release path.
     if(s.StartsWith(":viewport ")){
       int w=int.Parse(a[1]),h=int.Parse(a[2]);
       if(w<200||h<200||w>4096||h>4096)throw new ArgumentOutOfRangeException("viewport");
       ClientSize=new Size(w,h);cc.Bounds=ClientRectangle;
       var limitSize=System.Diagnostics.Stopwatch.StartNew();
       while(await e.ExecuteScriptAsync("innerWidth=== "+w+" && innerHeight=== "+h)!="true"){
         if(limitSize.ElapsedMilliseconds>5000)throw new Exception("Viewport resize timed out");
         await Task.Delay(30);
       }
       await Task.Delay(90);
       continue;
     }
     if(s.StartsWith(":until ")){
       var check=System.Diagnostics.Stopwatch.StartNew();
       while(await e.ExecuteScriptAsync("Boolean("+s.Substring(7)+")")!="true"){
         if(check.ElapsedMilliseconds>18000){var err=await e.ExecuteScriptAsync("[window.faults,document.getElementById('onStatus')?.innerText,document.getElementById('sheet')?.className]");throw new Exception("Timed out "+s+" "+err);}
         await Task.Delay(120);
       }
       continue;
     }
     if(s.StartsWith(":movie ")){
       string prefix=a[1];
       int segment=int.Parse(a[2]),start=int.Parse(a[3]),count=int.Parse(a[4]),step=a.Length>5?int.Parse(a[5]):1,pause=a.Length>6?int.Parse(a[6]):7;
       var watch=System.Diagnostics.Stopwatch.StartNew();
       Directory.CreateDirectory(prefix);
       string initial=await e.ExecuteScriptAsync("(()=>{try{return pv.start("+segment+")}catch(x){return 'ERROR '+x.stack}})()");
       Log("start "+initial);if(initial.Contains("ERROR")||initial=="null")throw new Exception(initial);
       await Task.Delay(170);
       for(int n=0;n<count;n++){
         int idx=start+n*step;
         string call=await e.ExecuteScriptAsync("(()=>{try{return pv.frame("+idx+")}catch(x){return 'ERROR '+x.stack}})()");
         if(call=="null"||call.Contains("ERROR"))throw new Exception(call);
         if(pause>0)await Task.Delay(pause);
         using(var stream=File.Create(Path.Combine(prefix,idx.ToString("D4")+".jpg"))) await e.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Jpeg,stream);
         if(n%30==0||n==count-1||step!=1)Log(prefix+" "+idx+" "+watch.ElapsedMilliseconds+" "+call);
       }
       string snd=await e.ExecuteScriptAsync("pv.audio()");
       File.WriteAllText(prefix+"-events.json",snd,new UTF8Encoding(false));
       continue;
     }
     if(s.StartsWith(":grab ")){using(var f=File.Create(s.Substring(6)))await e.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);continue;}
     var result=await e.ExecuteScriptAsync("(()=>{try{return ("+s+")}catch(err){return 'ERROR '+err.stack}})()");
     if(result!="null")Log(result);
    }
    var verify=await e.ExecuteScriptAsync("[window.faults,performance.getEntriesByType('resource').length]");Log("Check "+verify);
#if ONLINE_QA
    status=verify.StartsWith("[[],")?0:2;
#else
    status=verify=="[[],0]"?0:2;
#endif
   }catch(Exception error){Log("ERROR "+error);}
   finally{if(cc!=null)cc.Close();limit.Stop();Close();}
  };
 }
 [STAThread]public static int Main(string[]args){Console.OutputEncoding=new UTF8Encoding(false);Application.EnableVisualStyles();using(var f=new Host(args)){Application.Run(f);return f.status;}}
}
