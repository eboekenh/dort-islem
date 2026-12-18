import test from "node:test";
import assert from "node:assert/strict";
import {OPS,METHODS,build,cellsAt,solve,problemWith} from "../js/methods.js";
import {makeRound,diagnose} from "../js/tasks.js";
import {T,say} from "../js/texts.js";

const variants=(op,m)=>op==="sub"&&m==="de"?["exchange","fill"]:["exchange"];
// reads the number that stands in a row of the finished grid
const read=(cells,row,from=0,to=99)=>Number([...cells.values()].filter(c=>c.r===row&&c.c>=from&&c.c<=to&&!c.kind&&typeof c.t==="number").sort((x,y)=>x.c-y.c).map(c=>c.t).join(""));
function answerOn(op,m,a,b,v){
  const g=build(op,m,a,b,v),cells=cellsAt(g,g.steps.length-1);
  for(const c of cells.values())assert.ok(c.c>=0&&c.c<g.cols&&c.r<g.rows.length,`${op} ${m} ${a} ${b}: cell outside the grid`);
  if(op==="div"){const n=String(a).length;return m==="en"?read(cells,0):m==="tr"?read(cells,1,n+1):read(cells,0,n+4)}
  const rows=g.rows.map((k,i)=>k==="n"?i:-1).filter(i=>i>=0);
  return read(cells,rows.at(-1));
}

test("the grid ends with the right answer for many tasks, in every method",()=>{
  const check=(op,a,b)=>{if(problemWith(op,a,b))return;for(const m of METHODS)for(const v of variants(op,m))assert.equal(answerOn(op,m,a,b,v),solve(op,a,b),`${op} ${m} ${v} ${a} ${b}`)};
  for(let a=1;a<1300;a+=7)for(let b=1;b<1100;b+=13){check("add",a,b);check("sub",a,b)}
  for(const [a,b] of [[9999,1],[9999,9999],[1000,1],[1000,999],[5005,2876],[500,500],[10,9]]){check("add",a,b);check("sub",a,b)}
  for(let a=1;a<1000;a+=3)for(let b=1;b<100;b+=4)check("mul",a,b);
  for(let a=2;a<10000;a++)for(const b of [2,3,4,7,9])if(a%b===0&&(a<1500||a%11===0))check("div",a,b);
});
test("the layouts differ where the countries differ",()=>{
  const carryRow=m=>{const g=build("add",m,47,38);return [...cellsAt(g,9).values()].find(c=>c.kind==="carry").r};
  assert.equal(carryRow("tr"),0);assert.equal(carryRow("de"),2);assert.equal(carryRow("en"),3);
  assert.ok(build("div","de",84,4).steps[0].put.some(c=>c.t===":"));
  assert.ok(build("div","tr",84,4).steps[0].lines.some(l=>l.v));
  const first=m=>build("mul",m,12,34).steps.find(s=>s.k==="mulCol").p.y;
  assert.equal(first("de"),3);assert.equal(first("tr"),4);
});
test("every step has a sentence in every language",()=>{
  for(const l of METHODS)for(const op of OPS)for(const m of METHODS)for(const v of variants(op,m))
    for(const [a,b] of [...makeRound(op),...(op==="div"?[[824,8],[96,4],[408,4]]:op==="sub"?[[1002,3],[1000,999]]:[[95,7],[308,9]])])
      for(const s of build(op,m,a,b,v).steps){const x=say(l,s,m);assert.ok(x&&!/undefined|NaN|\[object/.test(x),`${l} ${m} ${s.k}: ${x}`)}
  for(const l of ["de","en"])assert.deepEqual(Object.keys(T[l]).sort(),Object.keys(T.tr).sort());
});
test("rounds have five solvable tasks",()=>{
  for(let i=0;i<200;i++)for(const op of OPS){const r=makeRound(op);assert.equal(r.length,5);for(const [a,b] of r){assert.equal(problemWith(op,a,b),null);assert.ok(Number.isInteger(solve(op,a,b)))}}
});
test("typical mistakes get their own explanation",()=>{
  assert.equal(diagnose("add",47,38,75),"whyNoCarry");
  assert.equal(diagnose("sub",52,38,26),"whySmallBig");
  assert.equal(diagnose("sub",52,38,24),"whyNoBorrow");
  assert.equal(diagnose("mul",23,14,115),"whyShift");
  assert.equal(diagnose("mul",27,4,88),"whyMulCarry");
  assert.equal(diagnose("div",412,4,13),"whyZero");
  assert.equal(diagnose("add",47,38,85),null);
});
test("an explanation never contains the result",()=>{
  for(const l of METHODS)for(const [k,v] of Object.entries(T[l]))if(k.startsWith("why"))assert.ok(!/\d{2,}/.test(v.replace("10","")),`${l} ${k}`);
});
test("tasks that cannot be shown name the reason",()=>{
  assert.equal(problemWith("sub",3,9),"errOrder");assert.equal(problemWith("div",10,4),"errRest");assert.equal(problemWith("div",10,12),"errDiv");assert.equal(problemWith("add",0,1),"errNumber");
});
