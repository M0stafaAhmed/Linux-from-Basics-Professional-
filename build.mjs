import {readFileSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from "node:fs";
function render(md,resolveLink=x=>x){
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 const slug=s=>s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,"").replace(/\s+/g,"-");
 const inline=s=>{const re=/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;let out="",at=0;for(const m of s.matchAll(re)){out+=esc(s.slice(at,m.index));if(m[1]!==undefined)out+=`<code>${esc(m[1])}</code>`;else if(m[2]!==undefined){const link=resolveLink(m[3]);out+=/^(https:\/\/|#|\.\.?\/)/.test(link)?`<a href="${esc(link)}">${esc(m[2])}</a>`:esc(m[0]);}else if(m[4]!==undefined)out+=`<strong>${esc(m[4])}</strong>`;else out+=`<em>${esc(m[5])}</em>`;at=m.index+m[0].length;}return out+esc(s.slice(at));};
 const out=[],nav=[],used=new Map(),codeBlocks=[],anchors=[];let fence=null,buf=[],list=null;
 const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
 for(const line of md.replace(/\r\n/g,"\n").split("\n")){
   if(fence!==null){if(/^```\s*$/.test(line)){const c=buf.join("\n");codeBlocks.push(c);out.push(`<pre><code>${esc(c)}</code></pre>`);fence=null;buf=[];}else buf.push(line);continue;}
   if(/^```/.test(line)){close();fence=line.slice(3);continue;}
   if(!line.trim()){close();continue;}
   const li=line.match(/^(?:([-*+])|(\d+)\.)\s+(.*)$/);if(li){const kind=li[2]?"ol":"ul";if(kind!==list){close();out.push(`<${kind}>`);list=kind;}out.push(`<li>${inline(li[3])}</li>`);continue;}close();
   const h=line.match(/^(#{1,6})\s+(.*)$/);if(h){let id=slug(h[2]);const n=used.get(id)||0;used.set(id,n+1);if(n)id+=`-${n}`;anchors.push(id);out.push(`<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`);if(h[1].length===3)nav.push([id,h[2]]);continue;}
   if(/^---$/.test(line)){out.push("<hr>");continue;}
   if(/^>/.test(line)){out.push(`<blockquote>${inline(line.replace(/^>\s?/,""))}</blockquote>`);continue;}
   if(line==="<aside>"||line==="</aside>"){out.push(line);continue;}
   out.push(`<p>${inline(line)}</p>`);
 }
 close();if(fence!==null)throw Error("Unclosed fenced block");
 return {body:out.join('\n'),codeBlocks,anchors};
}

const pages=JSON.parse(readFileSync("content/manifest.json","utf8"));
const byId=new Map(pages.map(p=>[p.id,p]));
if(!pages.length||byId.size!==pages.length||pages.some(p=>!(/^[a-z0-9-]+$/.test(p.id))||(p.parent&&!byId.has(p.parent))))throw Error("Invalid course manifest");
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const rendered=new Map();
function resolveLink(link,home){
 const match=link.match(/^(?:\.\/content\/|\.\/)([a-z0-9-]+)\.md(#[a-z0-9-]+)?$/);
 return match&&byId.has(match[1])?(home?"./sections/":"./")+match[1]+".html"+(match[2]||""):link;
}
for(const p of pages)rendered.set(p.id,render(readFileSync("content/"+p.id+".md","utf8"),link=>resolveLink(link,false)));
const home=render(readFileSync("Linux-Administration-Reference.md","utf8"),link=>resolveLink(link,true));
const legacy={},counts=new Map();
for(const p of pages)for(const anchor of rendered.get(p.id).anchors){const base=anchor.replace(/-\d+$/,"");const n=counts.get(base)||0;counts.set(base,n+1);legacy[n?base+"-"+n:base]="./sections/"+p.id+".html#"+anchor;}
function layout(title,body,current){
 const isHome=!current,prefix=isHome?"./":"../",href=id=>prefix+"sections/"+id+".html";
 const navLink=p=>'<a'+(p.parent?' class="sub"':'')+(current&&current.id===p.id?' aria-current="page"':'')+' href="'+href(p.id)+'">'+esc(p.title)+'</a>';
 const nav='<a href="'+prefix+'index.html"'+(isHome?' aria-current="page"':'')+'>Course home</a><h2>Linux administration</h2>'+pages.filter(p=>p.group==="core").map(navLink).join("")+'<h2>Security specialization</h2>'+pages.filter(p=>p.group==="specialization").map(navLink).join("");
 const i=current?pages.findIndex(p=>p.id===current.id):-1,kids=current?pages.filter(p=>p.parent===current.id):[];
 const children=kids.length?'<h3>Specialization sections</h3><div class="module-links">'+kids.map(p=>'<a href="'+href(p.id)+'">'+esc(p.title)+'</a>').join("")+'</div>':"";
 const pager=current?'<div class="page-nav" aria-label="Page navigation">'+(i>0?'<a href="'+href(pages[i-1].id)+'">← '+esc(pages[i-1].title)+'</a>':'<a href="../index.html">← Course home</a>')+(i+1<pages.length?'<a href="'+href(pages[i+1].id)+'">'+esc(pages[i+1].title)+' →</a>':'<a href="../index.html">Course home →</a>')+'</div>':"";
 const breadcrumb=current?'<p class="breadcrumbs"><a href="../index.html">Course home</a> / '+(current.parent?'<a href="'+href(current.parent)+'">'+esc(byId.get(current.parent).title)+'</a> / ':'')+esc(current.title)+'</p>':"";
 const redirect=isHome?'<script>(function(){const routes='+JSON.stringify(legacy)+';let key;try{key=decodeURIComponent(location.hash.slice(1))}catch(_){return}if(Object.prototype.hasOwnProperty.call(routes,key))location.replace(routes[key]);})();</script>':"";
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+' | Linux Administration Reference</title><link rel="stylesheet" href="'+prefix+'assets/styles.css"></head><body><a class="skip" href="#reference">Skip to content</a><header><div class="eyebrow">Linux Admin I → Linux Admin II</div><div class="brand"><a href="'+prefix+'index.html">Linux Administration Reference</a></div><p>Practical commands, operations, troubleshooting and authorized security testing.</p><a class="tool" href="'+prefix+'tools/sudoers-rule-explorer.html">Interactive Sudoers Rule Explorer</a></header><div class="layout"><nav class="course-nav" aria-label="Course sections">'+nav+'</nav><main id="reference">'+breadcrumb+body+children+pager+'</main></div><footer>Source: <a href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-">Linux from Basics to Professional</a> · <a href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-/blob/main/LICENSE">License and permissions</a>. Educational reference; confirm authorization and review commands before running them.</footer>'+redirect+'</body></html>';
}
const outputs=new Map([["index.html",layout("Course home",home.body+'<p id="sudo"><a href="./sections/security-access.html#sudo">Go to the sudo lesson</a></p>',null)]]);
for(const p of pages)outputs.set("sections/"+p.id+".html",layout(p.title,rendered.get(p.id).body,p));
const examples=Array.from(rendered.values()).reduce((n,p)=>n+p.codeBlocks.length,0);
if(!examples)throw Error("No command examples");
rmSync("dist",{recursive:true,force:true});mkdirSync("dist/sections",{recursive:true});mkdirSync("dist/assets",{recursive:true});mkdirSync("dist/tools",{recursive:true});
for(const [path,html] of outputs)writeFileSync("dist/"+path,html,"utf8");
copyFileSync("site/styles.css","dist/assets/styles.css");copyFileSync("tools/sudoers-rule-explorer.html","dist/tools/sudoers-rule-explorer.html");
console.log("Rendered "+pages.length+" independent course pages and "+examples+" fenced command examples.");
