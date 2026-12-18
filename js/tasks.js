// Practice tasks from easy to hard, and the reason behind a wrong answer.
import {solve} from "./methods.js";
const at=(n,i)=>Math.floor(n/10**i)%10;
const rnd=(lo,hi,r)=>lo+Math.floor(r()*(hi-lo+1));
const carries=(a,b)=>{let c=0,n=0;for(let i=0;i<4;i++){c=at(a,i)+at(b,i)+c>9?1:0;n+=c}return n};
const borrows=(a,b)=>{let c=0,n=0;for(let i=0;i<4;i++){c=at(a,i)-at(b,i)-c<0?1:0;n+=c}return n};
const find=(make,ok)=>{for(;;){const t=make();if(ok(...t))return t}};

export function makeRound(op,r=Math.random){
  const L={
    add:[[()=>[rnd(12,89,r),rnd(11,89,r)],(a,b)=>!carries(a,b)&&a+b<100],[()=>[rnd(15,89,r),rnd(15,89,r)],(a,b)=>carries(a,b)===1&&a+b<100],
      [()=>[rnd(120,799,r),rnd(110,899,r)],(a,b)=>carries(a,b)===1],[()=>[rnd(155,799,r),rnd(155,899,r)],(a,b)=>carries(a,b)===2],[()=>[rnd(355,999,r),rnd(255,999,r)],(a,b)=>carries(a,b)===3]],
    sub:[[()=>[rnd(35,99,r),rnd(11,60,r)],(a,b)=>a-b>9&&!borrows(a,b)],[()=>[rnd(31,98,r),rnd(12,69,r)],(a,b)=>a-b>9&&borrows(a,b)===1],
      [()=>[rnd(310,989,r),rnd(110,600,r)],(a,b)=>a-b>99&&borrows(a,b)===1],[()=>[rnd(310,989,r),rnd(110,600,r)],(a,b)=>a-b>99&&borrows(a,b)===2],[()=>[rnd(2,9,r)*100+rnd(1,8,r),rnd(109,690,r)],(a,b)=>a-b>99&&at(b,0)>at(a,0)&&at(b,1)>0]],
    mul:[[()=>[rnd(12,34,r),rnd(2,3,r)],(a,b)=>at(a,0)*b<10&&at(a,0)>0],[()=>[rnd(14,89,r),rnd(3,9,r)],(a,b)=>at(a,0)*b>9],[()=>[rnd(124,489,r),rnd(3,9,r)],(a,b)=>at(a,0)*b>9&&at(a,1)>0],
      [()=>[rnd(12,49,r),rnd(12,29,r)],(a,b)=>at(a,0)>0&&at(b,0)>0],[()=>[rnd(112,399,r),rnd(13,59,r)],(a,b)=>at(a,0)>0&&at(a,1)>0&&at(b,0)>0]],
    div:[[()=>{const b=rnd(2,4,r);return [b*rnd(11,23,r),b]},(a,b)=>String(a).split("").every(d=>d%b===0&&d>0)],[()=>{const b=rnd(3,7,r);return [b*rnd(12,29,r),b]},(a,b)=>a<100&&at(a,1)%b>0&&at(a,1)>b],
      [()=>{const b=rnd(3,9,r);return [b*rnd(21,89,r),b]},(a,b)=>a>99&&at(a,2)<b&&at(a/b,0)>0],[()=>{const b=rnd(3,8,r);return [b*rnd(121,299,r),b]},(a,b)=>a<1000&&at(a/b,1)>0&&at(a/b,0)>0],[()=>{const b=rnd(3,8,r);return [b*(rnd(1,3,r)*100+rnd(1,9,r)),b]},a=>a<1000]]
  }[op];
  return L.map(([make,ok])=>find(make,ok));
}

// Returns the key of an explanation. The result itself is never part of it.
export function diagnose(op,a,b,answer){
  const right=solve(op,a,b);
  if(answer===right)return null;
  const digits=f=>{let s=0;for(let i=0;i<5;i++)s+=f(at(a,i),at(b,i))*10**i;return s};
  if(op==="add"){
    if(answer===digits((x,y)=>(x+y)%10))return "whyNoCarry";
    if(answer===a-b||answer===b-a)return "whyOtherOp";
  }
  if(op==="sub"){
    if(answer===digits((x,y)=>Math.abs(x-y)))return "whySmallBig";
    if(answer===a+b)return "whyOtherOp";
    if(answer>right&&answer===digits((x,y)=>(x-y+10)%10))return "whyNoBorrow";
  }
  if(op==="mul"){
    if(b>9&&answer===a*at(b,0)+a*at(b,1))return "whyShift";
    if(b>9&&(answer===a*at(b,0)||answer===a*at(b,1)*10))return "whyOnePart";
    let s=0;if(b<10){for(let i=0;i<String(a).length;i++){const v=at(a,i)*b;s+=(i===String(a).length-1?v:v%10)*10**i}if(answer===s)return "whyMulCarry"}
    if(answer===a+b)return "whyOtherOp";
  }
  if(op==="div"&&String(right).includes("0")&&String(answer)===String(right).replace("0",""))return "whyZero";
  const diff=Math.abs(answer-right);
  if(op!=="div"&&(diff===1||diff===2))return "whyClose";
  if((op==="add"||op==="sub")&&[10,100,1000].includes(diff))return "whyPlace";
  return {add:"whyAdd",sub:"whySub",mul:"whyMul",div:"whyDiv"}[op];
}
