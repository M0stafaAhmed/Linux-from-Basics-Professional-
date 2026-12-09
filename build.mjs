import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from "node:fs";
function render(md){
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 const slug=s=>s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,"").replace(/\s+/g,"-");
 const inline=s=>{const re=/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;let out="",at=0;for(const m of s.matchAll(re)){out+=esc(s.slice(at,m.index));if(m[1]!==undefined)out+=`<code>${esc(m[1])}</code>`;else if(m[2]!==undefined){const link=m[3];out+=/^(https:\/\/|#|\.\/)/.test(link)?`<a href="${esc(link)}">${esc(m[2])}</a>`:esc(m[0]);}else if(m[4]!==undefined)out+=`<strong>${esc(m[4])}</strong>`;else out+=`<em>${esc(m[5])}</em>`;at=m.index+m[0].length;}return out+esc(s.slice(at));};
 const out=[],nav=[],used=new Map(),codeBlocks=[];let fence=null,buf=[],list=null;
 const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
 for(const line of md.replace(/\r\n/g,"\n").split("\n")){
   if(fence!==null){if(/^```\s*$/.test(line)){const c=buf.join("\n");codeBlocks.push(c);out.push(`<pre><code>${esc(c)}</code></pre>`);fence=null;buf=[];}else buf.push(line);continue;}
   if(/^```/.test(line)){close();fence=line.slice(3);continue;}
   if(!line.trim()){close();continue;}
   const li=line.match(/^(?:([-*+])|(\d+)\.)\s+(.*)$/);if(li){const kind=li[2]?"ol":"ul";if(kind!==list){close();out.push(`<${kind}>`);list=kind;}out.push(`<li>${inline(li[3])}</li>`);continue;}close();
   const h=line.match(/^(#{1,6})\s+(.*)$/);if(h){let id=slug(h[2]);const n=used.get(id)||0;used.set(id,n+1);if(n)id+=`-${n}`;out.push(`<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`);if(h[1].length===3)nav.push([id,h[2]]);continue;}
   if(/^---$/.test(line)){out.push("<hr>");continue;}
   if(/^>/.test(line)){out.push(`<blockquote>${inline(line.replace(/^>\s?/,""))}</blockquote>`);continue;}
   if(line==="<aside>"||line==="</aside>"){out.push(line);continue;}
   out.push(`<p>${inline(line)}</p>`);
 }
 close();if(fence!==null)throw Error("Unclosed fenced block");
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Linux Administration Reference | From Basics to Professional</title><style>
 :root{color-scheme:dark;--bg:#101722;--surface:#182333;--text:#e8eef7;--muted:#a9b8cb;--accent:#80d5fc;--line:#30435a}*{box-sizing:border-box}html{scroll-padding-top:1rem}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.7 system-ui,sans-serif}a{color:var(--accent);text-underline-offset:3px}a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}header{padding:2rem clamp(1rem,5vw,4rem);background:var(--surface);border-bottom:1px solid var(--line)}header p{margin:.4rem 0;color:var(--muted)}.eyebrow{font-size:.8rem;letter-spacing:.13em;text-transform:uppercase}.brand{font-size:clamp(1.6rem,4vw,2.4rem);font-weight:700}.layout{max-width:1450px;margin:auto;display:grid;grid-template-columns:275px minmax(0,1fr);gap:2.5rem;padding:2rem clamp(1rem,4vw,3rem)}nav{position:sticky;top:1rem;align-self:start;max-height:calc(100vh - 2rem);overflow:auto;border-right:1px solid var(--line);padding-right:1rem}nav a{display:block;padding:.4rem 0;color:var(--muted);text-decoration:none}nav a:hover{color:var(--accent)}nav strong{display:block;margin-bottom:1rem}main{min-width:0;max-width:900px}h1,h2,h3,h4,h5{line-height:1.3;scroll-margin-top:1rem}h1{font-size:2rem}h3{font-size:1.55rem;margin-top:2.8rem;color:var(--accent)}h4{font-size:1.2rem;margin-top:2rem}h5{font-size:1.05rem}pre{background:#0b111a;border:1px solid var(--line);border-radius:.65rem;padding:1rem;overflow:auto;line-height:1.5}code{font: .9em ui-monospace,monospace;background:var(--surface);padding:.12em .3em;border-radius:3px}pre code{background:transparent;padding:0}blockquote{border-left:3px solid var(--accent);margin:.4rem 0;padding:.5rem 1rem;color:var(--muted)}hr{border:0;border-top:1px solid var(--line);margin:2rem 0}.tool{display:inline-block;background:var(--surface);border:1px solid var(--line);padding:.6rem 1rem;border-radius:.5rem}footer{border-top:1px solid var(--line);padding:1.5rem;color:var(--muted)}@media(max-width:760px){.layout{display:block;padding:1rem}nav{position:static;max-height:none;border-right:0;border-bottom:1px solid var(--line);padding-bottom:1rem;margin-bottom:2rem}nav a{display:inline-block;margin-right:.8rem}h1{font-size:1.6rem}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
 </style></head><body><header><div class="eyebrow">Linux Admin I → Linux Admin II</div><div class="brand">Linux Administration Reference</div><p>Practical commands, operations, troubleshooting and authorized security testing.</p><a class="tool" href="./tools/sudoers-rule-explorer.html">Interactive Sudoers Rule Explorer</a></header><div class="layout"><nav aria-label="Reference sections"><strong>Contents</strong>${nav.map(([id,name])=>`<a href="#${id}">${esc(name)}</a>`).join("")}</nav><main id="reference">${out.join("\n")}</main></div><footer>Source: <a href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-">Linux from Basics to Professional</a> · <a href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-/blob/main/LICENSE">License and permissions</a>. Educational reference; confirm authorization and review commands before running them.</footer></body></html>`;
 return {html,codeBlocks,nav};
}
const {html,codeBlocks}=render(readFileSync("Linux-Administration-Reference.md","utf8"));
if(!codeBlocks.length)throw new Error("Reference has no fenced examples");
mkdirSync("dist/tools",{recursive:true});
writeFileSync("dist/index.html",html,"utf8");
copyFileSync("tools/sudoers-rule-explorer.html","dist/tools/sudoers-rule-explorer.html");
console.log("Rendered "+codeBlocks.length+" fenced command examples.");
