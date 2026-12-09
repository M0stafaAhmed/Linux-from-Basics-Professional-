/* Local, progressive assessment enhancement. No network or account. */
(function(){
 "use strict";
 const KEY="linux-reference-assessments-v1";
 const valid=(v,total)=>v&&Number.isInteger(v.correct)&&v.total===total&&v.correct>=0&&v.correct<=total;
 let scores=Object.create(null),storageOK=true;
 function load(){const next=Object.create(null);try{const raw=JSON.parse(localStorage.getItem(KEY)||"{}");if(raw&&typeof raw==="object"&&!Array.isArray(raw))for(const [id,v] of Object.entries(raw))if(/^[a-z0-9-]+$/.test(id)&&v&&valid(v,v.total)&&[2,6].includes(v.total))next[id]=v;scores=next;storageOK=true}catch(_){storageOK=false}}
 load();
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(scores));storageOK=true}catch(_){storageOK=false}}
 function refresh(){
   const rows=Array.from(document.querySelectorAll("[data-score-for]"));let count=0;
   for(const row of rows){const v=scores[row.dataset.scoreFor],total=Number(row.dataset.total);if(valid(v,total)){row.textContent=v.correct+" / "+total;count++}else row.textContent="Not recorded"}
   const summary=document.querySelector("[data-progress-summary]");
   if(summary)summary.textContent=count+" of "+rows.length+" assessments scored."+(storageOK?" Latest results are local to this browser.":" Storage unavailable; scores are temporary on this page.");
 }
 for(const form of document.querySelectorAll("form[data-quiz]")){
   const questions=Array.from(form.querySelectorAll(".quiz-question")),result=form.querySelector(".quiz-result"),actions=form.querySelector(".quiz-actions");
   function resetFeedback(){for(const field of questions){field.removeAttribute("data-result");const feedback=field.querySelector(".quiz-feedback");feedback.hidden=true;feedback.textContent="";const explanation=field.querySelector("details");explanation.hidden=true;explanation.open=false}result.textContent="";}
   resetFeedback();actions.hidden=false;
   form.addEventListener("submit",e=>e.preventDefault());
   form.addEventListener("change",resetFeedback);
   form.querySelector("[data-grade]").addEventListener("click",()=>{
     const selected=questions.map(q=>q.querySelector("input:checked"));
     const missing=selected.findIndex(x=>!x);
     if(missing>=0){result.textContent="Answer all questions before checking. Question "+(missing+1)+" is unanswered.";questions[missing].querySelector("input").focus();return}
     let correct=0;
     questions.forEach((field,i)=>{const ok=selected[i].value===field.dataset.answer;correct+=Number(ok);field.dataset.result=ok?"correct":"incorrect";const feedback=field.querySelector(".quiz-feedback");feedback.textContent=ok?"Correct":"Review this answer";feedback.hidden=false;const explanation=field.querySelector("details");explanation.hidden=false;explanation.open=true});
     scores[form.dataset.quiz]={correct,total:questions.length};persist();refresh();
     result.textContent="Score: "+correct+" of "+questions.length+". "+(storageOK?"Latest score saved locally.":"Browser storage unavailable; score is temporary.")+" Review the explanations before retrying.";
   });
   form.querySelector("[data-retry]").addEventListener("click",()=>{form.reset();resetFeedback();result.textContent="Ready for another attempt. The latest recorded score is unchanged.";questions[0].querySelector("input").focus()});
 }
 const clear=document.querySelector("[data-clear-scores]");if(clear){clear.hidden=false;clear.addEventListener("click",()=>{if(!window.confirm("Clear all locally stored Linux Reference assessment scores?"))return;scores=Object.create(null);try{localStorage.removeItem(KEY);storageOK=true}catch(_){storageOK=false}for(const result of document.querySelectorAll(".quiz-result"))if(result.textContent.includes("Latest score saved locally."))result.textContent=result.textContent.replace("Latest score saved locally.","Local score cleared.");refresh()})}
 window.addEventListener("pageshow",e=>{if(e.persisted){load();refresh()}});
 window.addEventListener("storage",e=>{if(e.key===KEY||e.key===null){load();refresh()}});
 refresh();
})();