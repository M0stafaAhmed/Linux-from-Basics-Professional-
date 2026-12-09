import sqlite3
from pathlib import Path
from html import escape
# Fixed, local-only payloads: no database tables or external input.
db=sqlite3.connect(':memory:')
probe='1+1'
assert db.execute('SELECT '+probe).fetchone()[0]==2
assert db.execute('SELECT ?', (probe,)).fetchone()[0]=='1+1'
print('SQL expression: 2; parameterized value: 1+1')
# Local HTML files: no network, cookies, user data, or external resources.
marker='<script>document.getElementById("result").textContent="LAB52-EXECUTED"</script>'
page='<!doctype html><meta charset="utf-8"><p id="result">UNCHANGED</p><div>'
Path('unsafe.html').write_text(page+marker+'</div>',encoding='utf-8')
Path('safe.html').write_text(page+escape(marker)+'</div>',encoding='utf-8')
print('Created unsafe.html and safe.html; compare result text in your local browser')
