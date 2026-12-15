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

        class Request(app):
            def __init__(self, path, headers, body=None):
                self.path = path
                self.headers = headers
                self.command = "GET" if body is None else "POST"
                self.rfile = io.BytesIO(body or b"")
                self.wfile = io.BytesIO()
                self.fields = {}
                (self.do_GET if body is None else self.do_POST)()

            def send_response(self, code, message=None):
                self.status = code

            def send_header(self, key, value):
                self.fields[key] = value

            def end_headers(self):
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

        def track(proof, seq, ms):
            data = dict(visit=proof, seq=seq, ready=1, played=1, shown=800, ms=ms, why="tick")
            body = json.dumps(data).encode()
            headers = {"Content-Length": str(len(body)), "Origin": "https://" + env["DOMAIN"]}
            assert Request("/api/visit", headers, body).status == 204

        first, token = get("/")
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


if __name__ == "__main__":
    main()
