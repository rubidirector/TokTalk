// 사진에서 볼록한 점을 직접 찾아 읽는다. AI를 쓰지 않아 빠르고, 돌아간 점자도 읽는다.
// 목록에 있는 낱말이고 점 8개 이상이 점자 격자에 딱 맞을 때만 답한다. 아니면 null.
import { dec } from "./korean-braille.js";
let KNOWN = [];
function gridRead(P){ // P:[[x,y]]
 const n=P.length;if(n<2)return null;const nn=[];
 for(let i=0;i<n;i++){let b=1e9,v=null;for(let j=0;j<n;j++)if(i!=j){const dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],D=Math.hypot(dx,dy);if(D<b){b=D;v=[dx,dy,D]}}nn.push(v)}
 const srt=nn.map(v=>v[2]).sort((a,b)=>a-b),Ds=[];for(const v of srt)for(const e of[v,v/1.414]){if(e<srt[0]*.68)continue;if(!Ds.some(q=>Math.abs(q-e)<e*.06))Ds.push(e)}
 let top=null;for(const d of Ds.slice(0,7)){const z=gridAt(P,d);if(z&&(!top||z.sc>top.sc))top=z}return top}
function gridAt(P,d0){const n=P.length;
 let cs=0,sn=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!=j){const dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],D=Math.hypot(dx,dy);if(D<d0*1.25&&D>d0*.75){const a=Math.atan2(dy,dx)*4;cs+=Math.cos(a);sn+=Math.sin(a)}}
 if(!cs&&!sn)return null;const th=Math.atan2(sn,cs)/4;let best=null;
 for(let q=0;q<4;q++){const a=-(th+q*Math.PI/2),c=Math.cos(a),s=Math.sin(a);const R=P.map(([x,y])=>[x*c-y*s,x*s+y*c]);
  const ys=R.map(p=>p[1]).sort((a,b)=>a-b),y0=ys[0];
  // 휜 줄을 견디도록 세로 위치는 이웃 점과의 차이로 정함
  const r=rows(R,d0);if(!r)continue;
  const cols=[];[...R.keys()].sort((i,j)=>R[i][0]-R[j][0]).forEach(i=>{const l=cols.at(-1);if(l&&R[i][0]-l.x<d0*.42){l.i.push(i);l.x=l.i.reduce((s,k)=>s+R[k][0],0)/l.i.length}else cols.push({x:R[i][0],i:[i]})});
  for(const o of r){const C=cols.map(k=>({x:k.x,m:k.i.reduce((m,i)=>m|1<<o[i],0),dup:new Set(k.i.map(i=>o[i])).size!=k.i.length}));if(C.some(c=>c.dup||c.m>7))continue;
   for(const cells of pair(C,d0)){const t=dec(cells);if(!t||t.includes('?'))continue;const w=t.replace(/ /g,''),k=KNOWN.includes(w);const sc=(k?100:0)-(cells.sp+cells.dv*3)*4-[...w].filter(ch=>!COMMON.has(ch)).length*6-(q?.5:0);if(!best||sc>best.sc)best={cells:[...cells],t,sc,known:k,q}}}}
 return best}
const COMMON=new Set([...'가각간갈감갑강개객거건검게겨결경계고곡곤골공과관광교구국군궁권귀규균그극근글금급기길김까꽃꿈끝나난날남내너널네년노녹논놀농높누눈뉴는늘능니다단달담당대더덕도독돈동두둘뒤드득든들등디따때또라락란람랑래량러런럼레력련로록론료류르른를름리린림마막만말망맞매맥머먹멀메면명모목몸무문물미민밀바박반발밤방배백버번벌범법베벨변별병보복본볼봄부북분불비빈빛사산살삼상새색생샴서석선설성세소속손솔송수숙순술숨쉬스습승시식신실심십싸쓰아악안알암압애액야약양어언얼업에엔여역연열염엽영예오옥온올와완왕외요용우운울움원월위유육은을음응의이인일임입있잎자작잔잠장재저적전절점접정제조족종좋주죽준중즉증지직진질집차착찬참창찾책처천철첫청체초촌총최추축출충취층치친칠침카칸커컵케코콜쿠크키타탁탄탈탕태터텔토통투트특티파판팔패퍼페편평포폭표푸품풍프피필하학한할함합항해햇행향허험헤현형호혹홀홍화환활회획효후훈휘휴흐흑흥희히힘닫힘린']);
function rows(R,d){ // 행 번호 후보들
 const n=R.length,off=Array(n).fill(null);off[0]=0;const st=[0];
 // 가까운 점끼리 이어 상대적인 줄 차이를 셈
 const E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const D=Math.hypot(R[i][0]-R[j][0],R[i][1]-R[j][1]);E.push([D,i,j])}E.sort((a,b)=>a[0]-b[0]);
 const adj=Array.from({length:n},()=>[]),p=[...Array(n).keys()],f=x=>p[x]==x?x:p[x]=f(p[x]);for(const[D,i,j]of E)if(f(i)!=f(j)){p[f(i)]=f(j);adj[i].push(j);adj[j].push(i)}
 while(st.length){const i=st.pop();for(const j of adj[i])if(off[j]==null){const v=(R[j][1]-R[i][1])/d,k=Math.round(v);if(Math.abs(v-k)>.4)return null;off[j]=off[i]+k;st.push(j)}}
 const mn=Math.min(...off),mx=Math.max(...off);if(mx-mn>2)return null;const out=[];for(let s=0;s<=2-(mx-mn);s++)out.push(off.map(o=>o-mn+s));return out}
function pair(C,d){ // 세로줄을 두 개씩 한 칸으로 묶는 모든 방법
 const res=[],N=C.length;if(N>40)return res;
 const xs=[];const go=(i,cells,sp,last)=>{if(res.length>400)return;if(i>=N){const r=[...cells];r.sp=sp;const g=xs.slice(1).map((v,i)=>v-xs[i]).filter(v=>v<3.9).sort((a,b)=>a-b),md=g[g.length>>1]||0;r.dv=g.reduce((s,v)=>s+Math.min(1,Math.abs(v-md)),0)/Math.max(1,g.length);res.push(r);return}
  // last: 앞 칸의 왼쪽 줄 x
  const c=C[i],nx=C[i+1];
  const opts=[];if(nx&&nx.x-c.x<d*1.35&&nx.x-c.x>d*.65)opts.push([c.x,c.m|nx.m<<3,2]);opts.push([c.x,c.m,1],[c.x-d,c.m<<3,1]);
  for(const[x0,m,k]of opts){let pen=0,blank=false;if(last!=null){const g=(x0-last)/d;if(g<1.75)continue;if(g>3.9)blank=true;pen=blank?0:Math.max(0,g-3)*.6}
   xs.push(x0/d);go(i+k,blank?[...cells,0,m]:[...cells,m],sp+pen,x0);xs.pop()}};
 go(0,[],0,null);return res}
// 사진에서 점 찾기: 둘레보다 밝거나 어두운 작은 동그라미
function boxblur(a,w,h,r){const t=new Float32Array(w*h),o=new Float32Array(w*h),n=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[y*w+x]=s/n;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){o[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}return o}
function blobs(g,w,h,r){const b1=boxblur(boxblur(g,w,h,Math.max(1,r*.35|0)),w,h,Math.max(1,r*.35|0)),b2=boxblur(boxblur(g,w,h,Math.round(r*1.5)),w,h,Math.round(r*1.5));
 const e=new Float32Array(w*h);for(let i=0;i<e.length;i++){const d=b1[i]-b2[i];e[i]=d*d}
 const E=boxblur(boxblur(e,w,h,Math.max(1,Math.round(r*.6))),w,h,Math.max(1,Math.round(r*.6))),B=boxblur(E,w,h,Math.round(r*2.6)),out=[],R=Math.round(r*1.3);
 for(let y=R;y<h-R;y+=1)for(let x=R;x<w-R;x+=1){const v=E[y*w+x];if(v<6)continue;let m=1;for(let j=-R;j<=R&&m;j+=1)for(let i=-R;i<=R;i+=1)if(E[(y+j)*w+x+i]>v){m=0;break}if(!m)continue;
  // 동그란 정도: 반지름 2배 둘레의 세기가 고르게 낮아야 함
  let s=0,mx=0;for(let k=0;k<12;k++){const X=Math.round(x+Math.cos(k*Math.PI/6)*r*2),Y=Math.round(y+Math.sin(k*Math.PI/6)*r*2);if(X<0||Y<0||X>=w||Y>=h)continue;const q=E[Y*w+X];s+=q;if(q>mx)mx=q}
  out.push({x,y,v,iso:v/(s/12+3),mx:mx/v})}
 return out}
// 여러 크기, 여러 개수로 점을 골라 보고 같은 답이 가장 많이 나온 말을 고름
function findDots(g,w,h){const V={},seen=new Set;for(const r of[5,7,9,12,16]){const o=blobs(g,w,h,r).filter(o=>o.iso>2.6&&o.mx<.75).sort((a,b)=>b.v-a.v).slice(0,26);
  for(let N=4;N<=o.length;N++){const S=o.slice(0,N);if(S.at(-1).v<S[0].v*.08)break;
   const nn=S.map((a,i)=>Math.min(...S.map((b,j)=>i==j?1e9:Math.hypot(a.x-b.x,a.y-b.y)))).sort((a,b)=>a-b),d=nn[nn.length>>1];if(d<r*1.8)continue;
   for(const T of[2.35,3.6]){const left=new Set(S),gs=[];while(left.size){const q=[left.values().next().value],c=[];left.delete(q[0]);while(q.length){const a=q.pop();c.push(a);for(const b of[...left])if(Math.hypot(a.x-b.x,a.y-b.y)<d*T){left.delete(b);q.push(b)}}gs.push(c)}
    for(const c of gs){if(c.length<4||c.length>40)continue;const key=c.map(a=>Math.round(a.x/4)+'_'+Math.round(a.y/4)).sort().join();if(seen.has(key))continue;seen.add(key);
     const z=gridRead(c.map(a=>[a.x,a.y]));if(!z)continue;const k=z.t.replace(/ /g,''),q=V[k]||={n:0,z,p:0,c};q.n++;const m=c.length;if(m>q.p||m==q.p&&z.sc>q.z.sc){q.p=m;q.z=z;q.c=c}}}}}
 return Object.entries(V).map(([t,q])=>({t,n:q.n,p:q.p,cells:q.z.cells,known:q.z.known,sc:q.z.sc,c:q.c,s:(q.z.known?4:0)+q.p*.6+Math.min(6,q.n)*.7+Math.min(0,q.z.sc)*.12})).sort((a,b)=>b.s-a.s)}


export async function findBraille(canvas, words) {
  KNOWN = words;
  const W = canvas.width, H = canvas.height;
  // 전체를 먼저 보고, 못 찾으면 조금씩 겹치게 나눠서 본다.
  // 점자는 한 줄로 길게 늘어서므로 세로로 긴 조각과 가로로 긴 조각으로 나눈다.
  const parts = [[0, 0, 1, 1]], tall = H >= W;
  const strips = (up) => { for (const x of [0.25, 0.5, 0]) for (const y of [0.1, 0.22, 0]) parts.push(up ? [x, y, 0.5, 0.78] : [y, x, 0.78, 0.5]); };
  strips(tall); strips(!tall);
  const q = document.createElement("canvas"), end = performance.now() + 6000;
  const hits = {};
  for (const [x, y, kw, kh] of parts) {
    if (performance.now() > end) break;
    const w = W * kw, h = H * kh, z = Math.min(1.6, 900 / Math.max(w, h));
    q.width = Math.round(w * z); q.height = Math.round(h * z);
    if (q.width < 40 || q.height < 40) return null;
    const c = q.getContext("2d", { willReadFrequently: true });
    c.drawImage(canvas, W * x, H * y, w, h, 0, 0, q.width, q.height);
    const d = c.getImageData(0, 0, q.width, q.height).data, g = new Float32Array(q.width * q.height);
    for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114;
    const r = findDots(g, q.width, q.height).find((r) => r.known);
    if (r && r.p >= 8 && r.s >= 10) return { cells: r.cells, text: r.t.replace(/ /g, "") };
    await new Promise((ok) => setTimeout(ok)); // 화면이 멈추지 않게 잠깐 쉰다
  }
  return null;
}
