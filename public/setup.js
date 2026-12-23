// 열면 바로 채우고 앱으로 넘어간다. setup.html?new 로 열면 시험하던 기록을 지우고 새로 채운다.
const WORDS=[...['사랑해','보고싶어','배고파','집','가고싶다','좋아해','서울여대','위','아래','엘리베이터','남자 화장실','여자 화장실'].map(t=>[t,'단어']),...['그래서','그리고','그러나','그럼에도 불구하고'].map(t=>[t,'부사'])];
const BASE=[['나','대명사'],['너','대명사'],['내','대명사'],['은','조사'],['는','조사'],['이','조사'],['가','조사'],['을','조사'],['를','조사'],['의','조사'],['에게','조사'],['도','조사'],['같은','형용사']].map(([t,k])=>({t,k,b:1}));
let d=null;try{d=JSON.parse(localStorage.getItem('jeomtok2')||'null')}catch(e){}
if(!d||!d.uid)document.getElementById('m').hidden=false;
else{const clean=location.search=='?new',t=new Date,D=clean?{uid:d.uid,wish:d.wish||0,qw:d.qw,snap:d.snap,pics:d.pics}:d,names=WORDS.map(w=>w[0]),had=n=>(D.col||[]).find(x=>x.t==n);
 D.v2=1;D.mode='free';D.tour=1;D.qz=t.getFullYear()+'-'+(t.getMonth()+1)+'-'+t.getDate();
 D.col=[...WORDS.map(([t,k])=>({...(had(t)||{}),t,k})),...(D.col||BASE).filter(x=>!names.includes(x.t))];D.at=Date.now();
 localStorage.setItem('jeomtok2',JSON.stringify(D));location.replace('/')}
