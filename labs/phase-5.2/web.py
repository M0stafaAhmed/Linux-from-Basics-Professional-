import json, sqlite3, sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlsplit, parse_qs
mode=sys.argv[1]
assert mode in ('broken','fixed')
db=sqlite3.connect(':memory:')
db.execute('create table records(id integer, owner text, value text)')
db.executemany('insert into records values(?,?,?)',[(1,'A','alpha'),(2,'B','beta')])
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        url=urlsplit(self.path); q=parse_qs(url.query)
        who=self.headers.get('X-Lab-Identity','')
        status=400; result={'error':'bad request'}
        if url.path=='/record' and who in ('A','B'):
            try: rid=int(q.get('id',[''])[0])
            except ValueError: pass
            else:
                if mode=='broken':
                    row=db.execute('select owner,value from records where id=?',(rid,)).fetchone()
                else:
                    row=db.execute('select owner,value from records where id=? and owner=?',(rid,who)).fetchone()
                status=200 if row else 404
                result={'owner':row[0],'value':row[1]} if row else {'error':'not found'}
        elif url.path=='/catalog' and who in ('A','B'):
            rows=db.execute('select id,owner from records' if mode=='broken' else 'select id,owner from records where owner=?', () if mode=='broken' else (who,)).fetchall()
            status=200; result={'records':[{'id':r[0],'owner':r[1]} for r in rows]}
        elif url.path=='/search':
            term=q.get('q',[''])[0]
            row=db.execute('select value from records where value=?',(term,)).fetchone()
            status=200; result={'match':row[0] if row else None}
        payload=json.dumps(result).encode()
        self.send_response(status); self.send_header('Content-Type','application/json'); self.send_header('Content-Length',str(len(payload))); self.end_headers(); self.wfile.write(payload)
        print(json.dumps({'mode':mode,'actor':who,'path':url.path,'status':status,'owner':result.get('owner')}),flush=True)
with HTTPServer(('127.0.0.1',0),Handler) as server:
    with open('port.txt','w') as f: f.write(str(server.server_port))
    server.serve_forever()
