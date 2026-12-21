"""Smoke test the production handler against a new database. No network I/O."""
import io
import json
import os
from pathlib import Path
import re
import runpy
import sqlite3
import subprocess
import tempfile
from contextlib import closing
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]


def main():
    with tempfile.TemporaryDirectory(prefix="shrjy-http-") as name:
        stage = Path(name)
        subprocess.run(["node", str(ROOT / "build-hosted.mjs"), name], check=True,
                       stdout=subprocess.DEVNULL, timeout=90)
        state = stage / "state"
        state.mkdir()
        with patch.dict(os.environ, STATE_DIRECTORY=str(state)):
            env = runpy.run_path(str(stage / "service" / "visits.py"))
        app = env["Web"]
        cookie = ""

        class LocalRequest:
            def __init__(self, path, headers, body=None, method=None):
                self.path = path
                self.headers = headers
                self.command = method or ("GET" if body is None else "POST")
                self.rfile = io.BytesIO(body or b"")
                self.wfile = io.BytesIO()
                self.fields = {}
                getattr(self, 'do_' + self.command)()

            def send_response(self, code, message=None):
                self.status = code

            def send_header(self, key, value):
                self.fields[key] = value

            def end_headers(self):
                pass

        class Request(LocalRequest, app):
            pass

        def get(path):
            nonlocal cookie
            r = Request(path, {"Cookie": cookie, "User-Agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/132.0"})
            assert r.status == 200
            assert r.fields["Cache-Control"] == "private, no-store"
            if not cookie:
                cookie = r.fields["Set-Cookie"].split(";")[0]
            html = r.wfile.getvalue()
            assert b"__VISIT_PROOF__" not in html and b"__EARLIER_GAME__" not in html
            proof = re.search(rb"const visit='([0-9a-f]{24}\.[0-9a-f]{32})'", html)[1]
            return html, proof.decode()

        def track(proof, seq, ms, handler=Request, expected=None):
            data = dict(visit=proof, seq=seq, ready=1, played=1, shown=800, ms=ms, why="tick")
            body = json.dumps(data).encode()
            headers = {"Content-Length": str(len(body)), "Origin": "https://" + env["DOMAIN"]}
            r = handler("/api/visit", headers, body)
            assert r.status == 204 and r.fields["X-Park-Build"] == (expected or release)
            assert r.wfile.getvalue() == b""

        first, token = get("/")
        assert env['entry']('/') is env['HTML']
        default_head = env['entry']('/').partition(b'</head>')[0]
        assert '<title>守护软件园</title>'.encode() in default_head and '怪兽打完了，办公室也没了。周一照常上班。'.encode() in default_head
        assert b'<title>Wreck Chengdu</title>' not in default_head
        assert env['entry']('/?lang=zh') is env['HTML']
        assert env['entry']('/?lang=&lang=en') is env['HTML']
        assert env['entry']('/?lang=%22%3E') is env['HTML']
        for path in ('/?lang=en', '/?qa=1&lang=en-US'):
            head = env['entry'](path).partition(b'</head>')[0]
            assert b'<title>Wreck Chengdu</title>' in head and b'<html lang="en">' in head
            assert b'content="Monsters defeated. Office destroyed. See you Monday."' in head
            assert b'content="PP"' in head and b'loveaigame:cover' in head
            assert env['entry'](path).partition(b'</head>')[2] == env['HTML'].partition(b'</head>')[2]
        marker = re.search(rb'<meta name="park-build" content="([0-9a-f]{16})">', first)[1].decode()
        release = env["BUILD"] + "-" + marker
        assert ("const id=current+'-" + marker + "'").encode() in first
        for path in ("/", "/?qa=1", "/index.html"):
            r = Request(path, {}, method="HEAD")
            assert r.status == 200 and r.fields["X-Park-Build"] == release
            assert r.fields["Cache-Control"] == "private, no-store"
            assert "Set-Cookie" not in r.fields and r.wfile.getvalue() == b""
        unknown = Request("/missing", {}, method="HEAD")
        assert unknown.status == 404 and "X-Park-Build" not in unknown.fields
        with closing(sqlite3.connect(env["DB"])) as db:
            assert db.execute("SELECT count(*) FROM visits").fetchone()[0] == 1
        print("PASS: update probes match the served build and create no visits")
        assert b"const previous='';" in first
        track(token, 2, 660)
        track(token, 1, 40)
        with closing(sqlite3.connect(env["DB"])) as db:
            assert db.execute("SELECT seq,loaded,played,play_ms FROM audience").fetchall() == [(2, 1, 1, 660)]
            db.execute("UPDATE visits SET version='V1.0.0'")
            db.commit()
            after, probe = get("/?qa=1")
            assert b"const previous='V1.0.0';" in after
            track(probe, 1, 540)
            assert db.execute("SELECT count(*) FROM visits WHERE qa=1 AND loaded=1").fetchone()[0] == 1
            assert db.execute("SELECT count(*) FROM audience").fetchone()[0] == 1
            assert db.execute("SELECT count(DISTINCT visitor_id) FROM visits").fetchone()[0] == 1
            assert token != probe
        def suggest(content, who='', proof=probe, **options):
            raw=json.dumps({'visit':proof,'content':content,'signature':who},ensure_ascii=False).encode()
            fields={'Cookie':cookie,'Content-Length':str(len(raw)), 'Content-Type':'application/json',
                    'Origin':'https://'+env['DOMAIN']}
            fields.update(options)
            return Request('/api/visit?feedback=1',fields,raw)
        def check(r,status,kind):
            assert r.status==status and json.loads(r.wfile.getvalue())['status']==kind
        check(suggest('  \u200b\n '),400,'empty')
        check(suggest('A'*501),413,'size')
        check(suggest('ok','0'*25),413,'size')
        check(suggest('空','',Cookie=''),403,'session')
        assert suggest('空',Origin='https://example.invalid').status==403
        for domain in env['SITES']:
            origin='https://'+domain
            check(suggest(' ',Host=domain,Origin=origin),400,'empty')
            others=set(env['SITES'])-{domain}
            for other in others:
                assert suggest(' ',Host=other,Origin=origin).status==403
            assert suggest(' ',Host=domain,Origin=origin,**{'Sec-Fetch-Site':'cross-site'}).status==403
        check(suggest('建议在桥下\n放一艘小船。'),201,'saved')
        check(suggest('\n建议在桥下 放一艘小船。 ','\u200b'),200,'duplicate')
        check(suggest('  Ｄ４增加花园  ','  玩家  '),201,'saved')
        check(suggest('d4 增加花园',' 玩 家 '),200,'duplicate')
        check(suggest('D4增加花园','同机玩家乙'),201,'saved')
        for i in range(7):
            check(suggest('场景'+str(i)),201,'saved')
        check(suggest('桥上摆摊','换名不增加额度'),429,'limited')
        _,next_page=get('/')
        check(suggest('桥上摆摊',proof=next_page),429,'limited')
        with closing(sqlite3.connect(env["DB"])) as db:
            rows=db.execute('SELECT content,signature,qa FROM feedback ORDER BY id').fetchall()
            assert len(rows)==10 and rows[0]==('建议在桥下\n放一艘小船。','',1)
            assert rows[1]==('Ｄ４增加花园','玩家',1)
            assert not db.execute('SELECT * FROM feedback_density').fetchall()
            before=cookie
            cookie=''
            _,other=get('/')
            check(suggest('Ｄ４增加花园','玩家',proof=other),201,'saved')
            check(suggest('d4增加 花园','玩家',proof=other),200,'duplicate')
            check(suggest('桥上摆摊',proof=other),201,'saved')
            check(suggest('测试',proof=next_page),403,'session')
            cookie=before
            db.execute('UPDATE feedback SET created_at=created_at-600 WHERE id=1')
            db.commit()
            check(suggest('十分钟后再来',proof=next_page),201,'saved')
            check(suggest('继续提交',proof=next_page),429,'limited')
            assert db.execute("SELECT count(*) FROM feedback").fetchone()[0]==13
            # Distinguish devices and signed contributors, excluding QA.
            db.execute('UPDATE feedback SET qa=0 WHERE id IN (2,3)')
            db.commit()
            assert db.execute("SELECT submissions,devices FROM feedback_density WHERE submissions>1").fetchall()==[(3,2)]
        with closing(sqlite3.connect(':memory:',isolation_level=None)) as old:
            old.executescript("""CREATE TABLE feedback (
              id INTEGER PRIMARY KEY,content TEXT,signature TEXT,created_at INTEGER,
              content_hash TEXT UNIQUE,device_hash TEXT,version TEXT,qa INTEGER);
              CREATE INDEX feedback_device_time ON feedback(device_hash,created_at);
              INSERT INTO feedback VALUES(17,'天台','Ａ b',131,'123','abc','V1.4.0',0);""")
            env['prepare_feedback'](old)
            env['prepare_feedback'](old)
            assert old.execute('SELECT * FROM feedback').fetchone()==(17,'天台','Ａ b',131,'123','abc','V1.4.0',0,'ab')
            old.execute("INSERT INTO feedback VALUES(18,'天台','ab',141,'123','def','V1.4.1',0,'ab')")
            assert old.execute("SELECT submissions,devices FROM feedback_density").fetchone()==(2,2)
        print("PASS: signature + device + body uniqueness, feedback density, upgrade, device rate limit")
        print("PASS: entry, last build, visit duration, stale update, isolated QA, returning browser")

        # Keep the existing visit while replacing the local entry and service.
        # Each service must announce the shell it actually serves, even when
        # the game has the same display version before and after a hotfix.
        entry = stage / "web" / "index.html"
        original = entry.read_bytes()
        updated = f"{int(marker, 16) ^ 1:016x}"
        entry.write_bytes(original.replace(marker.encode(), updated.encode()))
        with patch.dict(os.environ, STATE_DIRECTORY=str(state)):
            hotfix = runpy.run_path(str(stage / "service" / "visits.py"))

        class Updated(LocalRequest, hotfix["Web"]):
            pass

        new_release = env["BUILD"] + "-" + updated
        track(token, 3, 690, Updated, new_release)
        assert Updated("/", {}, method="HEAD").fields["X-Park-Build"] == new_release
        assert Request("/", {}, method="HEAD").fields["X-Park-Build"] == release
        with closing(sqlite3.connect(env["DB"])) as db:
            assert db.execute("SELECT seq FROM visits WHERE id=?", (token[:24],)).fetchone() == (3,)
        entry.write_bytes(original.replace(b'name="park-build"', b'name="old-entry"'))
        with patch.dict(os.environ, STATE_DIRECTORY=str(state)):
            legacy = runpy.run_path(str(stage / "service" / "visits.py"))

        class Legacy(LocalRequest, legacy["Web"]):
            pass

        assert "X-Park-Build" not in Legacy("/", {}, method="HEAD").fields
        print("PASS: previous session survives a hotfix, old and unmarked shells do not advertise it")


if __name__ == "__main__":
    main()
