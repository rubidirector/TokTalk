// 이 주소를 열면 내 계정과 이 브라우저를 발표용 처음 상태로 되돌린다
let d=null;try{d=JSON.parse(localStorage.getItem('jeomtok2')||'null')}catch(e){}
try{localStorage.setItem('jeomtok2',JSON.stringify({dm:3,uid:d?.uid,tour:1,at:Date.now()}));localStorage.removeItem('jeomtok-bg');sessionStorage.removeItem('ttop')}catch(e){}
location.replace('/');
