// 한글 점자 변환 (한국 점자 규정의 한글 부분). 점 1~6을 비트로 나타냄. AI를 쓰지 않고 규칙으로만 계산
const B=s=>[...String(s)].reduce((a,c)=>a|1<<c-1,0),BL=s=>s?s.split(' ').map(B):[];
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',JONG=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const ci=['4','6 4','14','24','6 24','5','15','45','6 45','6','6 6','','46','6 46','56','124','125','145','245'].map(BL);
const vi=['126','1235','345','345 1235','234','1345','156','34','136','1236','1236 1235','13456','346','134','1234','1234 1235','134 1235','146','246','2456','135'].map(BL);
const J1={ㄱ:'1',ㄴ:'25',ㄷ:'35',ㄹ:'2',ㅁ:'26',ㅂ:'12',ㅅ:'3',ㅇ:'2356',ㅈ:'13',ㅊ:'23',ㅋ:'235',ㅌ:'236',ㅍ:'256',ㅎ:'356',ㅆ:'34'};
const J2={ㄲ:'ㄱㄱ',ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ'};
const AB={ㅓㄱ:'1456',ㅓㄴ:'23456',ㅓㄹ:'2345',ㅕㄴ:'16',ㅕㄹ:'1256',ㅕㅇ:'12456',ㅗㄱ:'1346',ㅗㄴ:'12356',ㅗㅇ:'123456',ㅜㄴ:'1245',ㅜㄹ:'12346',ㅡㄴ:'1356',ㅡㄹ:'2346',ㅣㄴ:'12345'};
const WORDS={그래서:'1 234',그러나:'1 14',그러면:'1 25',그러므로:'1 26',그런데:'1 1345',그리고:'1 136',그리하여:'1 156'};
const NUM=['245','1','12','14','145','15','124','1245','125','24'].map(B),PUN={'.':B(256),',':B(5),'?':B(236),'!':B(235),'-':B(36)};
const isH=c=>c>='가'&&c<='힣',jamo=c=>{const n=c.charCodeAt(0)-44032;return[CHO[n/588|0],JUNG[(n%588)/28|0],JONG[n%28]]};
// 음절 하나. ab=false면 약자를 쓰지 않음, open이면 다음 글자가 모음으로 시작
function syl(ch,open,ab=true){const[c,v,f]=jamo(ch),C=ci[CHO.indexOf(c)],V=vi[JUNG.indexOf(v)],fs=[...(J2[f]||f)],F=fs.map(x=>B(J1[x]));
 if(ab){
  if(v=='ㅓ'&&f=='ㅅ'&&(c=='ㄱ'||c=='ㄲ'))return[...(c=='ㄲ'?[B(6)]:[]),B(456),B(234)];
  if(v=='ㅏ'){const p=C.slice(0,-1);if(c=='ㄱ'||c=='ㄲ')return[...p,B(1246),...F];if(c=='ㅅ'||c=='ㅆ')return[...p,B(123),...F];
   if('ㄴㄷㄸㅁㅂㅃㅈㅉㅋㅌㅍㅎ'.includes(c)&&!(open&&!f)&&!(c=='ㅍ'&&f=='ㅆ'))return[...C,...F]}
  if(v=='ㅓ'&&f=='ㅇ'&&'ㅅㅆㅈㅉㅊ'.includes(c))return[...C,B(AB['ㅕㅇ'])];
  const a=fs.length&&!(v=='ㅕ'&&f=='ㅇ'&&'ㅅㅆㅈㅉㅊ'.includes(c))&&AB[v+fs[0]];if(a)return[...C,B(a),...F.slice(1)]}
 return[...C,...V,...F]}
// 글 전체를 [글자, 점형들] 묶음으로. 띄어쓰기는 0(빈칸)
function units(t,ab=true){const o=[],s=[...t.normalize('NFC')];let num=false;
 for(let i=0;i<s.length;i++){const c=s[i],p=s[i-1],n=s[i+1];
  if(/\s/.test(c)){if(o.length&&o.at(-1)[1][0]!==0)o.push([' ',[0]]);num=false;continue}
  if(/\d/.test(c)){o.push([c,num?[NUM[c]]:[B(3456),NUM[c]]]);num=true;continue}
  if(isH(c)){const wd=ab&&!(p&&isH(p))&&Object.keys(WORDS).sort((a,b)=>b.length-a.length).find(w=>s.slice(i,i+w.length).join('')==w);
   if(wd){o.push([wd,BL(WORDS[wd])]);i+=wd.length-1;num=false;continue}
   const[a,v]=jamo(c);let k=syl(c,!!n&&isH(n)&&jamo(n)[0]=='ㅇ',ab);
   if(num&&('ㄴㄷㅁㅋㅌㅍㅎ'.includes(a)||k[0]==B(1245)))o.push([' ',[0]]);
   if(p&&isH(p)&&a=='ㅇ'){const[,pv,pf]=jamo(p);if(!pf&&(v=='ㅖ'||v=='ㅐ'&&'ㅑㅘㅜㅝ'.includes(pv)))k=[B(36),...k]}
   o.push([c,k]);num=false;continue}
  if(PUN[c]){o.push([c,[PUN[c]]]);num=false}}
 while(o.length&&o.at(-1)[1][0]===0)o.pop();return o}
const enc=(t,ab=true)=>units(t,ab).flatMap(x=>x[1]),uni=a=>a.map(b=>String.fromCharCode(0x2800+b)).join('');
const same=(a,b)=>a.length==b.length&&a.every((x,i)=>x==b[i]);
// 점자 -> 한글. 후보를 만든 뒤 다시 점자로 바꿔 똑같은 것만 인정
let DEC;function table(){if(DEC)return DEC;DEC=new Map();const add=(k,v)=>{k=k.join();const a=DEC.get(k)||[];if(!a.includes(v))a.push(v);DEC.set(k,a)};
 for(let i=44032;i<55204;i++){const c=String.fromCharCode(i),n=jamo(c);if(n[2]&&'ㄳㄽㄿ'.includes(n[2])&&!'넋몫삯곬읊'.includes(c))continue;const k=syl(c);add(k,c);if(n[1]=='ㅏ'&&!n[2])add(syl(c,true),c);if(n[0]=='ㅇ'&&(n[1]=='ㅖ'||n[1]=='ㅐ'))add([B(36),...k],c)}
 for(const w in WORDS)add(BL(WORDS[w]),w);for(const p in PUN)add([PUN[p]],p);return DEC}
function decWord(w){const T=table();let steps=0;
 if(w[0]==B(3456)){let i=1,d='';while(i<w.length&&NUM.includes(w[i]))d+=NUM.indexOf(w[i++]);if(!d)return null;if(i==w.length)return d;const r=decWord(w.slice(i));return r&&d+r}
 const all=[];const go=(i,s)=>{if(all.length>40||++steps>6000)return;if(i==w.length){if(same(enc(s),w))all.push(s);return}
  for(let n=Math.min(6,w.length-i);n;n--)for(const c of T.get(w.slice(i,i+n).join())||[])go(i+n,s+c)};go(0,'');
 const sc=s=>[...s].reduce((a,c)=>a+1+(isH(c)&&!common().has(c)?3:0),0);return all.sort((x,y)=>sc(x)-sc(y))[0]||null}
let KS;function common(){if(KS)return KS;KS=new Set();try{const d=new TextDecoder('euc-kr');for(let h=0xB0;h<=0xC8;h++)for(let l=0xA1;l<=0xFE;l++)KS.add(d.decode(new Uint8Array([h,l])))}catch(e){}return KS}
function dec(a){const r=[];let w=[];for(const b of[...a,0]){if(b)w.push(b);else if(w.length){r.push(decWord(w)||'?');w=[]}}return r.join(' ')}
const turn=a=>[...a].reverse().map(b=>[1,2,3,4,5,6].reduce((r,d)=>b>>d-1&1?r|1<<6-d:r,0));
export { enc, dec, uni, turn };
