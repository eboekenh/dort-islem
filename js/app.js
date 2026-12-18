import {OPS,METHODS,build,cellsAt,problemWith} from "./methods.js";
import {makeRound,diagnose} from "./tasks.js";
import {T,say,sign} from "./texts.js";

const $=(s,e=document)=>e.querySelector(s);
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids.filter(k=>k!=null));return n};
const KEY="dortIslem.v1";

/* what is remembered: choices and counts, only on this device */
const guess=(navigator.language||"tr").slice(0,2);
const mem={lang:METHODS.includes(guess)?guess:"en",method:METHODS.includes(guess)?guess:"en",variant:"exchange",res:{}};
try{
  const s=JSON.parse(localStorage.getItem(KEY)||"{}");
  for(const k of ["lang","method"])if(METHODS.includes(s[k]))mem[k]=s[k];
  if(s.variant==="fill")mem.variant="fill";
  for(const op of OPS){const r=s.res?.[op];if(r)mem.res[op]={n:+r.n||0,first:+r.first||0,cases:+r.cases||0}}
}catch{/* unreadable or blocked: start fresh */}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch{/* storage is blocked: the page still works */}};
const res=op=>mem.res[op]??={n:0,first:0,cases:0};

const t=(k,...a)=>{const x=T[mem.lang][k];return typeof x==="function"?x(...a):x};
const EXAMPLE={add:[267,158],sub:[503,268],mul:[123,45],div:[936,4]};
let op="div",tab="learn",learn=[...EXAMPLE.div],pos=0,round=null,fromCase=false;

const line=(o,[a,b])=>`${a} ${sign(mem.method,o)} ${b}`;

function board(g,upTo){
  const grid=el("div",{className:"grid"});
  grid.style.setProperty("--cols",g.cols);
  grid.style.gridTemplateRows=g.rows.map(k=>k==="s"?"calc(var(--u)*.7)":"calc(var(--u)*1.12)").join(" ");
  grid.style.gridTemplateColumns=`repeat(${g.cols},var(--u))`;
  const place=(n,r,c,c2=c,r2=r)=>{n.style.gridArea=`${r+1}/${c+1}/${r2+2}/${c2+2}`;grid.append(n)};
  for(const x of cellsAt(g,upTo).values())place(el("div",{className:["cell",x.kind,x.struck&&"struck",x.step===upTo&&upTo&&"new"].filter(Boolean).join(" "),textContent:x.t}),x.r,x.c);
  g.steps.slice(0,upTo+1).flatMap(s=>s.lines).forEach(l=>l.v?place(el("div",{className:"v"}),l.r1,l.c,l.c,l.r2):place(el("div",{className:"h"}),l.r,l.c1,l.c2));
  grid.setAttribute("aria-hidden","true");
  return el("div",{className:"board"},grid);
}

function learnView(v){
  const g=build(op,mem.method,...learn,mem.variant),last=g.steps.length-1;pos=Math.min(pos,last);
  if(op==="sub"&&mem.method==="de"){
    const s=el("select",{onchange:e=>{mem.variant=e.target.value;pos=0;save();draw()}},...["exchange","fill"].map(x=>el("option",{value:x,textContent:t("v_"+x),selected:mem.variant===x})));
    v.append(el("label",{className:"variant"},t("variant"),s));
  }
  v.append(el("h2",{textContent:line(op,learn)}),el("p",{className:"count",textContent:t("stepOf",pos+1,last+1)}),board(g,pos),
    el("p",{className:"say",textContent:say(mem.lang,g.steps[pos])}));
  $(".say",v).setAttribute("aria-live","polite");
  const move=d=>{pos+=d;draw();const b=$(d>0?"[data-next]":"[data-back]");(b.disabled?$("[data-again]"):b).focus({preventScroll:true})};
  const back=el("button",{textContent:t("back"),disabled:!pos,onclick:()=>move(-1)});back.dataset.back="";
  const next=el("button",{className:"pri",textContent:t("next"),disabled:pos===last,onclick:()=>move(1)});next.dataset.next="";
  const again=el("button",{textContent:t("again"),onclick:()=>{pos=0;draw();$("[data-next]").focus({preventScroll:true})}});again.dataset.again="";
  v.append(el("div",{className:"row"},back,next,again,fromCase?el("button",{textContent:t("backTo"),onclick:()=>{tab="practice";fromCase=false;draw();$("#ans")?.focus()}}):null));
  if(fromCase)return v.append(el("p",{className:"note",textContent:t("stepsNote"),style:"margin-top:12px"}));
  const inp=(id,x)=>el("input",{id,inputMode:"numeric",maxLength:4,value:x,autocomplete:"off"}),err=el("p",{className:"err"});err.setAttribute("role","alert");
  v.append(el("form",{className:"own",onsubmit:e=>{e.preventDefault();const n=["#n1","#n2"].map(s=>/^\d+$/.test($(s).value.trim())?Number($(s).value):NaN),bad=problemWith(op,...n);
      if(bad)err.textContent=t(bad);else{learn=n;pos=0;draw()}}},
    el("h2",{textContent:t("own"),style:"flex-basis:100%;font-size:20px"}),
    el("label",{},t("first"),inp("n1",learn[0])),el("label",{},t("second"),inp("n2",learn[1])),
    el("button",{className:"pri",textContent:t("show")}),el("button",{type:"button",textContent:t("other"),onclick:()=>{const r=makeRound(op);learn=r[2+Math.floor(Math.random()*3)];pos=0;draw()}}),err));
}

function caseView(v){
  if(!round||round.op!==op)round={op,tasks:makeRound(op),i:0,tries:0,looked:false,first:0,solved:false,msg:""};
  const r=round;
  v.append(el("div",{className:"dots"},...r.tasks.map((_,i)=>el("i",{className:i<r.i||(i===r.i&&r.solved)?"on":""}))));$(".dots",v).setAttribute("aria-hidden","true");
  if(r.i===r.tasks.length)return v.append(el("h2",{textContent:t("closed")}),el("p",{textContent:t("closedText",r.first),style:"margin:8px 0 18px"}),
    el("button",{className:"pri",textContent:t("newCase"),onclick:()=>{round=null;draw();$("#ans").focus()}}));
  const task=r.tasks[r.i];
  v.append(el("p",{className:"count",textContent:t("clue",r.i+1,r.tasks.length)}),el("p",{className:"task",textContent:line(op,task)+" ="}));
  const ans=el("input",{id:"ans",inputMode:"numeric",maxLength:6,autocomplete:"off",value:r.value??"",disabled:r.solved});ans.setAttribute("aria-label",t("ask"));
  v.append(el("form",{className:"row",onsubmit:e=>{e.preventDefault();const x=ans.value.trim();if(r.solved||!/^\d+$/.test(x))return ans.focus();
      r.value=x;const why=diagnose(op,...task,Number(x));
      if(!why){r.solved=true;const s=res(op);s.n++;if(!r.tries&&!r.looked){s.first++;r.first++}if(r.i===r.tasks.length-1)s.cases++;save();r.msg=T[mem.lang].right[r.i%3]}
      else{r.tries++;r.why=why}
      draw();(r.solved?$("[data-go]"):$("#ans")).focus();if(!r.solved)$("#ans").select()}},ans,r.solved?null:el("button",{className:"pri",textContent:t("check")})));
  const msg=el("div",{className:"msg"+(r.solved?" ok":"")});msg.setAttribute("role","status");
  if(r.solved){const go=el("button",{className:"pri",textContent:t(r.i<r.tasks.length-1?"nextClue":"next"),onclick:()=>{Object.assign(r,{i:r.i+1,tries:0,looked:false,solved:false,why:null,value:""});draw();$("#ans")?.focus()}});go.dataset.go="";msg.append(el("p",{textContent:r.msg}),go)}
  else if(r.why)msg.append(el("p",{textContent:t(r.why)}),el("button",{type:"button",textContent:t("steps"),onclick:()=>{r.looked=true;learn=[...task];pos=0;fromCase=true;tab="learn";draw()}}));
  v.append(msg);
}

function noteView(v){
  const done=OPS.filter(o=>mem.res[o]?.n);
  v.append(el("h2",{textContent:t("summary")}));
  if(!done.length)return v.append(el("p",{textContent:t("empty"),style:"margin-top:10px"}));
  v.append(el("table",{},el("thead",{},el("tr",{},...["colOp","colSolved","colFirst","colCases"].map(k=>el("th",{textContent:t(k)})))),
    el("tbody",{},...done.map(o=>el("tr",{},...[t(o),res(o).n,res(o).first,res(o).cases].map(x=>el("td",{textContent:x})))))));
  const weak=done.filter(o=>res(o).n>=5&&res(o).first/res(o).n<.6),known=done.some(o=>res(o).n>=5);
  if(known)v.append(el("p",{textContent:weak.length?`${t("look")} ${weak.map(o=>t(o)).join(", ")}`:t("good")}));
  const box=el("div",{className:"row",style:"margin-top:18px"});
  const ask=()=>box.replaceChildren(el("button",{textContent:t("clear"),onclick:()=>box.replaceChildren(el("button",{textContent:t("clearSure"),onclick:()=>{mem.res={};save();draw()}}),el("button",{textContent:t("cancel"),onclick:ask}))}));
  ask();v.append(box);
}

function draw(){
  document.documentElement.lang=mem.lang;document.title=t("title");
  document.querySelectorAll("[data-t]").forEach(n=>n.textContent=t(n.dataset.t));
  $("#lang").value=mem.lang;
  $("#method").replaceChildren(...METHODS.map(m=>el("option",{value:m,textContent:t("m_"+m),selected:m===mem.method})));
  const pick=(list,cur,label,go)=>list.map(x=>{const b=el("button",{onclick:()=>go(x)},...label(x));b.setAttribute("aria-pressed",x===cur);b.dataset.id=x;return b});
  const focus=document.activeElement?.dataset?.id;
  $("#ops").replaceChildren(...pick(OPS,op,x=>[el("b",{textContent:sign(mem.method,x)}),t(x)],x=>{op=x;learn=[...EXAMPLE[x]];pos=0;fromCase=false;draw()}));
  $("#tabs").replaceChildren(...pick(["learn","practice","summary"],tab,x=>[t(x)],x=>{tab=x;fromCase=false;draw()}));
  const v=$("#view");v.replaceChildren();({learn:learnView,practice:caseView,summary:noteView})[tab](v);
  if(focus)$(`[data-id="${focus}"]`)?.focus({preventScroll:true});
}
$("#lang").onchange=e=>{mem.lang=e.target.value;save();draw()};
$("#method").onchange=e=>{mem.method=e.target.value;pos=0;save();draw()};
draw();
