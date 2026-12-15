"""Private, loopback-only entry and session metrics for the hosted game."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from contextlib import closing
from http.cookies import SimpleCookie, CookieError
from pathlib import Path
from time import time
from os import environ, urandom
from urllib.parse import urlsplit, parse_qs
import ipaddress, re, sqlite3, hmac, secrets, json
DOMAIN = "shrjy.pangruitao.com"
STATE = Path(environ["STATE_DIRECTORY"])
SECRET = STATE / "owner.key"
if not SECRET.exists():
    with SECRET.open("xb") as h:
        h.write(urandom(32))
KEY = SECRET.read_bytes()
assert len(KEY) == 32
WEB = Path(__file__).resolve().parents[1] / "web"
HTML = (WEB / "index.html").read_bytes()
assert HTML.count(b"__VISIT_PROOF__") == 1 and b'id="gameVersion"' in HTML
BUILD = re.search(rb'id="gameVersion"[^>]*>(V[0-9.]+)<', HTML)[1].decode()
DB = STATE / "visits.sqlite3"
def open_db():
    return sqlite3.connect(DB, timeout=1.6, isolation_level=None)
with closing(open_db()) as con:
    con.executescript("""
      PRAGMA journal_mode=WAL;
      PRAGMA synchronous=NORMAL;
      PRAGMA secure_delete=ON;
      CREATE TABLE IF NOT EXISTS visits (
        id TEXT PRIMARY KEY, visitor_id TEXT NOT NULL, ip TEXT,
        device TEXT, os TEXT, browser TEXT, version TEXT NOT NULL,
        opened INTEGER NOT NULL, last_seen INTEGER NOT NULL,
        loaded INTEGER DEFAULT 0, played INTEGER DEFAULT 0, play_ms INTEGER DEFAULT 0,
        visible_ms INTEGER DEFAULT 0, last_event TEXT DEFAULT 'open',
        seq INTEGER DEFAULT 0, automated INTEGER DEFAULT 0, qa INTEGER DEFAULT 0);
      CREATE INDEX IF NOT EXISTS by_date ON visits(opened);
      CREATE INDEX IF NOT EXISTS by_visitor ON visits(visitor_id, opened);
      CREATE VIEW IF NOT EXISTS audience AS
       SELECT * FROM visits WHERE automated=0 AND qa=0;
      CREATE VIEW IF NOT EXISTS daily AS
       SELECT date(opened,'unixepoch','+8 hours') day, count(*) visits,
       count(DISTINCT visitor_id) visitors, sum(loaded) loaded, sum(played) sessions,
       count(DISTINCT CASE WHEN played=1 THEN visitor_id END) players,
       round(sum(play_ms)/60000.,2) total_minutes,
       round(avg(CASE WHEN played=1 THEN play_ms END)/1000.,1) avg_play_seconds
       FROM audience GROUP BY day;
    """)
def sign(tag, txt):
    return hmac.digest(KEY,(tag+txt).encode('ascii'),'sha256')[:16].hex()
def valid(tag, val):
    if not isinstance(val,str) or not re.fullmatch('[a-f0-9]{24}[.][a-f0-9]{32}',val):
        return False
    return hmac.compare_digest(sign(tag,val[:24]),val[25:])
def identify(ua, mobile):
    u=ua.lower()
    auto=int(any(s in u for s in ('bot','spider','crawler','curl/','wget/','preview','python-requests','headless','monitoring','facebookexternalhit','lighthouse','httpclient','go-http-client','uptime')) or not u)
    def first(pairs):
        return next((b for a,b in pairs if a in u),'Other')
    os=first([('iphone','iOS'),('ipad','iPadOS'),('android','Android'),('windows','Windows'),('cros','ChromeOS'),('macintosh','macOS'),('linux','Linux')])
    device='tablet' if 'ipad' in u or 'tablet' in u or 'android' in u and 'mobile' not in u else 'mobile' if mobile=='?1' or 'mobile' in u or 'iphone' in u else 'desktop'
    app=first([('micromessenger/','WeChat'),('edga/','Edge'),('edg/','Edge'),('opr/','Opera'),('samsungbrowser/','Samsung Internet'),('firefox/','Firefox'),('fxios/','Firefox'),('crios/','Chrome'),('chrome/','Chrome'),('safari/','Safari')])
    return device,os,app,auto
last_clean=0
def prune(c,now):
    global last_clean
    if now-last_clean>3600:
        c.execute("UPDATE visits SET ip=NULL WHERE opened<? AND ip IS NOT NULL",(now-30*86400,))
        c.execute("DELETE FROM visits WHERE opened<?",(now-180*86400,))
        last_clean=now
class Web(BaseHTTPRequestHandler):
    server_version='Park'
    sys_version=''
    def setup(self):
        super().setup()
        self.connection.settimeout(3)
    def log_message(self,*_):
        pass
    def result(self,code,blob=b'',cookie=None):
        self.send_response(code)
        self.send_header('Cache-Control','private, no-store')
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(blob)))
        if cookie:
            self.send_header('Set-Cookie','__Host-shrjy='+cookie+'; Path=/; Max-Age=2592000; Secure; HttpOnly; SameSite=Lax')
        self.end_headers()
        if blob and self.command!='HEAD':
            self.wfile.write(blob)
    def do_HEAD(self):
        if urlsplit(self.path).path not in ('/','/index.html'):
            return self.result(404)
        self.result(200,HTML)
    def do_GET(self):
        if urlsplit(self.path).path not in ('/','/index.html'):
            return self.result(404)
        qa=int(parse_qs(urlsplit(self.path).query).get('qa') == ['1'])
        now=int(time())
        cookie=None
        try:
            jar=SimpleCookie()
            jar.load(self.headers.get('Cookie',''))
            cookie=jar['__Host-shrjy'].value if '__Host-shrjy' in jar else None
        except (CookieError,ValueError):
            pass
        previous = b''
        create=not valid('visitor',cookie)
        anon=secrets.token_hex(12) if create else cookie[:24]
        key=anon+'.'+sign('visitor',anon) if create else None
        sid=secrets.token_hex(12)
        proof=sid+'.'+sign('page',sid)
        try:
            ip=str(ipaddress.ip_address(self.headers.get('X-Real-IP','127.0.0.1')))
        except ValueError:
            ip=None
        device,os,app,auto=identify(self.headers.get('User-Agent','')[:640],self.headers.get('Sec-CH-UA-Mobile',''))
        if self.headers.get('Sec-Purpose','')=='prefetch':
            auto=1
        try:
            with closing(open_db()) as c:
                prune(c,now)
                if not create and '__Host-shrjy-build' not in jar:
                    row=c.execute("SELECT version FROM visits WHERE visitor_id=? AND loaded=1 ORDER BY opened DESC LIMIT 1",
                                  (sign('reader',anon)[:24],)).fetchone()
                    if row and re.fullmatch(r'V[0-9]+\.[0-9]+\.[0-9]+',row[0]):
                        previous=row[0].encode('ascii')
                c.execute('''INSERT INTO visits(id,visitor_id,ip,device,os,browser,version,opened,last_seen,automated,qa)
                  VALUES(?,?,?,?,?,?,?,?,?,?,?)''',(sid,sign('reader',anon)[:24],ip,device,os,app,BUILD,now,now,auto,qa))
        except sqlite3.Error:
            print('Unable to store a visit. Sending game without metrics.',flush=True)
            return self.result(200,HTML.replace(b"__EARLIER_GAME__",previous).replace(b"__VISIT_PROOF__",b""))
        self.result(200,HTML.replace(b"__EARLIER_GAME__",previous).replace(b"__VISIT_PROOF__",proof.encode("ascii")),key)
    def do_POST(self):
        if self.path!='/api/visit':
            return self.result(404)
        if self.headers.get('Origin')!='https://'+DOMAIN or self.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':
            return self.result(403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if n<1 or n>1024:
                return self.result(413)
            v=json.loads(self.rfile.read(n))
            if not isinstance(v,dict) or not valid('page',v.get('visit')):
                return self.result(400)
            if any(type(v[k]) is not int or not 0<=v[k]<=2147483647 for k in ('seq','ready','played','shown','ms')):
                return self.result(400)
            if v['ready']>1 or v['played']>1 or v['ms']>v['shown'] or (v['ms'] and not v['played']):
                return self.result(400)
            if v['why'] not in ('tick','start','hidden','blur','exit','resume','loading'):
                return self.result(400)
            with closing(open_db()) as c:
                now=int(time())
                c.execute('''UPDATE visits SET last_seen=?, seq=?,loaded=max(loaded,?),played=max(played,?),
                play_ms=max(play_ms,min(?,max(0,?-opened+1)*1000)),
                visible_ms=max(visible_ms,min(?,max(0,?-opened+1)*1000)),last_event=?
                WHERE id=? AND seq<? AND opened>=?''',
                  (now,v['seq'],v['ready'],v['played'],v['ms'],now,v['shown'],now,v['why'],v['visit'][:24],v['seq'],now-172800))
        except (KeyError,ValueError,TypeError,OverflowError,RecursionError):
            return self.result(400)
        except sqlite3.Error:
            return self.result(503)
        self.result(204)
class Server(HTTPServer):
    request_queue_size=128
if __name__=='__main__':
    Server(('127.0.0.1',int(environ.get("PORT","37864"))),Web).serve_forever()

