// Written methods as they are laid out in Turkey, Germany and England.
// build() returns a grid that fills up step by step. It knows nothing about the page or the language:
// every step carries a text key and numbers, texts.js turns them into a sentence.
export const OPS=["add","sub","mul","div"];
export const METHODS=["tr","de","en"];
const D=n=>String(n).split("").map(Number);          // 407 -> [4,0,7]
const at=(n,i)=>Math.floor(n/10**i)%10;              // digit at place i, 0 = ones
const len=n=>String(n).length;

export function solve(op,a,b){return {add:a+b,sub:a-b,mul:a*b,div:a/b}[op]}

// null if the task can be shown, otherwise the key of the reason
export function problemWith(op,a,b){
  if(![a,b].every(n=>Number.isInteger(n)&&n>0))return "errNumber";
  if((op==="add"||op==="sub")&&Math.max(a,b)>9999)return "errBig4";
  if(op==="sub"&&a<b)return "errOrder";
  if(op==="mul"&&(a>999||b>99))return "errMul";
  if(op==="div"&&(a>9999||b>9||b<2))return "errDiv";
  if(op==="div"&&a%b)return "errRest";
  return null;
}

export function build(op,method,a,b,variant="exchange"){
  const g={rows:[],cols:0,steps:[]};
  const step=(k,p={},put=[],strike=[],lines=[])=>g.steps.push({k,p,put,strike,lines});
  const num=(n,r,right,kind)=>D(n).map((t,i,all)=>({r,c:right-all.length+1+i,t,kind}));
  ({add,sub,mul,div})[op]();
  return g;

  function add(){
    const s=a+b,W=len(s);g.cols=W+1;
    // where the carried digit is written: Turkey above, Germany between the numbers and the line, England below the answer
    const R=method==="tr"?{c:0,a:1,b:2,s:3}:method==="de"?{a:0,b:1,c:2,s:3}:{a:0,b:1,s:2,c:3};
    g.rows=method==="tr"?["s","n","n","n"]:method==="de"?["n","n","s","n"]:["n","n","n","s"];
    step("addSetup",{a,b},[...num(a,R.a,W),...num(b,R.b,W),{r:R.b,c:0,t:"+"}],[],[{r:R.s,c1:0,c2:W}]);
    let c=0;const n=Math.max(len(a),len(b));
    for(let i=0;i<n;i++){
      const x=at(a,i),y=at(b,i),sum=x+y+c,col=W-i,put=[{r:R.s,c:col,t:sum%10}];
      const next=sum>9?1:0;if(next)put.push({r:R.c,c:col-1,t:1,kind:"carry"});
      step(next?"addCarry":"addCol",{i,x,y,c,sum,d:sum%10},put);c=next;
    }
    if(c)step("addDown",{},[{r:R.s,c:W-n,t:1}]);
  }

  function sub(){
    const s=a-b,W=len(a),fill=method==="de"&&variant==="fill";g.cols=W+1;
    const R=fill?{a:0,b:1,c:2,s:3}:{c:0,a:1,b:2,s:3};
    g.rows=fill?["n","n","s","n"]:["s","n","n","n"];
    step("subSetup",{a,b},[...num(a,R.a,W),...num(b,R.b,W),{r:R.b,c:0,t:"−"}],[],[{r:R.s,c1:0,c2:W}]);
    const write=(i,d)=>i<len(s)?[{r:R.s,c:W-i,t:d}]:[];      // no zeros in front of the answer
    if(fill){
      let c=0;
      for(let i=0;i<W;i++){
        const x=at(a,i),y=at(b,i)+c,more=x<y?1:0,d=x+10*more-y;
        step(more?"fillCarry":"fillCol",{i,y:at(b,i),c,from:y,to:x+10*more,d,skip:i>=len(s)},
          [...write(i,d),...(more?[{r:R.c,c:W-i-1,t:1,kind:"carry"}]:[])]);c=more;
      }
      return;
    }
    const top=D(a).reverse();
    for(let i=0;i<W;i++){
      const y=at(b,i);
      if(top[i]<y){
        let j=i+1;while(top[j]===0)j++;
        const put=[],strike=[];
        for(let k=j;k>=i;k--){
          top[k]=k===j?top[k]-1:k===i?top[k]+10:9;
          put.push({r:R.c,c:W-k,t:top[k],kind:"carry"});strike.push([R.a,W-k]);
        }
        step(j-i>1?"exchangeFar":"exchange",{i,j,y,had:top[i]-10,now:top[i],left:top[j]},put,strike);
      }
      step("subCol",{i,x:top[i],y,d:top[i]-y,skip:i>=len(s)},write(i,top[i]-y));
    }
  }

  function mul(){
    const s=a*b,db=D(b),la=len(a),lb=db.length;
    const oneRow=lb===1;
    if(method==="de"){
      // both numbers on one line; each partial product ends under the digit it belongs to
      const right=la+lb;                                        // a, dot, b in columns 0 .. la+lb
      const shift=Math.max(0,len(s)-(right+1));g.cols=right+1+shift;
      const col=c=>c+shift;
      g.rows=["n",...db.map(()=>"n"),...(oneRow?[]:["n"])];
      step("mulSetupDe",{a,b,lead:db[0],oneRow},[...D(a).map((t,i)=>({r:0,c:col(i),t})),{r:0,c:col(la),t:"·"},...db.map((t,i)=>({r:0,c:col(la+1+i),t}))],[],[{r:1,c1:0,c2:g.cols-1}]);
      db.forEach((y,k)=>part(y,lb-1-k,1+k,col(la+1+k),0));
      if(!oneRow)step("mulSum",{parts:db.map((y,k)=>a*y*10**(lb-1-k)),s},num(s,1+lb,g.cols-1),[],[{r:1+lb,c1:0,c2:g.cols-1}]);
      return;
    }
    const W=Math.max(len(s),la,lb);g.cols=W+1;
    const below=method==="en"&&oneRow;                          // short multiplication: carried digits below the answer
    g.rows=["n","n",...db.map(()=>"n"),...(oneRow?[]:["n"]),...(below?["s"]:[])];
    step("mulSetup",{a,b,oneRow},[...num(a,0,W),...num(b,1,W),{r:1,c:0,t:"×"}],[],[{r:2,c1:0,c2:W}]);
    for(let k=0;k<lb;k++){
      const zero=method==="en"&&k>0;
      if(zero)step("mulZero",{k},[{r:2+k,c:W,t:0}]);
      else if(k>0)step("mulShift",{k},[]);
      part(at(b,k),k,2+k,W-k,below?3:0);
    }
    if(!oneRow)step("mulSum",{parts:[at(b,0)*a,at(b,1)*a*10],s},num(s,2+lb,W),[],[{r:2+lb,c1:0,c2:W}]);

  }
  // one digit y of the second number times all digits of a
  function part(y,place,r,right,carryRow){
    let c=0;const n=len(a);
    for(let i=0;i<n;i++){
      const x=at(a,i),v=x*y,t=v+c,last=i===n-1,next=Math.floor(t/10);
      const put=last?D(t).map((q,k,all)=>({r,c:right-i-all.length+1+k,t:q})):[{r,c:right-i,t:t%10}];
      if(!last&&next&&carryRow)put.push({r:carryRow,c:right-i-1,t:next,kind:"carry"});
      step(last||!next?"mulCol":"mulCarry",{x,y,v,c,t,d:t%10,next,place},put);c=last?0:next;
    }
  }

  function div(){
    const q=a/b,da=D(a),n=da.length,dq=D(q);
    if(method==="en"){
      g.cols=n+1;g.rows=["n","n"];
      step("busSetup",{a,b},[{r:1,c:0,t:b,kind:"bus"},...da.map((t,i)=>({r:1,c:i+1,t}))],[],[{r:1,c1:1,c2:n}]);
      let rem=0,started=false;
      da.forEach((x,i)=>{
        const cur=rem*10+x,d=Math.floor(cur/b),r=cur%b,put=[];
        if(d||started){started=true;put.push({r:0,c:i+1,t:d})}
        if(r&&i<n-1)put.push({r:1,c:i+2,t:r,kind:"pre"});
        step(!started?"busNone":r?"busRest":"busCol",{cur,b,d,p:d*b,r},put);rem=r;
      });
      return;
    }
    // column 0 stays free for the minus sign
    const tr=method==="tr",qc=tr?n+1:n+4;
    g.cols=tr?n+1+Math.max(dq.length,1):n+4+dq.length;g.rows=tr?["n","n"]:["n"];
    step(tr?"divSetupTr":"divSetupDe",{a,b},[...da.map((t,i)=>({r:0,c:i+1,t})),
      ...(tr?[{r:0,c:n+1,t:b}]:[{r:0,c:n+1,t:":"},{r:0,c:n+2,t:b},{r:0,c:n+3,t:"="}])],[],
      tr?[{r:1,c1:n+1,c2:g.cols-1},{v:1,r1:0,r2:1,c:n+1}]:[]);
    let i=0,cur=da[0];while(cur<b)cur=cur*10+da[++i];
    let row=0,k=0,first=true;
    for(;;){
      const d=Math.floor(cur/b),p=d*b,r=cur-p,c=i+1;
      const qcell={r:tr?1:0,c:qc+k,t:d};k++;
      if(d===0)step("divZero",{cur,b},[qcell]);
      else{
        step(first&&i>0?"divFirst":"divHow",{cur,b,d,lead:da[0]},[qcell]);
        const w=len(p);
        step("divTimes",{d,b,p},[...num(p,row+1,c),{r:row+1,c:c-Math.max(w,len(cur)),t:"−",kind:"minus"}]);
        step("divMinus",{cur,p,r},num(r,row+2,c),[],[{r:row+2,c1:c-Math.max(w,len(cur)),c2:c}]);
        row+=2;
      }
      first=false;cur=r;i++;
      if(i>=n)break;
      cur=cur*10+da[i];
      step("divDown",{x:da[i],cur},[{r:row,c:i+1,t:da[i]}]);
    }
    while(g.rows.length<row+1)g.rows.push("n");
    step("divCheck",{q,b,a},[]);
  }
}

// What is on the grid after a number of steps: "r,c" -> cell. Later cells replace earlier ones of the same kind.
export function cellsAt(g,upTo){
  const m=new Map();
  g.steps.slice(0,upTo+1).forEach((s,i)=>{
    s.put.forEach(x=>m.set(`${x.r},${x.c}${x.kind==="pre"?"p":""}`,{...x,step:i}));
    s.strike.forEach(([r,c])=>{const x=m.get(`${r},${c}`);if(x)m.set(`${r},${c}`,{...x,struck:true})});
  });
  return m;
}
