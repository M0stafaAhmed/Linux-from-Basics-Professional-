import {readFileSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from "node:fs";
function render(md,resolveLink=x=>x){
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 const slug=s=>s.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,"").replace(/\s+/g,"-");
 const inline=s=>{const re=/`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;let out="",at=0;for(const m of s.matchAll(re)){out+=esc(s.slice(at,m.index));if(m[1]!==undefined)out+=`<code>${esc(m[1])}</code>`;else if(m[2]!==undefined){const link=resolveLink(m[3]);out+=/^(https:\/\/|#|\.\.?\/)/.test(link)?`<a href="${esc(link)}">${esc(m[2])}</a>`:esc(m[0]);}else if(m[4]!==undefined)out+=`<strong>${esc(m[4])}</strong>`;else out+=`<em>${esc(m[5])}</em>`;at=m.index+m[0].length;}return out+esc(s.slice(at));};
 const out=[],nav=[],used=new Map(),codeBlocks=[],anchors=[],headings=[];let fence=null,buf=[],list=null;
 const close=()=>{if(list){out.push(`</${list}>`);list=null;}};
 for(const line of md.replace(/\r\n/g,"\n").split("\n")){
   if(fence!==null){if(/^```\s*$/.test(line)){const c=buf.join("\n");codeBlocks.push(c);out.push(`<figure class="code-block"><figcaption><span class="code-lang">${esc(fence||"text")}</span><button class="copy-code" type="button" hidden>Copy</button></figcaption><pre tabindex="0"><code>${esc(c)}</code></pre></figure>`);fence=null;buf=[];}else buf.push(line);continue;}
   if(/^```/.test(line)){close();fence=line.slice(3);continue;}
   if(!line.trim()){close();continue;}
   const li=line.match(/^(?:([-*+])|(\d+)\.)\s+(.*)$/);if(li){const kind=li[2]?"ol":"ul";if(kind!==list){close();out.push(`<${kind}>`);list=kind;}out.push(`<li>${inline(li[3])}</li>`);continue;}close();
   const h=line.match(/^(#{1,6})\s+(.*)$/);if(h){let id=slug(h[2]);const n=used.get(id)||0;used.set(id,n+1);if(n)id+=`-${n}`;anchors.push(id);headings.push({id,title:h[2],level:h[1].length});out.push(`<h${h[1].length} id="${id}">${inline(h[2])}</h${h[1].length}>`);if(h[1].length===3)nav.push([id,h[2]]);continue;}
   if(/^---$/.test(line)){out.push("<hr>");continue;}
   if(/^>/.test(line)){out.push(`<blockquote>${inline(line.replace(/^>\s?/,""))}</blockquote>`);continue;}
   if(line==="<aside>"||line==="</aside>"){out.push(line);continue;}
   out.push(`<p>${inline(line)}</p>`);
 }
 close();if(fence!==null)throw Error("Unclosed fenced block");
 return {body:out.join('\n'),codeBlocks,anchors,headings};
}

const pages=JSON.parse(readFileSync("content/manifest.json","utf8"));
const byId=new Map(pages.map(p=>[p.id,p]));
if(!pages.length||byId.size!==pages.length||pages.some(p=>!(/^[a-z0-9-]+$/.test(p.id))||(p.parent&&!byId.has(p.parent))))throw Error("Invalid course manifest");
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
const descriptions={"pentest-recon-enumeration":"Scoped asset discovery, service identification and reproducible inventory.","pentest-web":"HTTP, API trust boundaries, authorization matrices, input validation and regression tests.","pentest-android":"Android package provenance, application components, storage, logs and boundary validation.","pentest-ios":"iOS signing, entitlements, storage, application transport and test-device evidence.","pentest-desktop-applications":"Desktop binary provenance, local trust boundaries, IPC, updates and runtime observations.","pentest-reverse-engineering":"ELF structure, symbols, assembly, control flow and verified interpretation of owned binaries.","pentest-malware-development":"Red-team tooling engineering, benign simulation, safe execution boundaries and test telemetry.","pentest-malware-reverse-engineering":"Isolated static triage, artifact provenance, indicators, rule quality and behavioral evidence.","pentest-cloud":"Cloud identity, resource policy, shared responsibility and effective-access evidence.","pentest-containers-kubernetes":"Image provenance, runtime isolation, workload identity, RBAC and admission controls.","pentest-iot-embedded":"Firmware provenance, embedded trust boundaries, offline inspection and emulation constraints.","pentest-wireless":"802.11 security modes, management-frame protection, offline capture interpretation and configuration review.","pentest-wired-network":"Internal network segmentation, directory identity, service trust and evidence-based path analysis.","pentest-password-attacks":"Password security assessment, salted KDFs, authentication controls and safe test evidence.","pentest-exploit-development":"Vulnerability root cause, patch comparison, memory-safety reasoning and regression oracles.","pentest-reporting-evidence":"Evidence classification, provenance, impact assessment, remediation and independent retesting.","pentest-capstone":"Correlate synthetic web, identity and infrastructure evidence into an evidence-based finding set.","scheduled-automation":"Design reliable cron and systemd timer jobs with bounded execution.","logging-observability":"Collect, correlate and preserve operational evidence.","backup-recovery":"Plan recovery objectives, protected backups and verified restoration.","administration-capstone":"Integrate operational diagnosis, controlled changes and recovery.","linux-system-model":"Understand kernel, userspace, boot, isolation and filesystem hierarchy.","shell-fundamentals":"Predict Bash expansion, streams, pipelines and exit status.","foundations-capstone":"Apply foundational skills to a bounded local incident-triage lab.","conventions":"Read the conventions used throughout the reference.","navigation-file-ops":"Inspect, find, copy, synchronize and archive files.","text-processing":"Read logs and search or transform configuration text.","users-groups-permissions":"Manage local accounts, groups, ownership and permissions.","processes-resources":"Inspect processes, signals and resource pressure.","systemd":"Operate services, discover units and inspect journal logs.","networking":"Inspect addresses, sockets, connectivity and DNS.","storage":"Understand block devices, filesystem usage and mounts.","packages":"Manage Debian and Ubuntu software packages.","security-access":"Work with SSH, sudo and firewall fundamentals.","troubleshooting":"Follow an inspect-first operational checklist.","pentest-specialization":"A scoped security-assessment curriculum with evidence, prerequisites and remediation."};
const rendered=new Map(),sources=new Map();
function resolveLink(link,home){
 const match=link.match(/^(?:\.\/content\/|\.\/)([a-z0-9-]+)\.md(#[a-z0-9-]+)?$/);
 return match&&byId.has(match[1])?(home?"./sections/":"./")+match[1]+".html"+(match[2]||""):link;
}
for(const p of pages){const source=readFileSync("content/"+p.id+".md","utf8");sources.set(p.id,source);rendered.set(p.id,render(source,link=>resolveLink(link,false)))}
const indexSource=readFileSync("Linux-Administration-Reference.md","utf8");
const intro=render(indexSource.split("## Course sections")[0],link=>resolveLink(link,true));
const legacy={},counts=new Map();
for(const p of pages)for(const anchor of rendered.get(p.id).anchors){const base=anchor.replace(/-\d+$/,"");const n=counts.get(base)||0;counts.set(base,n+1);legacy[n?base+"-"+n:base]="./sections/"+p.id+".html#"+anchor}
const core=pages.filter(p=>p.group==="core"),special=pages.filter(p=>p.group==="specialization"&&p.parent),total=Array.from(rendered.values()).reduce((n,p)=>n+p.codeBlocks.length,0);
const number=n=>String(n).padStart(2,"0");
const groupName=p=>p.group==="core"?"Linux administration":"Security specialization";
const topicOf=p=>p.group==="specialization"?"specialist":["conventions","linux-system-model","shell-fundamentals","navigation-file-ops","text-processing","users-groups-permissions","processes-resources","foundations-capstone"].includes(p.id)?"foundation":["security-access","logging-observability","backup-recovery","troubleshooting","administration-capstone"].includes(p.id)?"practice":"operations";
const topicLabels={foundation:"Foundations",operations:"System operations",practice:"Secure operations",specialist:"Specialization"};
function learningMap(){
 const map=[{id:"foundation",title:"Foundations",desc:"Shell · files · identity · processes",href:"linux-system-model",x:38,y:24},{id:"operations",title:"System operations",desc:"Services · network · storage",href:"systemd",x:38,y:110},{id:"practice",title:"Secure operations",desc:"Access · troubleshooting",href:"security-access",x:38,y:196}];
 return '<figure class="learning-map"><div class="map-heading"><span class="map-indicator" aria-hidden="true"></span><span class="eyebrow">System learning map</span></div><svg class="map-svg" viewBox="0 0 330 276" role="img" aria-labelledby="map-title map-desc"><title id="map-title">Linux administration learning path</title><desc id="map-desc">Foundations inform system operations; both support secure operations. The specialist reference is separate. The animated paths indicate curriculum relationships, not completed work.</desc><defs><marker id="map-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="currentColor" stroke-width="1.3"/></marker></defs><path class="map-route" d="M165 82V108 M165 168V194" marker-end="url(#map-arrow)"/><path class="map-flow" d="M165 82V108 M165 168V194"/><path class="map-support" d="M292 54H310V224H293" marker-end="url(#map-arrow)"/>'+map.map((n,i)=>'<g class="map-node" data-topic="'+n.id+'"><rect x="'+n.x+'" y="'+n.y+'" width="254" height="58" rx="10"/><circle cx="53" cy="'+(n.y+17)+'" r="3.5"/><text x="65" y="'+(n.y+23)+'" class="map-label">'+esc(n.title)+'</text><text x="53" y="'+(n.y+44)+'" class="map-sub">'+esc(n.desc)+'</text><text x="275" y="'+(n.y+22)+'" text-anchor="end" class="map-index">'+number(i+1)+'</text></g>').join("")+'</svg><figcaption>Suggested learning order, not a completion tracker.</figcaption><div class="map-links" aria-label="Jump to a learning area">'+map.map(n=>'<a data-topic="'+n.id+'" href="./sections/'+n.href+'.html">'+esc(n.title)+' <span aria-hidden="true">↗</span></a>').join("")+'</div></figure>';
}

const assessment=JSON.parse(readFileSync("content/assessments.json","utf8"));
const examDefs=[
 {id:"foundations-review",title:"Foundations cumulative review",capstone:"foundations-capstone"},
 {id:"administration-review",title:"Professional administration cumulative review",capstone:"administration-capstone"},
 {id:"specialization-review",title:"Security specialization cumulative review",capstone:"pentest-capstone"}
];
function validQuestion(q){return Array.isArray(q)&&q.length===5&&q.every(v=>typeof v==="string"&&v.trim().length>0)&&new Set(q.slice(1,4)).size===3}
if(assessment.version!==1||Object.keys(assessment.lessons).length!==pages.length||pages.some(p=>!Array.isArray(assessment.lessons[p.id])||assessment.lessons[p.id].length!==2||!assessment.lessons[p.id].every(validQuestion))||Object.keys(assessment.exams).length!==examDefs.length||examDefs.some(e=>!Array.isArray(assessment.exams[e.id])||assessment.exams[e.id].length!==6||assessment.exams[e.id].some(q=>!Array.isArray(q)||!byId.has(q[0])||!validQuestion(q.slice(1)))))throw Error("Assessment bank invalid or incomplete");
const assessmentCount=Object.values(assessment.lessons).reduce((n,q)=>n+q.length,0)+Object.values(assessment.exams).reduce((n,q)=>n+q.length,0);
function quiz(id,title,questions,exam=false){
 const fields=questions.map((raw,i)=>{
   const source=exam?raw[0]:id,q=exam?raw.slice(1):raw;
   const correct=(Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),0)+i)%3;
   const options=[q[2],q[3]];options.splice(correct,0,q[1]);
   const name="quiz-"+id+"-"+i;
   return '<fieldset class="quiz-question" data-answer="'+correct+'"><legend>'+number(i+1)+'. '+esc(q[0])+'</legend>'+options.map((o,j)=>'<label class="quiz-option"><input type="radio" name="'+name+'" value="'+j+'"><span>'+esc(o)+'</span></label>').join("")+'<p class="quiz-feedback" hidden></p><details class="quiz-explanation"><summary>Answer and reasoning</summary><p><strong>'+esc(q[1])+'</strong> — '+esc(q[4])+'</p>'+(exam?'<a href="./'+esc(source)+'.html#assessment-lesson">Review '+esc(byId.get(source).title)+'</a>':"")+'</details></fieldset>'
 }).join("");
 return '<section class="assessment-panel" id="'+(exam?id:"assessment-lesson")+'" aria-labelledby="quiz-title-'+id+'"><span class="eyebrow">'+(exam?"Cumulative assessment":"Knowledge check")+'</span><h2 id="quiz-title-'+id+'">'+esc(title)+'</h2><p>Choose one answer per question, then check your results. This measures recall and reasoning, not practical qualification.</p><form class="quiz" data-quiz="'+id+'" data-total="'+questions.length+'">'+fields+'<div class="quiz-actions" hidden><button class="button primary" type="button" data-grade>Check answers</button><button class="control" type="button" data-retry>Try again</button></div><p class="quiz-result" role="status" aria-live="polite"></p></form><noscript><p>JavaScript is disabled. Open each answer and reasoning section to self-check; scores are not recorded.</p></noscript></section>';
}
function assessmentHub(){
 const tracks=[{title:"Foundations",ids:core.slice(0,8),exam:examDefs[0]},{title:"Professional administration",ids:core.slice(8),exam:examDefs[1]},{title:"Security specialization",ids:pages.filter(p=>p.group==="specialization"),exam:examDefs[2]}];
 return '<header class="lesson-header"><span class="eyebrow">Assessment center</span><h1>Test your understanding.</h1><p>Review all '+pages.length+' lessons, attempt three cumulative exams, then demonstrate your skills through the existing practical capstones. Assessments are open-book self-checks with no certification or server-side grades.</p><div class="lesson-meta"><span>'+assessmentCount+' questions</span><span>'+pages.length+' lesson checks</span><span>'+examDefs.length+' cumulative reviews</span></div></header><section class="assessment-panel" aria-labelledby="progress-title"><h2 id="progress-title">Your local review record</h2><p>Only the latest completed score per assessment is stored in this browser. No account, tracking service or cross-device sync. Resetting a quiz does not erase its latest score; use Clear local scores to do that.</p><p data-progress-summary role="status" aria-live="polite">Local scoring requires JavaScript.</p><button type="button" class="control" data-clear-scores hidden>Clear local scores</button>'+tracks.map(t=>'<h3>'+esc(t.title)+'</h3><div class="assessment-index">'+t.ids.map(p=>'<a href="./'+p.id+'.html#assessment-lesson"><span>'+esc(p.title)+'</span><span class="score-label" data-score-for="'+p.id+'" data-total="2">Not recorded</span></a>').join("")+'<a href="#'+t.exam.id+'"><span>'+esc(t.exam.title)+'</span><span class="score-label" data-score-for="'+t.exam.id+'" data-total="6">Not recorded</span></a></div><p><a class="button" href="./'+t.exam.capstone+'.html">Open practical capstone →</a></p>').join("")+'</section>'+examDefs.map(e=>quiz(e.id,e.title,assessment.exams[e.id],true)).join("")+'<section class="assessment-panel"><h2>Practical evidence and delayed review</h2><p>Use the existing 12-point foundations rubric, 20-point administration rubric and both 20-point security rubrics. Keep actual command output, evidence hashes, before/after checks and limitations. Repeat with changed fixture values after at least a day; compare mistakes, not merely a score. A high quiz score is not proof of lab execution or professional readiness.</p></section>';
}

function header(prefix){return '<header class="topbar"><div class="top-inner"><a class="brand" href="'+prefix+'index.html"><span class="brand-mark" aria-hidden="true">&gt;_</span><span><strong>Linux Administration</strong><small>From basics to professional</small></span></a><div class="top-actions"><a class="control source-link" href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-">Source</a><button class="control" type="button" data-theme-toggle hidden>Light mode</button></div></div></header>'}
function nav(current,prefix){
 const link=p=>'<a'+(p.parent?' class="sub"':'')+(current&&current.id===p.id?' aria-current="page"':'')+' href="'+prefix+'sections/'+p.id+'.html"><span class="nav-num">'+number((p.parent?special:core).indexOf(p)+1)+'</span><span>'+esc(p.title)+'</span></a>';
 const overview=pages.find(p=>p.id==="pentest-specialization");
 return '<a href="'+prefix+'index.html"'+(!current?' aria-current="page"':'')+'>Course home</a><a href="'+prefix+'sections/assessments.html"'+(current&&current.id==="assessments"?' aria-current="page"':'')+'>Assessment center</a><span class="nav-label">Core reference</span>'+core.map(link).join("")+'<details class="nav-group"'+(current&&current.group==="specialization"?" open":"")+'><summary>Security specialization</summary><a href="'+prefix+'sections/'+overview.id+'.html"'+(current&&current.id===overview.id?' aria-current="page"':'')+'>Track overview</a>'+special.map(link).join("")+'</details>';
}
function shell(title,current,body){
 const prefix=current?"../":"./",links=nav(current,prefix);
 const redirect=!current?'<script>(function(){const routes='+JSON.stringify(legacy)+';let key;try{key=decodeURIComponent(location.hash.slice(1))}catch(_){return}if(Object.prototype.hasOwnProperty.call(routes,key))location.replace(routes[key]);})();</script>':"";
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Linux administration reference and authorized security specialization."><title>'+esc(title)+' | Linux Administration Reference</title><script>(function(){try{const t=localStorage.getItem("linux-reference-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(_){}})();</script><link rel="icon" type="image/svg+xml" href="'+prefix+'assets/favicon.svg"><link rel="stylesheet" href="'+prefix+'assets/styles.css"><script defer src="'+prefix+'assets/ui.js"></script><script defer src="'+prefix+'assets/assessment.js"></script></head><body><a class="skip" href="#reference">Skip to content</a>'+header(prefix)+'<div class="layout"><nav class="course-nav" aria-label="Course sections">'+links+'</nav><div class="workspace"><details class="mobile-nav"><summary>Course navigation</summary><nav aria-label="Mobile course sections">'+links+'</nav></details><main id="reference">'+body+'</main></div></div><footer class="site-footer">Educational reference · Confirm authorization and review commands before running them. <a href="https://github.com/M0stafaAhmed/Linux-from-Basics-Professional-/blob/main/LICENSE">License and permissions</a></footer><div id="ui-status" class="sr-only" role="status" aria-live="polite"></div>'+redirect+'</body></html>';
}
function card(p,prefix){
 const n=rendered.get(p.id).codeBlocks.length,index=p.parent?special.indexOf(p)+1:core.indexOf(p)+1;
 const description=descriptions[p.id]||"Authorized security-testing reference.";
 return '<a class="module-card" data-topic="'+topicOf(p)+'" data-search="'+esc(p.title+" "+description)+'" href="'+prefix+'sections/'+p.id+'.html"><div class="card-top"><span><span class="topic-dot" aria-hidden="true"></span>'+number(index)+' / '+esc(topicLabels[topicOf(p)])+'</span><span aria-hidden="true">↗</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(description)+'</p><span class="card-meta">'+n+' command '+(n===1?"example":"examples")+'</span></a>';
}
function home(){
 const scope=intro.body.replace(/<h1[^>]*>.*?<\/h1>/,"");
 return '<section class="hero" aria-labelledby="course-title"><div><span class="eyebrow">Linux Admin I → Linux Admin II · Field reference</span><h1 id="course-title">Understand the system.<br><span class="hero-emphasis">Operate with confidence.</span></h1><p>From basics to professional: explore Linux through practical commands, operational relationships and an inspect-first mindset.</p><div class="hero-actions"><a class="button primary" href="./sections/'+core[0].id+'.html">Start with the basics →</a><a class="button" href="#course-catalog">Browse sections</a><a class="button" href="./sections/assessments.html">Assessment center →</a></div></div>'+learningMap()+'</section><div class="metrics"><div class="metric"><strong>'+core.length+'</strong><span>Core sections</span></div><div class="metric"><strong>'+special.length+'</strong><span>Specialist sections</span></div><div class="metric"><strong>'+total+'</strong><span>Command examples</span></div></div><div class="scope-note">'+scope+'</div><div id="course-catalog"><div id="catalog-filter" class="catalog-filter" hidden><label for="module-filter">Find a reference section</label><input id="module-filter" type="search" placeholder="e.g. networking, sudo, storage" autocomplete="off"><p id="filter-result" aria-live="polite"></p></div><section data-catalog-group><div class="section-heading"><h2>Linux administration</h2><span>Core reference · '+core.length+' sections</span></div><div class="catalog-grid">'+core.map(p=>card(p,"./")).join("")+'</div></section><section data-catalog-group><div class="section-heading"><h2>Security specialization</h2><a href="./sections/pentest-specialization.html">Track overview →</a></div><p class="scope-note">Separate reference tracks for authorized security testing. These are not required to complete the administration material.</p><div class="catalog-grid">'+special.map(p=>card(p,"./")).join("")+'</div></section></div><section class="tool-callout"><div><h2>Sudoers Rule Explorer</h2><p>Interactive reference for subjects, hosts, run-as identities and commands.</p></div><a class="button" href="./tools/sudoers-rule-explorer.html">Open explorer →</a></section><p id="sudo"><a href="./sections/security-access.html#sudo">Go to the sudo lesson</a></p>';
}
function lesson(p){
 const item=rendered.get(p.id),first=item.headings[0];
 if(!first)throw Error("Module has no heading: "+p.id);
 let body=item.body.replace(new RegExp('<h[1-6] id="'+first.id+'">[\\s\\S]*?<\\/h[1-6]>'),"");
 body=body.replace(/<h4(?=\s|>)/g,"<h2").replace(/<\/h4>/g,"</h2>").replace(/<h5(?=\s|>)/g,"<h3").replace(/<\/h5>/g,"</h3>");
 const siblings=p.group==="core"?core:(p.parent?special:[pages.find(x=>x.id==="pentest-specialization"),...special]);
 const i=siblings.indexOf(p),prev=i>0?siblings[i-1]:null,next=i+1<siblings.length?siblings[i+1]:null;
 const children=pages.filter(x=>x.parent===p.id);
 const pager='<nav class="page-nav" aria-label="Page navigation"><a href="'+(prev?'./'+prev.id+'.html':'../index.html')+'"><small>← '+(prev?"Previous section":"Course home")+'</small><strong>'+esc(prev?prev.title:"Course home")+'</strong></a><a href="'+(next?'./'+next.id+'.html':'../index.html')+'"><small>'+(next?"Next section":"Course home")+' →</small><strong>'+esc(next?next.title:"Course home")+'</strong></a></nav>';
 const crumbs='<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="../index.html">Course home</a><span aria-hidden="true">/</span>'+(p.parent?'<a href="./'+p.parent+'.html">Specialization</a><span aria-hidden="true">/</span>':"")+'<span>'+esc(p.title)+'</span></nav>';
 const toc=[...item.headings.slice(1),{id:"assessment-lesson",title:"Knowledge check",level:4}];
 const count=item.codeBlocks.length;
 return crumbs+'<header class="lesson-header" data-topic="'+topicOf(p)+'"><span class="kicker"><span class="topic-dot" aria-hidden="true"></span>'+esc(groupName(p))+' · '+(p.id==="pentest-specialization"?"Track overview":"Section "+number(i+1)+" / "+number(siblings.length))+'</span><h1 id="'+esc(first.id)+'">'+esc(p.title)+'</h1>'+(descriptions[p.id]?'<p>'+esc(descriptions[p.id])+'</p>':"")+'<div class="lesson-meta"><span>'+count+' command '+(count===1?"example":"examples")+'</span><span>'+Math.max(0,item.headings.length-1)+' subsections</span><span>Reference material</span></div></header><div class="reading-grid"><article class="lesson-body">'+body+(children.length?'<h2>Specialization sections</h2><div class="catalog-grid">'+children.map(x=>card(x,"../")).join("")+'</div>':"")+quiz(p.id,"Check your understanding",assessment.lessons[p.id])+'<p><a href="./assessments.html">All assessments and local scores →</a></p>'+pager+'</article>'+(toc.length?'<aside class="page-toc"><details open><summary>On this page</summary>'+toc.map(x=>'<a'+(x.level>4?' class="nested"':'')+' href="#'+esc(x.id)+'">'+esc(x.title)+'</a>').join("")+'</details></aside>':"")+'</div>';
}
const outputs=new Map([["index.html",shell("Course home",null,home())]]);
for(const p of pages)outputs.set("sections/"+p.id+".html",shell(p.title,p,lesson(p)));
outputs.set("sections/assessments.html",shell("Assessment center",{id:"assessments",group:"assessment"},assessmentHub()));
const explorer=readFileSync("tools/sudoers-rule-explorer.html","utf8");
outputs.set("tools/sudoers-rule-explorer.html",explorer);
outputs.set("assets/styles.css",readFileSync("site/styles.css","utf8"));
outputs.set("assets/ui.js",readFileSync("site/ui.js","utf8"));
outputs.set("assets/assessment.js",readFileSync("site/assessment.js","utf8"));
outputs.set("assets/favicon.svg",readFileSync("site/favicon.svg","utf8"));
function normalize(path){const parts=[];for(const part of path.split("/")){if(!part||part===".")continue;if(part===".."){if(!parts.length)throw Error("Route escapes output: "+path);parts.pop()}else parts.push(part)}return parts.join("/")}
function verify(){
 let checked=0,exampleCount=0;
 for(const [path,html] of outputs){if(!path.endsWith(".html"))continue;
   const icons=[...html.matchAll(/<link rel="icon" type="image\/svg\+xml" href="([^"]+)"\s*>/g)];
   if(icons.length!==1||normalize(path.slice(0,path.lastIndexOf("/")+1)+icons[0][1])!=="assets/favicon.svg"||!outputs.has("assets/favicon.svg"))throw Error("Missing or incorrect favicon: "+path);
   const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
   if(new Set(ids).size!==ids.length)throw Error("Duplicate ID: "+path);
   if((html.match(/<h1\b/g)||[]).length!==1)throw Error("Expected single H1: "+path);
   for(const m of html.matchAll(/<(?:a|link|script)\b[^>]*\b(?:href|src)="([^"]+)"/g)){
     const link=m[1];if(/^https:\/\//.test(link))continue;
     const [rel,hash]=link.split("#"),dest=rel?normalize(path.slice(0,path.lastIndexOf("/")+1)+rel):path;
     if(!outputs.has(dest)||hash&&!outputs.get(dest).includes('id="'+hash+'"'))throw Error("Broken internal route: "+path+" -> "+link);
     checked++;
   }
 }
 for(const p of pages){
   const expected=[...sources.get(p.id).matchAll(/^\x60\x60\x60[^\n]*\n([\s\S]*?)^\x60\x60\x60\s*$/gm)].map(m=>m[1].replace(/\n$/,""));
   const actual=[...outputs.get("sections/"+p.id+".html").matchAll(/<pre tabindex="0"><code>([\s\S]*?)<\/code><\/pre>/g)].map(m=>m[1]);
   if(JSON.stringify(actual)!==JSON.stringify(expected.map(esc)))throw Error("Command rendering changed: "+p.id);
   exampleCount+=actual.length;
 }
 if(exampleCount!==total||!total)throw Error("Example total mismatch");
 for(const link of Object.values(legacy)){const [path,hash]=link.split("#");if(!outputs.get(normalize(path))?.includes('id="'+hash+'"'))throw Error("Broken legacy route: "+link)}
 if((explorer.match(/href="\.\.\/sections\/security-access\.html#sudo"/g)||[]).length!==2)throw Error("Explorer return routes missing");
 const forms=[...outputs.values()].join("").match(/class="quiz" data-quiz="/g)||[];
 const questions=[...outputs.values()].join("").match(/class="quiz-question" data-answer="/g)||[];
 if(forms.length!==pages.length+examDefs.length||questions.length!==assessmentCount)throw Error("Assessment rendering mismatch");
 console.log("Assessment verification: "+forms.length+" assessments, "+questions.length+" questions.");
 return {checked,exampleCount};
}
const verification=verify();
rmSync("dist",{recursive:true,force:true});mkdirSync("dist/sections",{recursive:true});mkdirSync("dist/assets",{recursive:true});mkdirSync("dist/tools",{recursive:true});
for(const [path,content] of outputs)writeFileSync("dist/"+path,content,"utf8");
console.log("Rendered "+pages.length+" independent course pages and "+total+" fenced command examples.");
console.log("Course verification: "+verification.checked+" internal routes/assets/fragments and "+verification.exampleCount+" exact rendered code blocks; all page headings and legacy routes valid.");
