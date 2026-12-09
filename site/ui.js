/* Progressive enhancements. Navigation and reading require no JavaScript. */
(function(){
 "use strict";
 const root=document.documentElement, themeButton=document.querySelector("[data-theme-toggle]");
 const readTheme=()=>{try{return localStorage.getItem("linux-reference-theme")}catch(_){return null}};
 const currentTheme=()=>root.dataset.theme||(window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");
 const setTheme=value=>{root.dataset.theme=value;if(themeButton){themeButton.textContent=value==="light"?"Dark mode":"Light mode";themeButton.setAttribute("aria-label","Switch to "+(value==="light"?"dark":"light")+" mode")}};
 const saved=readTheme();if(saved==="light"||saved==="dark")setTheme(saved);
 if(themeButton){setTheme(currentTheme());themeButton.hidden=false;themeButton.addEventListener("click",async()=>{
   if(themeButton.disabled)return;
   const next=currentTheme()==="light"?"dark":"light";
   const apply=()=>{setTheme(next);try{localStorage.setItem("linux-reference-theme",next)}catch(_){}};
   const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   if(reduced||typeof document.startViewTransition!=="function"){apply();return}
   themeButton.disabled=true;root.classList.add("theme-switching");
   try{const transition=document.startViewTransition(apply);await transition.finished}
   catch(_){if(currentTheme()!==next)apply()}
   finally{root.classList.remove("theme-switching");themeButton.disabled=false}
 })}
 const status=document.getElementById("ui-status");
 const announce=message=>{if(status)status.textContent=message};
 document.querySelectorAll(".copy-code").forEach(button=>{
   button.hidden=false;
   button.addEventListener("click",async()=>{
     const code=button.closest(".code-block").querySelector("pre code");
     if(!code)return;
     try{
       if(!navigator.clipboard||!navigator.clipboard.writeText)throw Error("Clipboard unavailable");
       await navigator.clipboard.writeText(code.textContent);
       button.textContent="Copied";announce("Command example copied.");
       window.setTimeout(()=>{button.textContent="Copy"},1800);
     }catch(_){
       try{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);announce("Automatic copy unavailable. Text selected; copy it manually.");button.textContent="Selected"}catch(_){announce("Automatic copy unavailable. Select the command and copy it manually.");button.textContent="Copy manually"}
     }
   });
 });
 const filter=document.getElementById("module-filter"),filterBox=document.getElementById("catalog-filter"),result=document.getElementById("filter-result");
 if(filter&&filterBox&&result){
   const cards=Array.from(document.querySelectorAll(".module-card[data-search]"));
   filterBox.hidden=false;
   const apply=()=>{const q=filter.value.trim().toLowerCase();let n=0;for(const card of cards){const visible=!q||card.dataset.search.toLowerCase().includes(q);card.hidden=!visible;if(visible)n++}result.textContent=n+" of "+cards.length+" sections shown.";document.querySelectorAll("[data-catalog-group]").forEach(g=>{g.hidden=!Array.from(g.querySelectorAll(".module-card")).some(c=>!c.hidden)})};
   filter.addEventListener("input",apply);apply();
 }
 // Floating return control: no URL/hash mutation and no scroll-history entry.
 const backTop=document.createElement("button");
 backTop.type="button";
 backTop.className="back-to-top";
 backTop.setAttribute("aria-label","Back to top");
 backTop.title="Back to top";
 backTop.hidden=true;
 backTop.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
 document.body.append(backTop);
 const updateBackTop=()=>{backTop.hidden=window.scrollY<320};
 window.addEventListener("scroll",updateBackTop,{passive:true});
 window.addEventListener("pageshow",updateBackTop);
 backTop.addEventListener("click",()=>{
   const heading=document.querySelector("h1");
   if(heading){
     if(!heading.hasAttribute("tabindex"))heading.setAttribute("tabindex","-1");
     heading.focus({preventScroll:true});
   }
   const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   window.scrollTo({top:0,behavior:reduced?"instant":"smooth"});
 });
 updateBackTop();
 const toc=document.querySelector(".page-toc details");
 if(toc&&window.matchMedia&&window.matchMedia("(max-width: 1180px)").matches)toc.removeAttribute("open");
})();