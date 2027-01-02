{
const SB='https://tcennjncooxewxvpgkjk.supabase.co/rest/v1/rpc/',PK='sb_publishable_xgeVrQt2Ghm1iOrWHTluVg_Hp7-G7Nq'; // 공개해도 되는 연결 주소입니다. 고치려면 비밀번호가 필요합니다.
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
const dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const DOW='일월화수목금토',fmt=s=>{const d=dt(s);return `${d.getMonth()+1}월 ${d.getDate()}일(${DOW[d.getDay()]})`};
const cho=s=>[...s].map(c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[n/588|0]:c}).join('');
const ls={get:k=>{try{return localStorage.getItem(k)}catch{}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
/* 화면 설정: 관리자가 고른 테마 색, 바탕, 알림 위치. 색마다 [이름, 밝은 화면, 어두운 화면, 어두운 화면의 글자] */
const TH={navy:['남색','#0b4f6c','#8ccbe6','#0d2530'],green:['초록','#1d5b3f','#8fd3ae','#0c2a1b'],wine:['포도주','#7a2338','#f0a9b8','#3a0c18'],violet:['보라','#4b3a80','#c2b5f0','#1d1440'],brown:['갈색','#6b4520','#e5bd8f','#30190a'],slate:['먹색','#36434c','#bccad3','#172026']};
function skin(l){const t=TH[l?.theme]||TH.navy,R=document.documentElement;R.style.setProperty('--key',`light-dark(${t[1]},${t[2]})`);R.style.setProperty('--on',`light-dark(#fff,${t[3]})`);
  if(l?.mode==='light'||l?.mode==='dark')R.dataset.theme=l.mode;else delete R.dataset.theme;document.querySelector('meta[name=theme-color]').content=t[1];
  const n=$('nw');if(l?.bar==='under'){if(n.previousElementSibling!==$('top'))$('top').after(n)}else if(n.parentElement!==document.body)document.body.prepend(n);n.classList.toggle('in',l?.bar==='under')}
try{skin(JSON.parse(ls.get('muksang-l')))}catch{skin()}
const now=new Date();let today=MKS.today();

/* 암호: 링크의 # 뒤 32자가 열쇠. 서버로는 전송되지 않습니다. */
let KEY;
const hex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
const dec=async b=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},KEY,b.slice(12));
const enc=async b=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},KEY,b)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return o};
const unpack=async b=>JSON.parse(new TextDecoder().decode(await dec(b)));
const rpc=async(f,a={},ms=60000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(SB+f,{method:'POST',cache:'no-store',signal:c.signal,headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify(a)});if(!r.ok)throw{status:r.status};return r.status===204?null:await r.json()}finally{clearTimeout(t)}};
const un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer;
const bin=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw{status:r.status};return r.arrayBuffer()};
const urls=new Map(),picUrl=air=>{const p=DB.pages[air];if(!urls.has(p.f))urls.set(p.f,bin(`d/${p.f}.bin`).catch(async()=>{const t=await rpc('mk_file',{p_id:p.f});if(!t)throw Error('no file');return un64(t)}).then(dec).then(b=>URL.createObjectURL(new Blob([b],{type:p.type}))).catch(e=>{urls.delete(p.f);throw e}));return urls.get(p.f)};
const see=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){see.unobserve(e.target);picUrl(e.target.dataset.air).then(u=>e.target.src=u).catch(()=>e.target.alt='이미지를 불러오지 못했습니다. 새로 고쳐 주세요.')}},{rootMargin:'400px'});

let working=false,DB,names,weeks,admin=false,tok=null,readRows=[],list=[],at=0,st={tab:'p',name:null,week:null};
const calc=()=>{names=[...new Set(DB.rows.map(r=>r.name))].sort((a,b)=>a.localeCompare(b,'ko'));weeks=[...new Set(soon(DB.rows).map(r=>r.film))].sort()};
const save=()=>{ls.set('muksang-v2',JSON.stringify({name:st.name}));if(st.name&&DB)ls.set('muksang-m2',JSON.stringify(sig(st.name)))}; // 이 기기에만 남습니다. 링크에는 이름이 들어가지 않습니다
// 일정은 미디어팀 시트가 원본입니다. 서버에는 묵상지와 설정만 두고 씁니다
let raw=null,SH=null;const call=n=>MKS.call(n),who=n=>(n+' '+MKS.role(n)).trim(),base=()=>raw?.base?.rows||MKS.base;
const use=d=>{raw=d;skin(d.look);ls.set('muksang-l',JSON.stringify(d.look||null));const b=base();DB=!b.length?d:{...d,rows:SH?MKS.mix(SH,b):b.filter(r=>r.film),ver:SH?.ver||d.ver}};
const chg=()=>SH?MKS.diff(SH,base()):[];
const hits=()=>{const q=$('q').value.replace(/\s|목사님?|전도사님?/g,'');return names.filter(x=>x.includes(q)||cho(x).includes(q))};

/* 캘린더 */
const utc=(r,i)=>{const[y,m,d]=r.film.split('-').map(Number),[h,n]=r.time.split(' ~ ')[i].split(':').map(Number);return new Date(Date.UTC(y,m-1,d,h-9,n)).toISOString().replace(/[-:]|\.\d+/g,'')};
const ttl=r=>`매일의 묵상 촬영 (${r.text==='미정'?'본문 미정':r.text})`,memo=r=>`본문: ${r.text}\n송출일: ${fmt(r.air)}`;
const gcal=r=>'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:ttl(r),dates:utc(r,0)+'/'+utc(r,1),details:memo(r),ctz:'Asia/Seoul'});
const esc=x=>x.replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\n/g,'\\n');
const fold=l=>{let o='',b=0;for(const c of l){const k=new TextEncoder().encode(c).length;if(b+k>73){o+='\r\n ';b=1}o+=c;b+=k}return o};
const ics=rs=>{const t=new Date().toISOString().replace(/[-:]|\.\d+/g,'');return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//muksang//KO','CALSCALE:GREGORIAN','METHOD:PUBLISH',...rs.flatMap(r=>['BEGIN:VEVENT',`UID:${r.id}@muksang`,'DTSTAMP:'+t,'DTSTART:'+utc(r,0),'DTEND:'+utc(r,1),'SUMMARY:'+esc(ttl(r)),'DESCRIPTION:'+esc(memo(r)),'END:VEVENT']),'END:VCALENDAR',''].map(fold).join('\r\n')};
function put(rs,name){const a=el('a'),u=URL.createObjectURL(new Blob([ics(rs)],{type:'text/calendar'}));a.href=u;a.download=name+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);$('msg').textContent='캘린더 파일을 받았습니다. 파일을 열면 캘린더에 추가할 수 있습니다. 카카오톡 안에서 받아지지 않으면 사파리나 크롬으로 열어 주세요.'}

/* 원고 메일: 각자 본인 메일의 쓰기 창을 받는 곳, 제목, 내용을 채워 엽니다. 받는 주소도 암호화해 둡니다. */
const TO0='cdBeLLytVHDRuvmzVwR77QqFKDesgQz+emk2NuFq77PhzXZhP51hJhWpcVOY7zxdEbRn';let to0='',mf=null;const mto=()=>DB.mail?.to||to0;
const canFile=f=>{try{return!!navigator.canShare?.({files:[f||new File(['x'],'x.pdf',{type:'application/pdf'})]})}catch{return false}},phone=matchMedia('(pointer:coarse)').matches;
const mrow=()=>DB.rows.find(x=>x.id===$('mr').value);
const mailSub=()=>{const r=mrow();return`매일의 묵상 오늘의 양식편 - ${who(r.name)} (${fmt(r.air).replace(/\(.*/,'')} 송출)`};
const mailBody=()=>{const r=mrow();return`안녕하세요. ${who(r.name)}입니다.\n매일의 묵상 원고를 첨부하여 보내드립니다.\n\n본문: ${r.text}\n촬영일: ${fmt(r.film)} ${r.time}\n송출일: ${fmt(r.air)}\n\n감사합니다.`};
function links(){const q=encodeURIComponent,s=$('ms1').value.trim(),b=mailBody();$('mg').href=`https://mail.google.com/mail/?view=cm&fs=1&to=${q(mto())}&su=${q(s)}&body=${q(b)}`;$('ma2').href=`mailto:${mto()}?subject=${q(s)}&body=${q(b.replace(/\n/g,'\r\n'))}`}
function mail(){const rs=DB.rows.filter(r=>r.name===st.name&&r.film>=today).sort((a,b)=>a.film.localeCompare(b.film)),n=rs.find(r=>r.film>=today);
  $('mr').replaceChildren(...rs.map(r=>{const o=el('option',`${fmt(r.film)} 촬영, ${r.text}`);o.value=r.id;return o}));if(n)$('mr').value=n.id;
  $('mto').textContent=`받는 곳: ${mto()}`;$('ms1').value=mailSub();$('mfi').value='';mf=null;$('mm').textContent='';const p=phone&&canFile();$('mp').hidden=!p;$('mpc').hidden=p;links();$('md').showModal()}
$('mr').onchange=()=>{$('ms1').value=mailSub();links()};$('ms1').oninput=links;$('mo').onclick=mail;$('mc').onclick=()=>$('md').close();$('mfo').onsubmit=e=>e.preventDefault();
const copyTo=async()=>{try{await navigator.clipboard.writeText(mto());return true}catch{return false}};
$('mcp').onclick=async()=>$('mm').textContent=await copyTo()?'받는 주소를 복사했습니다.':`복사하지 못했습니다. 주소: ${mto()}`;
$('mg').onclick=$('ma2').onclick=()=>{$('mm').textContent='열린 메일 창에 원고 파일을 넣고 보내기를 눌러 주세요.'};
$('mfi').onchange=e=>{mf=e.target.files[0]||null;$('mm').textContent=mf&&!canFile(mf)?'이 파일은 휴대폰에서 바로 붙일 수 없습니다. 아래 메일 앱 열기로 보내 주세요.':''};
$('mb').onclick=async()=>{if(!mf)return $('mm').textContent='원고 파일을 먼저 골라 주세요.';if(!canFile(mf))return $('mm').textContent='이 파일은 바로 붙일 수 없습니다. 아래 메일 앱 열기로 보내 주세요.';
  const c=copyTo();try{await navigator.share({files:[mf],title:$('ms1').value.trim(),text:mailBody()});$('mm').textContent='메일 앱에서 보내기까지 누르셔야 전송됩니다.'}catch(x){if(x?.name!=='AbortError')$('mm').textContent='열지 못했습니다. 아래 메일 앱 열기로 보내 주세요.'}await c};

/* 원고 쓰기: 같은 주소의 렉시오에 일정을 넘겨 엽니다. 넘기는 내용은 # 뒤에 있어 서버로 가지 않습니다. */
// 이 기기의 렉시오에 실제로 쓴 글이 있는 원고만 '이어서'로 보여 줍니다
const drafts=()=>{const o=new Set();try{for(const k of JSON.parse(ls.get('sw.mkw')||'[]'))o.add(k);if(ls.get('sw.mk'))for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('sw.s.'))continue;const s=JSON.parse(localStorage.getItem(k));if(s?.mk&&((s.title||'').trim()!==(s.mk.title||'')||s.blocks?.some(b=>(b.text||'').trim())))o.add(s.mk.air+'|'+s.mk.name)}}catch{}return o};
const write=r=>{const o={name:r.name,title:DB.pages[r.air]?.title||MKS.page(r.air),role:MKS.role(r.name),film:r.film,time:r.time,text:r.text==='미정'?'':r.text,air:r.air,to:mto(),k:ls.get('muksang-k')||''},b=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
  const on=drafts().has(r.air+'|'+r.name);
  const a=el('a',on?'이어서 작성하기':'매일의 묵상 작성하기','wr');a.href='/lexio/app/#mk='+b;a.target='_blank';a.setAttribute('aria-label',`${fmt(r.air)} 송출 ${a.textContent}`);return a};
addEventListener('pageshow',e=>{if(e.persisted&&DB)show()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&DB&&st.tab==='p'&&st.name&&!document.querySelector('dialog[open]'))show()});

/* 화면 */
const ico=f=>{const i=el('img');i.src=f+'.png';i.alt='';i.width=i.height=16;return i};
const row=(c,t='td',k)=>{const r=el('tr',null,k);c.forEach((x,i)=>{const d=el(t);if(x instanceof Node)d.append(x);else{d.textContent=x;if(/\d+월|:\d\d ~|^[가-힣]{2,4}$/.test(x))d.className='n'}r.append(d)});return r};
const look=r=>{if(!DB.pages[r.air])return el('span',r.text);const b=el('button',r.text);b.type='button';b.setAttribute('aria-label',`${r.text} 묵상지 보기`);b.onclick=()=>open(list.indexOf(r));return b};
const soon=L=>{const f=L.filter(r=>r.film>=today);return f.length?f:[...L]};
function whole(){
  const all=soon(DB.rows).sort((a,b)=>(a.film+a.time).localeCompare(b.film+b.time));list=all.filter(r=>DB.pages[r.air]);
  $('ttl').textContent='전체 일정';$('sum').textContent=`${new Set(all.map(r=>r.name)).size}명, 남은 촬영 ${all.length}건.`+(st.name?` 진한 줄은 ${call(st.name)} 일정입니다.`:'');
  const o=[];for(const w of weeks){const g=el('tr',null,'g'),h=el('th',fmt(w)+' 촬영');h.colSpan=4;g.append(h);o.push(g,...all.filter(r=>r.film===w).map(r=>row([r.time,r.name,look(r),fmt(r.air)],'td',r.name===st.name?'me':'')))}
  $('tbl').replaceChildren(row(['시간','이름','본문','송출일'],'th'),...o)}
function show(){
  calc();const A=st.tab==='a'&&admin;if(st.tab==='a'&&!admin)st.tab='p';
  if(!names.includes(st.name))st.name=null;if(!weeks.includes(st.week))st.week=weeks.find(w=>w>=today)||weeks.at(-1);
  $('h1').textContent=document.title=DB.title;$('ver').textContent=DB.ver;
  $('ta').hidden=!admin;$('ta').setAttribute('aria-pressed',A);$('tr').setAttribute('aria-pressed',st.tab==='r');$('rq').hidden=st.tab!=='r';$('adm').hidden=!A;for(const i of['pick','hd','cards','tbl'])$(i).hidden=A;$('tt').setAttribute('aria-pressed',st.tab==='t');$('lg').textContent=admin?'관리자 나가기':'관리자';$('msg').textContent='';
  if(A){$('tp').setAttribute('aria-pressed',false);$('tw').setAttribute('aria-pressed',false);$('q').hidden=true;$('none').hidden=true;return adm()}
  if(st.tab==='t'){$('tp').setAttribute('aria-pressed',false);$('tw').setAttribute('aria-pressed',false);for(const i of['q','none','pick','cards','all','mo','qb'])$(i).hidden=true;return whole()}
  if(st.tab==='r'){$('tp').setAttribute('aria-pressed',false);$('tw').setAttribute('aria-pressed',false);for(const i of['q','none','pick','hd','cards','tbl'])$(i).hidden=true;return draw()}
  const p=st.tab==='p',opts=p?hits():weeks;$('mo').hidden=$('qb').hidden=!(p&&st.name&&mto());
  $('tp').setAttribute('aria-pressed',p);$('tw').setAttribute('aria-pressed',!p);$('q').hidden=!p;$('pick').className=p?'':'w';
  $('pick').replaceChildren(...opts.map(o=>{const b=el('button',p?o:fmt(o));b.type='button';b.setAttribute('aria-pressed',o===(p?st.name:st.week));b.onclick=()=>{st[p?'name':'week']=o;save();show()};return b}));
  $('none').hidden=opts.length>0;
  if(p&&!st.name){$('ttl').textContent='이름을 골라 주세요';$('sum').textContent='이름을 누르거나 검색하면 일정과 묵상지가 나옵니다.';$('all').hidden=$('tbl').hidden=true;$('cards').replaceChildren();return}
  const rows=DB.rows.filter(r=>p?r.name===st.name&&r.film>=today:r.film===st.week).sort((a,b)=>(a.film+a.time).localeCompare(b.film+b.time));
  $('ttl').textContent=p?call(st.name):fmt(st.week)+' 촬영';
  const left=r=>r.film>today||r.film===today&&r.time.slice(-5)>MKS.hm(),nx=rows.find(left),un=p&&SH?SH.open.filter(r=>r.name===st.name).length:0,ch=new Set(chg().map(x=>x.r.air));
  $('sum').textContent=p?`남은 촬영 ${rows.filter(left).length}회`+(nx?`, 다음 촬영 ${fmt(nx.film)} ${nx.time}`:'')+(un?`. 촬영일 미정 ${un}회`:''):`${rows.length}명, ${rows[0].time.slice(0,5)}부터 ${rows.at(-1).time.slice(-5)}까지`;
  if(p&&!rows.length)$('mo').hidden=true;$('all').hidden=!p||!rows.length;$('all').onclick=()=>put(rows,`묵상촬영_${st.name}`);
  list=rows.filter(r=>DB.pages[r.air]);$('tbl').hidden=!p||!rows.length;if(p)$('tbl').replaceChildren(row(['촬영일','시간','본문','송출일'],'th'),...rows.map(r=>row([fmt(r.film),r.time,look(r),fmt(r.air)])));
  $('cards').replaceChildren(...rows.map(r=>{
    const a=el('article');const h=el('h3',p?fmt(r.film):call(r.name));if(ch.has(r.air))h.append(el('em','변경'));a.append(h);
    const d=el('dl');for(const[k,v]of[['시간',r.time],['본문',r.text],['송출',fmt(r.air)],...(r.note?[['비고',r.note]]:[])])d.append(el('dt',k),el('dd',v));a.append(d);
    const c=el('div',null,'cal'),g=el('a');g.append(ico('cal-google'),'구글 캘린더');g.href=gcal(r);g.target='_blank';g.rel='noopener';g.setAttribute('aria-label',`${fmt(r.film)} 촬영을 구글 캘린더에 추가`);
    const k=el('button');k.append(ico('cal-apple'),'애플 캘린더');k.type='button';k.setAttribute('aria-label',`${fmt(r.film)} 촬영을 애플 캘린더 파일로 저장`);k.onclick=()=>put([r],`묵상촬영_${r.film}`);c.append(g,k);
    if(p)a.append(c,write(r));if(!p)a.append(c);
    if(DB.pages[r.air]){const b=el('button',null,'pg'),i=el('img');b.type='button';i.dataset.air=r.air;i.alt=`${fmt(r.air)} 묵상지, ${r.text}`;see.observe(i);b.append(i);b.onclick=()=>open(list.indexOf(r));a.append(b)}
    else a.append(el('div','묵상지 준비 중','pg no'));
    return a}));
}
function open(i){at=i;const r=list[i];$('im').removeAttribute('src');picUrl(r.air).then(u=>{if(list[at]===r)$('im').src=u}).catch(()=>{});$('im').alt=r.text+' 묵상지';$('cap').textContent=`${call(r.name)}, ${r.text}`;$('pv').disabled=i<1;$('nx').disabled=i>list.length-2;big(false);$('v').scrollTop=0;if(!$('dlg').open)$('dlg').showModal()}
const big=b=>{$('v').classList.toggle('big',b);$('zm').textContent=b?'맞춤':'확대'};
const go=d=>{if(list[at+d])open(at+d)};
for(const[i,t]of[['tp','p'],['tw','w'],['tt','t'],['ta','a']])$(i).onclick=()=>{st.tab=t;save();show()};
$('q').oninput=()=>{const h=hits();if($('q').value&&h.length===1){st.name=h[0];save()}show()};
$('q').onkeydown=e=>{const h=hits();if(e.key==='Enter'&&!e.isComposing&&h[0]){st.name=h[0];save();show()}};
$('zm').onclick=()=>big(!$('v').classList.contains('big'));$('cl').onclick=()=>$('dlg').close();$('pv').onclick=()=>go(-1);$('nx').onclick=()=>go(1);
$('dlg').onkeydown=e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)};

/* 저장: 최신 자료를 받아 고친 뒤 올립니다. 그사이 다른 곳에서 고쳤으면 다시 받아 한 번 더 합니다. */
const b64=u=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(new Blob([u]))});
const saved=()=>bin('d/data.bin?v='+Math.floor(Date.now()/60000),{cache:'no-store'}).then(unpack);
async function latest(ms){const r=await rpc('mk_get',{},ms);return{rev:r.rev,d:r.body?await unpack(un64(r.body)):await saved()}}
const must=r=>{if(!r.ok)throw{status:r.auth?401:r.big?413:500};return r};
async function commit(fn){
  for(let n=0;;n++){
    const{rev,d}=await latest(),old=new Set(Object.values(d.pages).map(p=>p.f));fn(d);const keep=new Set(Object.values(d.pages).map(p=>p.f));
    const r=await rpc('mk_save',{p_t:tok,p_rev:rev,p_body:await b64(await enc(new TextEncoder().encode(JSON.stringify(d)))),p_drop:[...old].filter(f=>!keep.has(f))});
    if(r.conflict&&n<3)continue;must(r);use(d);return}
}
const newF=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
async function upPic(b){const buf=await b.arrayBuffer(),f=newF();must(await rpc('mk_put',{p_t:tok,p_id:f,p_body:await b64(await enc(buf))}));urls.set(f,Promise.resolve(URL.createObjectURL(b)));return{f,type:b.type}}

/* 관리자 */
const say=(i,t)=>$(i).textContent=t,why=e=>({401:'로그인이 풀렸습니다. 관리자 나가기를 누르고 비밀번호로 다시 들어가 주세요.',413:'파일이 너무 큽니다. 더 작은 이미지로 해 주세요.'})[e?.status]||'서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.';
const LIVE='저장했습니다. 다른 분들은 새로 고치면 바로 보입니다.';
const busy=async(b,s,f)=>{if(working)return say(s,'앞의 작업이 끝난 뒤 다시 눌러 주세요.');working=b.disabled=true;try{await f()}catch(e){console.error(e);say(s,why(e))}working=b.disabled=false};
addEventListener('beforeunload',e=>{if(working)e.preventDefault()});
async function enter(t){tok=t;if(!await rpc('mk_check',{p_t:t})){tok=null;ls.set('muksang-s',null);throw{status:401}}use((await latest()).d);admin=true}
let setup=null;
const ask=t=>{$('th').textContent=setup?'관리자 비밀번호 정하기':'관리자 비밀번호';$('tn').hidden=!setup;$('t2w').hidden=!setup;$('t2').required=!!setup;$('tv').autocomplete=$('t2').autocomplete=setup?'new-password':'current-password';$('to').textContent=setup?'정하고 들어가기':'들어가기';say('ts',t);$('tv').value=$('t2').value='';if(!$('tk').open)$('tk').showModal();$('tv').focus()};
$('lg').onclick=async()=>{
  if(admin){admin=false;delete $('fl').dataset.t;if(!mt)media=false;reqs();delete $('lk').dataset.t;skin(raw.look);run();return show()}
  const t=ls.get('muksang-s');if(!t)return ask('');
  $('lg').disabled=true;$('lg').textContent='여는 중';
  try{await enter(t);st.tab='a';show();scrollTo(0,0)}
  catch(e){console.error(e);$('lg').textContent='관리자';if(e?.status===401)ask('다시 비밀번호를 넣어 주세요.');else{$('msg').textContent='관리 화면을 열지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.';scrollTo(0,0)}}
  $('lg').disabled=false};
$('tf').onsubmit=e=>{e.preventDefault();busy($('to'),'ts',async()=>{
  const p=$('tv').value;if(setup){if(p.length<6)return say('ts','6자 이상으로 정해 주세요.');if(p!==$('t2').value)return say('ts','두 칸의 비밀번호가 다릅니다.')}
  say('ts','확인 중입니다.');const r=setup?await rpc('mk_setup',{p_code:setup,p_new:p}):await rpc('mk_login',{p_pw:p});
  if(!r.ok){const was=setup;setup=null;if(was)return ask('이미 사용한 링크입니다. 정해 두신 비밀번호로 들어가 주세요.');return say('ts',r.locked?'여러 번 틀려 잠시 잠겼습니다. 10분 뒤 다시 해 주세요.':r.none?'아직 비밀번호가 정해지지 않았습니다.':'비밀번호가 맞지 않습니다.')}
  setup=null;ls.set('muksang-s',r.t);await enter(r.t);$('tv').value=$('t2').value='';$('tk').close();st.tab='a';show();scrollTo(0,0)})};
$('ps').onclick=()=>busy($('ps'),'s5',async()=>{const p=$('p1').value;if(p.length<6)return say('s5','6자 이상으로 정해 주세요.');if(p!==$('p2').value)return say('s5','두 칸의 비밀번호가 다릅니다.');const r=must(await rpc('mk_change',{p_t:tok,p_new:p}));tok=r.t;ls.set('muksang-s',tok);$('p1').value=$('p2').value='';say('s5','바꿨습니다. 다른 기기에서는 새 비밀번호로 다시 들어가셔야 합니다.')});
$('po').onclick=()=>busy($('po'),'s5',async()=>{await rpc('mk_out',{p_t:tok});ls.set('muksang-s',null);admin=false;tok=null;show();scrollTo(0,0)});
$('tc').onclick=()=>$('tk').close();
const fill=(e,v)=>{if(document.activeElement!==e&&!e.dataset.t)e.value=v};
const opt=x=>{const o=el('option');o.value=x;return o};
function adm(){
  if(!$('fl').dataset.t){$('ft').value=tels();fdraw(forms())}
  if(!$('lk').dataset.t){for(const[g,v]of[['bar',raw.look?.bar||'top'],['theme',raw.look?.theme||'navy'],['mode',raw.look?.mode||'auto']])$('lk').querySelector(`[name=${g}][value=${v}]`).checked=true}
  $('bs').textContent=`지금 흐르는 변경 알림은 ${chg().length}건입니다.`+(raw.base?` 기준: ${raw.base.at}`:'');
  fill($('ma'),mto());fill($('mt'),DB.title);fill($('mv'),DB.ver);
  const f=$('nf').value;$('nf').replaceChildren(...names.map(x=>el('option',x)));if(names.includes(f))$('nf').value=f;
  const has=new Set(DB.rows.map(r=>r.air)),gap=Object.keys(DB.pages).filter(a=>!has.has(a)).sort();
  $('gp').textContent=gap.length?`묵상지는 있는데 담당 목사님이 없는 날이 ${gap.length}일 있습니다.`:'묵상지가 있는 날은 모두 담당 목사님이 정해져 있습니다.';
  $('gl').hidden=!gap.length;$('gl').replaceChildren(...gap.map(a=>{const d=el('div'),b=el('button','배정');b.type='button';b.onclick=()=>edit({air:a,text:DB.pages[a].text});d.append(el('span',fmt(a)),el('span',DB.pages[a].text),b);return d}));
}
for(const i of['mt','mv','ma'])$(i).oninput=e=>e.target.dataset.t=1;
$('ms').onclick=()=>busy($('ms'),'s1',async()=>{const t=$('mt').value.trim(),v=$('mv').value.trim();if(!t)return say('s1','제목을 적어 주세요.');say('s1','저장 중입니다.');await commit(d=>{d.title=t;d.ver=v},'앱 이름 변경');delete $('mt').dataset.t;delete $('mv').dataset.t;show();say('s1',LIVE)});
$('mx').onclick=()=>busy($('mx'),'s6',async()=>{const t=$('ma').value.trim();if(!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(t))return say('s6','받는 메일 주소를 확인해 주세요.');say('s6','저장 중입니다.');await commit(d=>{d.mail={to:t}});delete $('ma').dataset.t;show();say('s6','저장했습니다.')});
$('ns').onclick=()=>busy($('ns'),'s2',async()=>{const f=$('nf').value,t=$('nt').value.trim();if(!t||t===f)return say('s2','새 이름을 적어 주세요.');if(names.includes(t))return say('s2','이미 있는 이름입니다. 일정을 옮기려면 일정에서 한 건씩 수정해 주세요.');say('s2','저장 중입니다.');let k=0;await commit(d=>{k=0;for(const r of d.rows)if(r.name===f){r.name=t;k++}},'이름 변경');if(st.name===f){st.name=t;save()}$('nt').value='';show();say('s2',`일정 ${k}건의 이름을 바꿨습니다. 다른 분들은 새로 고치면 바로 보입니다.`)});

/* 일정표 붙여넣기 */
const pickYear=(m,d,w)=>{const y=now.getFullYear();for(const Y of[y,y+1,y+2,y-1])if(DOW[new Date(Y,m-1,d).getDay()]===w)return Y};
function parse(t){
  const ok=[],bad=[];
  for(const L of t.split(/\r?\n/)){
    let c=(L.includes('\t')?L.split('\t'):L.split('|')).map(x=>x.trim());if(!L.includes('\t')&&L.trim().startsWith('|'))c=c.slice(1,-1);
    if(!/\d{1,2}:\d\d\s*[~\-–]/.test(L))continue;
    const ti=c.findIndex(x=>/^\d{1,2}:\d\d\s*[~\-–]\s*\d{1,2}:\d\d$/.test(x)),fi=c.findIndex(x=>/\d+월\s*\d+일\s*\([일월화수목금토]\)/.test(x)),ai=c.findIndex((x,i)=>i>fi&&/^\d+월\s*\d+일/.test(x));
    const rest=c.filter((x,i)=>![ti,fi,ai].includes(i)),ni=rest.findIndex(x=>/^[가-힣]{2,5}(\s*목사님?)?$/.test(x)&&x!=='미정');
    if(ti<0||fi<0||ai<0||ni<0){bad.push(L.trim());continue}
    const fm=c[fi].match(/(\d+)월\s*(\d+)일\s*\((.)\)/),am=c[ai].match(/(\d+)월\s*(\d+)일/),Y=pickYear(+fm[1],+fm[2],fm[3]);if(!Y){bad.push(L.trim());continue}
    const film=iso(new Date(Y,fm[1]-1,fm[2]));let air=iso(new Date(Y,am[1]-1,am[2]));if(air<film)air=iso(new Date(Y+1,am[1]-1,am[2]));
    ok.push({name:rest[ni].replace(/\s*목사님?$/,''),film,time:c[ti].split(/[~\-–]/).map(x=>x.trim().padStart(5,'0')).join(' ~ '),text:rest.filter((x,i)=>i!==ni).find(x=>/\d+:\d+/.test(x))||'미정',air})}
  return{ok,bad}}
function review(ok,bad){
  readRows=ok.map(r=>{const o=DB.rows.find(q=>q.air===r.air);return{...r,warn:r.warn||[],kind:!o?'추가':['name','film','time','text'].every(k=>o[k]===r[k])?'같음':'변경',old:o}});
  const c=k=>readRows.filter(r=>r.kind===k).length,w=readRows.filter(r=>r.warn.length&&r.kind!=='같음').length;
  $('rs').textContent=`추가 ${c('추가')}건, 변경 ${c('변경')}건, 같음 ${c('같음')}건.`+(w?` 확인이 필요한 일정이 ${w}건 있습니다. 원본과 비교해 맞으면 골라 주세요.`:'')+(bad.length?` 읽지 못한 줄 ${bad.length}건: ${bad.join(' / ')}`:'');
  const g=r=>r.kind==='같음'?2:r.warn.length?0:1,o=[...readRows.keys()].sort((a,b)=>g(readRows[a])-g(readRows[b])||a-b);
  $('rl').replaceChildren(...o.map(i=>{const r=readRows[i],l=el('label'),b=el('input');b.type='checkbox';b.checked=r.kind!=='같음'&&!r.warn.length;b.disabled=r.kind==='같음';b.dataset.i=i;const d=el('span',`${r.name}, ${fmt(r.film)} ${r.time}, ${r.text}, 송출 ${fmt(r.air)}`);
    if(r.kind==='변경')d.append(el('br'),`이전: ${r.old.name}, ${fmt(r.old.film)} ${r.old.time}, ${r.old.text}`);if(!names.includes(r.name))d.append(el('br'),'처음 나오는 이름입니다.');if(r.kind!=='같음')for(const x of r.warn)d.append(el('br'),el('strong',x));
    l.append(b,el('span',r.kind),d);
    if(r.warn.some(x=>x.startsWith('본문'))&&r.kind!=='같음'){const t=el('input');t.value=r.text;t.maxLength=80;t.setAttribute('aria-label',r.name+' 본문 고치기');t.oninput=()=>r.text=t.value.trim()||'미정';d.append(t)}
    return l}));
  $('rv').hidden=false;$('rv').scrollIntoView({block:'start'})}
const flat=t=>t.replace(/\s/g,'');
function fromImage(rows){
  const ok=[],bad=[];
  for(const[text,name,film,time,air,sure]of rows){
    const f=OCR.md(film),a=OCR.md(air),h=OCR.hm(time),w=(film.match(/[([{]\s*([월화수목금토일])/)||film.match(/\d\s*일\s*([월화수목금토일])/)||[])[1],Y=f&&(w?pickYear(f[0],f[1],w):null);
    if(!f||!a||!h||!Y){bad.push([name,film,time,text,air].join(' '));continue}
    const fd=iso(new Date(Y,f[0]-1,f[1]));let ad=iso(new Date(Y,a[0]-1,a[1]));if(ad<fd)ad=iso(new Date(Y+1,a[0]-1,a[1]));
    const r={name:flat(name).replace(/목사님?$/,''),film:fd,time:h.join(' ~ '),text:text||'미정',air:ad,warn:[]},m=x=>x.slice(0,2)*60+ +x.slice(3);
    if(!names.includes(r.name)){const n=names.map(x=>[OCR.jd(r.name,x),x]).sort((x,y)=>x[0]-y[0]);if(n[0]&&n[0][0]<=2&&n[1]?.[0]>n[0][0]){r.warn.push(`성함을 "${r.name}"으로 읽어 ${n[0][1]} 목사님으로 맞췄습니다.`);r.name=n[0][1]}else r.warn.push('성함을 확인해 주세요.')}
    const len=m(h[1])-m(h[0]);if(len<=0||len>60)r.warn.push('시간을 확인해 주세요.');
    const pt=DB.pages[ad]?.text;if(pt&&flat(pt)!==flat(r.text)){if(!sure||r.text==='미정')r.text=pt;else r.warn.push(`본문이 묵상지(${pt})와 다릅니다.`)}else if(!sure&&!pt)r.warn.push('본문을 확인해 주세요. 아래 칸에서 고칠 수 있습니다.');
    ok.push(r)}
  const c={},y={};for(const r of ok){c[r.air]=(c[r.air]||0)+1;y[r.film.slice(0,4)]=(y[r.film.slice(0,4)]||0)+1}const Y=Object.entries(y).sort((a,b)=>b[1]-a[1])[0]?.[0];
  for(const r of ok){if(c[r.air]>1)r.warn.push('같은 송출일이 두 번 나옵니다.');if(r.film.slice(0,4)!==Y)r.warn.push('촬영일을 확인해 주세요.')}
  return{ok,bad}}
$('sr').onclick=()=>busy($('sr'),'s3',async()=>{
  const fs=[...$('sf').files],t=$('si').value;let ok=[],bad=[];
  if(!fs.length&&!t.trim())return say('s3','이미지를 고르거나 일정표를 붙여넣어 주세요.');
  if(t.trim())({ok,bad}=parse(t));
  if(fs.length){
    say('s3','읽기 준비 중입니다. 처음에는 조금 걸립니다.');const base=new URL('ocr/',location.href.split('#')[0]).href;
    try{await load('ocr/tesseract.min.js','Tesseract');await load('ocr/ocr.js?v=1','OCR_READY')}catch{return say('s3','읽기 기능을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.')}
    const all=[],no=[];for(const[i,f]of fs.entries()){const u=URL.createObjectURL(f),im=new Image();im.src=u;let rows=null;try{await im.decode();rows=await OCR.read(im,base,(a,b)=>say('s3',`${fs.length}장 중 ${i+1}번째 이미지, ${b}줄 중 ${a}줄을 읽었습니다.`))}catch(e){console.error(e)}URL.revokeObjectURL(u);rows?.length?all.push(...rows):no.push(i+1)}
    const g=fromImage(all);ok.push(...g.ok);bad.push(...g.bad);
    if(no.length&&!ok.length)return say('s3','표를 찾지 못했습니다. 사진 말고 화면 캡처 원본으로, 표 다섯 칸이 모두 보이게 올려 주세요.');
    if(no.length)bad.push(no.join(', ')+'번째 이미지는 표를 찾지 못했습니다')}
  if(!ok.length)return say('s3','일정을 찾지 못했습니다. 다섯 칸이 모두 있는지 확인해 주세요.');
  review(ok,bad);say('s3',`${ok.length}건을 읽었습니다. 아래에서 확인해 주세요.`)});
$('rc').onclick=()=>{$('rv').hidden=true;readRows=[];say('s3','저장하지 않았습니다.')};
const idFor=(d,air)=>{const k=air.replace(/-/g,'');return d.rows.some(r=>r.id===k)?k+'-'+newF().slice(0,6):k};
const upsert=(d,r)=>{const o=d.rows.find(q=>q.id===r.id)||(r.id?null:d.rows.find(q=>q.air===r.air)),v={name:r.name,film:r.film,time:r.time,text:r.text,air:r.air};o?Object.assign(o,v):d.rows.push({id:r.id||idFor(d,r.air),...v})};
$('ra').onclick=()=>busy($('ra'),'rs',async()=>{const p=[...$('rl').querySelectorAll('input:checked')].map(b=>readRows[b.dataset.i]);if(!p.length)return say('rs','저장할 일정을 골라 주세요.');say('rs','저장 중입니다.');await commit(d=>p.forEach(r=>upsert(d,r)),'촬영 일정 추가');$('rv').hidden=true;$('si').value=$('sf').value='';show();say('s3',`${p.length}건을 저장했습니다. 다른 분들은 새로 고치면 바로 보입니다.`)});

/* 오늘의 양식 PDF */
const load=(src,g='pdfjsLib')=>new Promise((ok,no)=>{if(window[g])return ok();const s=el('script');s.src=src;s.onload=ok;s.onerror=no;document.head.append(s)});
const jpg=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('blob')),'image/jpeg',.82));
const dateOf=t=>{const m=t.match(/([월화수목금토주])\s*(?:요\s*)?일\s*[|┃│]?\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);if(!m)return;const Y=pickYear(+m[2],+m[3],m[1]==='주'?'일':m[1]);return Y&&iso(new Date(Y,m[2]-1,m[3]))};
$('pr').onclick=()=>busy($('pr'),'s4',async()=>{
  const f=$('pf').files[0];if(!f)return say('s4','PDF를 먼저 골라 주세요.');
  say('s4','PDF를 여는 중입니다.');await load('pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc='pdf.worker.min.js';
  const D=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,got={},files=[],miss=[];
  for(let i=1;i<=D.numPages;i++){
    say('s4',`${i}/${D.numPages}쪽을 올리는 중입니다. 화면을 닫지 말아 주세요.`);
    const p=await D.getPage(i),I=(await p.getTextContent()).items,T=I.map(x=>x.str).join(' ').replace(/\s+/g,' '),ttl=I.filter(x=>x.str.trim()&&Math.abs(x.transform[3])>13.5&&Math.abs(x.transform[3])<17).map(x=>x.str).join(' ').replace(/\s+/g,' ').trim().slice(0,80),air=dateOf(T);if(!air){miss.push(i);continue}
    const v0=p.getViewport({scale:1}),v=p.getViewport({scale:975/v0.width}),c=el('canvas');c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
    const trim=Math.abs(v0.width-334.5)<3&&Math.abs(v0.height-474)<3,o=el('canvas');o.width=c.width*(trim?.86:1);o.height=c.height*(trim?.9:1);const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);g.drawImage(c,trim?-c.width*.07:0,trim?-c.height*.05:0);
    const q=T.match(/([가-힣]+[1-3]?[가-힣]*\s\d+:[\d:,;\-–\s]*\d)\s*[월화수목금토주]\s*(?:요\s*)?일\s*[|┃│]?\s*\d{1,2}\s*월/),x=await upPic(await jpg(o));
    files.push(x);got[air]={f:x.f,type:x.type,title:ttl,text:q?q[1].trim():''};c.width=o.width=0;
  }
  let tx=0;if(files.length){say('s4','저장 중입니다.');await commit(d=>{tx=0;Object.assign(d.pages,got);for(const r of d.rows)if(r.text==='미정'&&got[r.air]?.text){r.text=got[r.air].text;tx++}},'묵상지 추가',files)}
  $('pf').value='';show();say('s4',`${files.length}일 치 묵상지를 넣었습니다.`+(tx?` 미정이던 본문 ${tx}건도 채웠습니다.`:'')+(miss.length?` 날짜를 찾지 못한 쪽: ${miss.join(', ')}.`:'')+(files.length?' 다른 분들은 새로 고치면 바로 보입니다.':''))});

/* 한 건 수정 */
let cur=null;
function edit(r){cur=r;const[a,b]=(r.time||' ~ ').split(' ~ ');$('et').textContent=r.id?'일정 수정':'새 일정';$('en').value=r.name||'';$('ed1').value=r.film||'';$('e1').value=a;$('e2').value=b;$('ex').value=r.text||'';$('ea').value=r.air||'';$('ei').value='';$('ex2').hidden=!r.id;$('ex2').textContent='삭제';say('es','');$('nl').replaceChildren(...names.map(opt));if(!$('ed').open)$('ed').showModal()}
$('ad').onclick=()=>edit({});$('ec').onclick=()=>$('ed').close();
$('ef').onsubmit=e=>{e.preventDefault();busy($('eo'),'es',async()=>{const v=i=>$(i).value.trim(),r={id:cur.id,name:v('en').replace(/\s*목사님?$/,''),film:v('ed1'),time:`${v('e1').slice(0,5)} ~ ${v('e2').slice(0,5)}`,text:v('ex')||'미정',air:v('ea')};
  if(v('e2')<=v('e1'))return say('es','끝나는 시간이 시작보다 늦어야 합니다.');const o=DB.rows.find(q=>q.air===r.air&&q.id!==r.id);if(o)return say('es',`${fmt(r.air)} 송출은 이미 ${o.name} 목사님으로 되어 있습니다.`);
  say('es','저장 중입니다.');const f=$('ei').files[0],x=f&&await upPic(f);await commit(d=>{upsert(d,r);if(x)d.pages[r.air]={f:x.f,type:x.type,text:r.text}},'일정 수정',x?[x]:[]);$('ed').close();show()})};
$('ex2').onclick=()=>{if($('ex2').textContent==='삭제'){$('ex2').textContent='정말 삭제';return say('es','한 번 더 누르면 이 일정이 삭제됩니다.')}busy($('ex2'),'es',async()=>{say('es','삭제 중입니다.');await commit(d=>d.rows=d.rows.filter(r=>r.id!==cur.id),'일정 삭제');$('ed').close();show()})};

/* 새벽기도 일정: 새벽기도 스케줄러의 자료를 읽어 보여 주기만 합니다. */
const DAWN='https://firestore.googleapis.com/v1/projects/hcc-dawn-scheduler/databases/(default)/documents/years/';
let dawn=[],dy=Math.max(2027,now.getFullYear());
const plain=v=>v?.mapValue?Object.fromEntries(Object.entries(v.mapValue.fields||{}).map(([k,x])=>[k,plain(x)])):v?.arrayValue?(v.arrayValue.values||[]).map(plain):v?.stringValue??'';
async function dawnLoad(y){const o=[];let p='';for(let n=0;n<5;n++){const r=await fetch(`${DAWN}${y}/weeks?pageSize=100${p&&'&pageToken='+encodeURIComponent(p)}`,{cache:'no-store'});if(!r.ok)throw Error(r.status);const j=await r.json();for(const d of j.documents||[]){const k=d.name.split('/').pop();if(/^\d{4}-\d\d-\d\d$/.test(k))o.push({k,...plain({mapValue:{fields:d.fields}})})}p=j.nextPageToken||'';if(!p)break}return o.sort((a,b)=>a.k.localeCompare(b.k))}
const plus=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
function dawnDraw(){
  const n=$('ds').value,B=$('db'),from=plus(today,-6),mk=w=>{const S=[['b','분당'],['d','대치']].filter(([c])=>w[c]&&(!n||w[c]===n));if(!S.length&&(n||!w.event))return;
    const s=el('section');s.append(el('h3',`${fmt(w.k)} ~ ${fmt(plus(w.k,4))}`));if(w.event)s.append(el('p',w.event));
    for(const[c,l]of S){const f=DB.rows.filter(r=>r.name===w[c]&&r.film>=w.k&&r.film<=plus(w.k,6));s.append(el('h4',`${l} ${call(w[c])}`));for(const r of f)s.append(el('p',`${fmt(r.film)} ${r.time} 묵상 촬영과 같은 주입니다.`,'same'));
      const T=el('table');for(let i=0;i<5;i++){const d=w.days?.[c+'-'+i]||{},g=k=>String(d[k]??'').trim();if(!g(0)&&!g(1)&&!g(2))continue;const R=el('tr'),q=el('td',g(0)||'본문 미정');for(const k of[1,2])if(g(k))q.append(el('br'),g(k));R.append(el('td',fmt(plus(w.k,i)),'n'),q);T.append(R)}
      T.rows.length?s.append(T):s.append(el('p','본문과 제목이 아직 없습니다.'))}
    return s};
  const next=dawn.filter(w=>w.k>=from).map(mk).filter(Boolean),past=dawn.filter(w=>w.k<from).map(mk).filter(Boolean);B.replaceChildren(...next,...(past.length?[el('h2','지난 일정'),...past]:[]));if(!B.children.length)B.append(el('p',n?`${dy}년에 등록된 ${n} 목사님 새벽기도 일정이 없습니다.`:`${dy}년 새벽기도 일정이 아직 없습니다.`))}
async function dawnShow(){
  $('dw').hidden=false;$('dt').hidden=true;document.body.classList.add('side');$('dx').focus();$('dyr').textContent=dy+'년';$('db').replaceChildren(el('p','불러오는 중입니다.'));const y=dy;
  try{const d=await dawnLoad(y);if(y!==dy)return;dawn=d;const L=[...new Set(d.flatMap(w=>[w.b,w.d]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')),keep=$('ds').dataset.on?$('ds').value:st.tab==='p'&&st.name||'';if(keep&&!L.includes(keep))L.push(keep);
    $('ds').replaceChildren(...['',...L].map(x=>{const o=el('option',x?call(x):'전체');o.value=x;return o}));$('ds').value=keep;dawnDraw()}
  catch(e){console.error(e);if(y===dy)$('db').replaceChildren(el('p','새벽기도 일정을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.'))}}
const dawnHide=()=>{$('dw').hidden=true;$('dt').hidden=false;delete $('ds').dataset.on;document.body.classList.remove('side');$('dt').focus()};
$('dt').onclick=dawnShow;$('dx').onclick=dawnHide;$('ds').onchange=()=>{$('ds').dataset.on=1;dawnDraw()};for(const[i,n]of[['dp',-1],['dn',1]])$(i).onclick=()=>{dy+=n;dawnShow()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dw').hidden&&!document.querySelector('dialog[open]'))dawnHide()});

/* 설치: 일반 열람은 별도 링크 등록 없이 시작합니다. */
const VER='1.8.3',UA=navigator.userAgent,IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),MACS=!IOS&&/Macintosh/.test(UA)&&/Safari/.test(UA)&&!/Chrome|Chromium|Edg|Firefox/.test(UA),KKO=/KAKAOTALK/i.test(UA),AND=/Android/.test(UA);
const APP=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!IOS&&!MACS){const l=el('link');l.rel='manifest';l.href='manifest.json';document.head.append(l)}
let ev=null;const inst=()=>{$('in').hidden=APP()||top!==self};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e});addEventListener('appinstalled',()=>{ev=null;if($('ig').open)$('ig').close();bar('앱을 설치했습니다. 이제 아이콘으로 바로 여세요.',[],[['확인',shut]],8000)});
const WAY={
  ios:['아이폰, 아이패드',['사파리에서 이 화면을 엽니다.','공유 버튼(네모에 위쪽 화살표)을 누릅니다.','홈 화면에 추가를 누르고, 추가를 누릅니다.']],
  and:['안드로이드폰',['크롬이나 삼성 인터넷에서 이 화면을 엽니다.','오른쪽 위나 아래의 메뉴를 누릅니다.','홈 화면에 추가 또는 앱 설치를 누릅니다.']],
  mac:['맥 사파리',['화면 맨 위 메뉴 막대에서 파일을 누릅니다.','Dock에 추가를 누르고, 추가를 누릅니다.']],
  pc:['컴퓨터 크롬, 엣지',['주소창 오른쪽 끝의 설치 아이콘을 누릅니다.','아이콘이 없으면 메뉴에서 앱 설치 또는 바로가기 만들기를 고릅니다.']]};
$('in').onclick=async()=>{
  if(ev){const e=ev;ev=null;e.prompt();await e.userChoice.catch(()=>{});return}
  const me=IOS?'ios':AND?'and':MACS?'mac':'pc',way=(k,t)=>{const o=el('ol');o.append(...WAY[k][1].map(x=>el('li',x)));return[el(t,WAY[k][0]),o]};
  $('ik').hidden=!KKO;$('ix').href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);
  $('iw').replaceChildren(...way(me,'h3'));$('io').replaceChildren(...Object.keys(WAY).filter(k=>k!==me).flatMap(k=>way(k,'h4')));$('ig').showModal()};
$('ic').onclick=()=>$('ig').close();

/* 알림 띠, 새 버전, 바뀐 일정 */
let bt=null,tick=null,rev=null,pend=null;
const shut=()=>{clearTimeout(bt);clearInterval(tick);$('up').hidden=true};
function bar(t,notes,btns,ms){shut();$('ut').textContent=t;$('un').replaceChildren(...notes.map(x=>el('li',x)));$('uc').textContent='';$('ub').replaceChildren(...btns.map(([x,f],i)=>{const b=el('button',x,i?'':'act');b.type='button';b.onclick=f;return b}));$('up').hidden=false;if(ms)bt=setTimeout(shut,ms)}
const newer=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false};
const resting=()=>!document.hidden&&!working&&!admin&&!document.querySelector('dialog[open]')&&!(document.activeElement?.matches('input,textarea')&&document.activeElement.value);
const news=()=>fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
async function apply(){shut();ls.set('muksang-u',JSON.stringify([pend,Date.now()]));await fetch(location.pathname,{cache:'reload'}).catch(()=>{});location.reload()}
async function check(hand){
  if(document.hidden||pend&&!hand)return;const n=await news();
  if(!n||!newer(n.version,VER)){if(hand)n?bar(`지금 쓰시는 ${VER}이 가장 새 버전입니다.`,n.version===VER?n.notes:[],[['확인',shut]]):bar('버전을 확인하지 못했습니다. 인터넷 연결을 확인해 주세요.',[],[['확인',shut]]);return}
  let was=[];try{was=JSON.parse(ls.get('muksang-u'))||[]}catch{}
  if(!hand&&was[0]===n.version&&Date.now()-was[1]<10*60000)return; // 방금 받았는데 아직 반영 전이면 되풀이하지 않습니다
  pend=n.version;let left=20;bar(`새 버전 ${n.version}이 나왔습니다`,n.notes,[['지금 업데이트',apply],['나중에',()=>{ls.set('muksang-u',JSON.stringify([n.version,Date.now()+50*60000]));pend=null;shut()}]]);
  const c=()=>$('uc').textContent=`${left}초 뒤 자동으로 업데이트합니다.`;c();tick=setInterval(()=>{if(!resting())return;left--;c();if(left<=0)apply()},1000)}
const sig=who=>({n:who,r:Object.fromEntries(DB.rows.filter(r=>r.name===who).map(r=>[r.air,`${fmt(r.film)} ${r.time}, ${r.text}`]))});
function mine(){ // 고른 목사님의 일정이 지난번에 본 것과 다르면 알려 줍니다
  let o=null;try{o=JSON.parse(ls.get('muksang-m2'))}catch{}if(!o?.n||pend)return;const n=sig(o.n);ls.set('muksang-m2',JSON.stringify(n));
  const d=[];for(const a in n.r)if(!o.r[a])d.push(`추가: ${n.r[a]} (${fmt(a)} 송출)`);else if(o.r[a]!==n.r[a])d.push(`변경: ${n.r[a]} (${fmt(a)} 송출)`);for(const a in o.r)if(!n.r[a])d.push(`빠짐: ${o.r[a]} (${fmt(a)} 송출)`);
  if(d.length)bar(`${call(o.n)} 일정이 바뀌었습니다`,d.slice(0,5).concat(d.length>5?[`그 밖에 ${d.length-5}건`]:[]),[['확인',shut]])}
async function fresh(){if(!resting())return;try{const x=await latest(8000);if(x.rev===rev||!resting())return;const first=rev===null;rev=x.rev;use(x.d);if(first)$('msg').textContent='';show()}catch(e){console.error(e)}}
async function sync(first){ // 시트를 읽어 달라진 것이 있으면 화면과 흐르는 알림을 바꿉니다
  if(!first&&!resting())return;
  try{const s=await MKS.read();if(!first&&!resting())return;const k=x=>JSON.stringify([x?.ver,x?.rows,x?.open]),ne=k(s)!==k(SH);SH=s;use(raw);if(ne&&!admin&&!document.querySelector('dialog[open]'))show();run();mine();
    $('sy').textContent=`미디어팀 시트와 ${MKS.hm()}에 맞춤.`}
  catch(e){console.error(e);$('sy').textContent='지금은 미디어팀 시트를 읽지 못해 마지막으로 받은 일정을 보여 드립니다.';run()}}

/* 오늘 날짜와 날씨 (교회가 있는 분당 야탑, Open-Meteo 무료 자료) */
const WX=c=>c===0?['맑음','sun']:c<3?['구름 조금','part']:c===3?['흐림','cloud']:c<50?['안개','fog']:c<70||c>=80&&c<83?['비','rain']:c<78||c===85||c===86?['눈','snow']:c>=95?['천둥번개','rain']:['흐림','cloud'];
const CL='<path d="M7 17.5a4 4 0 0 1-.4-8A5.5 5.5 0 0 1 17 8.6a4.5 4.5 0 0 1 .2 8.9z"/>',WI={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',part:'<path d="M9 5.2V3.4M4.6 7 3.4 5.8M13.4 7l1.2-1.2M5.6 11a3.6 3.6 0 0 1 6.6-2.4"/><path d="M9 19a3.3 3.3 0 0 1-.3-6.6 4.6 4.6 0 0 1 8.7-.7A3.7 3.7 0 0 1 17.6 19z"/>',cloud:CL,fog:'<path d="M4 9h16M6 13h12M4 17h16"/>',rain:'<g transform="translate(0 -3)">'+CL+'</g><path d="M8.5 17.5 7.5 20M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5"/>',snow:'<g transform="translate(0 -3)">'+CL+'</g><path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21h.01M14 21h.01" stroke-width="2.4"/>'};
const wget=async u=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error('날씨 '+r.status);return await r.json()}finally{clearTimeout(t)}};
const meteo=async()=>{const j=await wget('https://api.open-meteo.com/v1/forecast?latitude=37.41&longitude=127.13&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FSeoul&forecast_days=1');return{c:j.current.weather_code,t:Math.round(j.current.temperature_2m),lo:Math.round(j.daily.temperature_2m_min[0]),hi:Math.round(j.daily.temperature_2m_max[0])}};
// 하루 한도가 차서 막히면 노르웨이 기상청 자료를 씁니다 (최저, 최고는 없음)
const norway=async()=>{const n=(await wget('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=37.41&lon=127.13')).properties.timeseries.filter(x=>Date.parse(x.time)>Date.now()-36e5)[0].data,k=n.next_1_hours?.summary.symbol_code||'cloudy';return{c:/thunder/.test(k)?95:/snow|sleet/.test(k)?71:/rain/.test(k)?61:/fog/.test(k)?45:/^clearsky/.test(k)?0:/^(fair|partly)/.test(k)?2:3,t:Math.round(n.instant.details.air_temperature)}};
async function sky(){
  $('dy').textContent=fmt(today);let w=null;try{w=JSON.parse(ls.get('muksang-w'))}catch{}
  if(!w||w.d!==today||Date.now()-w.at>30*60000){try{w={d:today,at:Date.now(),...await meteo().catch(e=>{console.warn(e);return norway()})};ls.set('muksang-w',JSON.stringify(w))}catch(e){console.warn(e);if(w?.d!==today||Date.now()-w.at>3*36e5)w=null}}
  $('wx').hidden=!w;if(!w)return;const[n,i]=WX(w.c),z=x=>`${x||0}°`;
  $('wi').innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WI[i]}</svg>`;$('wt').textContent=`분당 ${n} ${z(w.t)}`;$('wr').textContent=w.lo==null?'':`최저 ${z(w.lo)} 최고 ${z(w.hi)}`}

/* 맨 위에 흐르는 변경 알림 */
let ran='';const pt=(k,v)=>k!=='촬영'?v:v?`${fmt(v[0])} ${v[1]}`:'미정';
const was=x=>x.c.length?x.c.map(([k,a])=>`${k} ${pt(k,a)}에서 변경`).join(', '):x.r.note;
function run(){
  const L=chg().sort((a,b)=>(b.r.name===st.name)-(a.r.name===st.name));$('nw').hidden=!L.length||top!==self||raw.look?.bar==='off';
  const T=L.map(x=>`${call(x.r.name)}, ${x.r.film?`${fmt(x.r.film)} ${x.r.time.slice(0,5)} 촬영`:'촬영일 미정'}, ${x.r.text} (${was(x)})`);if(T.join()===ran)return;ran=T.join();
  const one=()=>{const s=el('span');s.append(el('i',`바뀐 촬영 일정이 ${L.length}건 있습니다. 확인해 주세요.`),...T.map(t=>el('i',t)),el('i','촬영일을 바꾸고 싶으시면 미디어팀에 문의를 눌러 주세요.','ask'));return s},b=one();b.setAttribute('aria-hidden','true');
  $('nr').replaceChildren(one(),b);requestAnimationFrame(()=>$('nr').style.setProperty('--t',Math.max(12,$('nr').firstChild.offsetWidth/65)+'s'))}
$('nb').onclick=()=>{const L=chg().sort((a,b)=>(b.r.name===st.name)-(a.r.name===st.name));
  $('cg1').replaceChildren(...L.map(x=>{const l=el('li',null,x.r.name===st.name?'me':'');l.append(el('b',call(x.r.name)),el('span',x.r.film?`${fmt(x.r.film)} ${x.r.time}`:'촬영일 미정'),el('span',`${x.r.text}, ${fmt(x.r.air)} 송출`),el('small',was(x)));return l}));$('cg').showModal()};
$('cg2').onclick=()=>$('cg').close();$('cg3').onclick=()=>{$('cg').close();askM()};

/* 촬영일 변경 요청: 서버에 암호화해 올리면 미디어팀란에 뜹니다. 본문과 송출일은 그대로 두고 촬영일만 묻습니다 */
const ST={new:'요청',see:'확인 중',done:'변경 완료',no:'변경 어려움'},qrow=()=>DB.rows.find(r=>r.id===$('qr').value),slot=r=>`${fmt(r.film)} ${r.time}`,ago=t=>new Date(Date.parse(t)+324e5).toISOString().slice(5,16).replace(/0?(\d+)-0?(\d+)T/,'$1월 $2일 ');
const qopt=(v,t)=>{const o=el('option',t);o.value=v;return o},byDay=(a,b)=>(a.film+a.time).localeCompare(b.film+b.time);
const seal=async o=>b64(await enc(new TextEncoder().encode(JSON.stringify(o)))),unseal=async t=>{try{return t?await unpack(un64(t)):null}catch{return null}};
const own=()=>{try{return JSON.parse(ls.get('muksang-q'))||{}}catch{return{}}},ownSet=o=>ls.set('muksang-q',JSON.stringify(o));
let rqOn=false; // 서버에 요청 보관함(server-requests.sql)이 있으면 켜집니다. 없으면 메일로 요청합니다
let RQ=[],mt=ls.get('muksang-ms'),media=false,told=null;
function qfill(){const L=DB.rows.filter(r=>r.name===$('qn').value&&(r.film>today||r.film===today&&r.time.slice(-5)>MKS.hm())).sort(byDay);$('qr').replaceChildren(...L.map(r=>qopt(r.id,`${slot(r)} (${fmt(r.air)} 송출)`)));if(qv)qday()}
/* 문의 양식: 관리자가 고칠 수 있습니다. {이름} {촬영일} {희망일} {희망시간} {송출일} 자리에 고른 내용이 들어갑니다 */
const FORMS=[
  ['촬영 날짜 변경','안녕하세요. {이름}입니다.\n{촬영일} 매일의 묵상 촬영을 변경할 수 있을까요?\n희망 일정: {희망일}\n확인 부탁드립니다. 감사합니다.'],
  ['촬영 시간만 변경','안녕하세요. {이름}입니다.\n{촬영일} 매일의 묵상 촬영 시간을 변경할 수 있을까요?\n희망 시간: {희망시간}\n확인 부탁드립니다. 감사합니다.'],
  ['가능한 날짜 문의','안녕하세요. {이름}입니다.\n{촬영일} 매일의 묵상 촬영이 어렵게 되었습니다.\n변경할 수 있는 날짜를 알려 주시면 맞추겠습니다. 감사합니다.'],
  ['촬영에 늦을 때','안녕하세요. {이름}입니다.\n{촬영일} 촬영에 조금 늦을 것 같습니다.\n도착 예정 시간: {희망시간}\n죄송합니다. 확인 부탁드립니다.'],
  ['촬영 일정 확인','안녕하세요. {이름}입니다.\n{촬영일} 매일의 묵상 촬영 일정이 맞는지 확인 부탁드립니다. 감사합니다.']];
const forms=()=>raw?.ask?.forms?.length?raw.ask.forms:FORMS,tels=()=>raw?.ask?.tel||'',qform=()=>forms()[+$('qf').value]||forms()[0];
const fill2=(t,v)=>t.replace(/\{(이름|촬영일|희망일|희망시간|송출일)\}/g,(m,k)=>v[k]);
let qv=null;
const qvals=()=>{const r=qrow(),d=$('qe').value,t=$('qh').value;return{이름:who($('qn').value),촬영일:r?slot(r):'(촬영일)',희망일:d?fmt(d)+(t?' '+t:''):'(희망 날짜)',희망시간:t||'(희망 시간)',송출일:r?fmt(r.air):'(송출일)'}};
function qnew(){const f=qform()[1],D=f.includes('{희망일}'),T=D||f.includes('{희망시간}');$('qw1').hidden=!D;$('qw2').hidden=!T;$('qw').hidden=!T;$('qw').classList.toggle('one',!D);qv=qvals();$('qt').value=fill2(f,qv);qday()}
function qday(){const n=qvals();if(qv){let t=$('qt').value;for(const k in n)if(qv[k]!==n[k])t=t.split(qv[k]).join(n[k]);$('qt').value=t}qv=n; // 직접 고친 글은 그대로 두고 날짜만 바꿔 넣습니다
  const d=$('qw1').hidden?'':$('qe').value,r=qrow(),on=d?DB.rows.filter(x=>x.film===d&&x.id!==r?.id).sort(byDay):[];say('qm','');
  $('qi').textContent=!d?'':d<today?'지난 날짜입니다. 다시 골라 주세요.':on.length?`그날 이미 잡힌 촬영: ${on.map(x=>`${x.time} ${x.name}`).join(', ')}`:'그날은 아직 잡힌 촬영이 없습니다. 촬영할 수 있는 날인지는 미디어팀이 확인합니다.';qlink()}
function qlink(){const q=encodeURIComponent,b=$('qt').value.trim(),s=`매일의 묵상 ${qform()[0]} - ${who($('qn').value)}`;
  $('qo').href=`sms:${tels().replace(/[^\d+]/g,'')}${/iPhone|iPad|Macintosh/.test(UA)?'&':'?'}body=${q(b)}`;
  const g=!phone;$('qa').href=g?`https://mail.google.com/mail/?view=cm&fs=1&to=${q(mto())}&su=${q(s)}&body=${q(b)}`:`mailto:${mto()}?subject=${q(s)}&body=${q(b.replace(/\n/g,'\r\n'))}`;if(g)$('qa').target='_blank';
  $('qx').hidden=!rqOn||$('qw1').hidden}
const qbad=()=>{const b=$('qt').value;return!b.trim()?'보낼 내용을 적어 주세요.':b.includes('(희망 날짜)')?'원하는 날짜를 골라 주세요.':b.includes('(희망 시간)')?'시간을 골라 주세요.':b.includes('(촬영일)')?'고를 촬영 일정이 없습니다.':!$('qw1').hidden&&$('qe').value&&$('qe').value<today?'지난 날짜입니다. 다시 골라 주세요.':''};
const qgo=ok=>e=>{const b=qbad();say('qm',b||ok);if(b)e.preventDefault()};
function askM(){$('qn').replaceChildren(...names.map(n=>qopt(n,n)));if(st.name)$('qn').value=st.name;$('qf').replaceChildren(...forms().map((f,i)=>qopt(i,f[0])));$('qe').value=$('qh').value='';$('qe').min=today;$('qto').textContent=tels()?`받는 곳: 미디어팀 ${tels()}`:'받는 번호가 아직 정해지지 않았습니다. 문자 창에서 받는 사람을 골라 주세요.';qv=null;qfill();qnew();if(!$('qd').open)$('qd').showModal()}
$('qb').onclick=askM;$('qn').onchange=qfill;$('qf').onchange=qnew;$('qt').oninput=()=>{say('qm','');qlink()};$('qr').onchange=$('qe').onchange=$('qe').oninput=$('qh').onchange=$('qh').oninput=qday;
$('qo').onclick=qgo(phone?'열린 문자 창에서 보내기를 눌러 주세요.':'문자 창이 열리지 않으면 내용 복사를 눌러 휴대폰에서 보내 주세요.');$('qa').onclick=qgo('열린 메일 창에서 보내기를 눌러 주세요.');
$('qy').onclick=async()=>{const b=qbad();if(b)return say('qm',b);try{await navigator.clipboard.writeText($('qt').value.trim());say('qm','복사했습니다. 문자나 카카오톡에 붙여넣어 주세요.')}catch{$('qt').select();say('qm','복사하지 못했습니다. 글을 길게 눌러 복사해 주세요.')}};
$('qx').onclick=async()=>{const r=qrow(),d=$('qe').value,t=$('qh').value,b=qbad();if(b)return say('qm',b);$('qx').disabled=true;say('qm','올리는 중입니다.');
  try{const k=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join(''),x=await rpc('mk_req_add',{p_body:await seal({name:r.name,air:r.air,film:r.film,time:r.time,text:r.text,d,t}),p_note:await seal($('qt').value.trim()),p_key:k},15000);
    if(!x.ok)throw x;const o=own();o[x.id]={k,u:''};ownSet(o);await reqs();say('qm','미디어팀란에 올렸습니다. 답이 오면 이 앱에서 알려 드립니다.')}catch(e){console.error(e);say('qm','올리지 못했습니다. 문자로 보내 주세요.')}$('qx').disabled=false};
/* 관리자: 받는 번호와 양식 */
function fdraw(L){$('fl').replaceChildren(...L.map(([n,t])=>{const w=el('div',null,'fm'),a=el('input'),b=el('textarea'),x=el('button','이 양식 지우기');a.value=n;a.maxLength=30;a.setAttribute('aria-label','양식 이름');b.value=t;b.rows=5;b.maxLength=500;b.setAttribute('aria-label','양식 내용');x.type='button';x.onclick=()=>{w.remove();$('fl').dataset.t=1;say('fs','저장해야 적용됩니다.')};w.append(a,b,x);return w}))}
$('fb').oninput=()=>{$('fl').dataset.t=1};
$('fa').onclick=()=>{const L=[...$('fl').children].map(w=>[w.children[0].value,w.children[1].value]);fdraw([...L,['새 양식','안녕하세요. {이름}입니다.\n{촬영일} 촬영 관련하여 문의드립니다.\n']]);$('fl').dataset.t=1;$('fl').lastChild.children[0].select();say('fs','저장해야 적용됩니다.')};
$('fr').onclick=()=>{if(!confirm('양식을 처음 상태로 되돌릴까요? 저장을 눌러야 적용됩니다.'))return;fdraw(FORMS);$('fl').dataset.t=1;say('fs','저장해야 적용됩니다.')};
$('fv').onclick=()=>busy($('fv'),'fs',async()=>{const tel=$('ft').value.trim(),L=[...$('fl').children].map(w=>[w.children[0].value.trim(),w.children[1].value.trim()]).filter(x=>x[0]&&x[1]);
  if(tel&&!/^\+?[\d\s-]{8,20}$/.test(tel))return say('fs','전화번호를 확인해 주세요. 예: 010-0000-0000');if(!L.length)return say('fs','양식을 하나 이상 남겨 주세요.');
  say('fs','저장 중입니다.');await commit(d=>{d.ask={tel,forms:L}});delete $('fl').dataset.t;show();say('fs','저장했습니다.')});
async function reqs(){ // 요청 목록을 받고, 새 요청(미디어팀)이나 답(목사님)이 있으면 알립니다
  let j;try{j=await rpc('mk_reqs',{p_t:mt||(admin?tok:'')||''},9000)}catch(e){console.warn(e);return false}
  rqOn=true;$('tr').hidden=$('mbx').hidden=false;media=!!j.media;if(mt&&!media&&!admin){mt=null;ls.set('muksang-ms',null)}
  RQ=(await Promise.all(j.list.map(async q=>({...q,b:await unseal(q.body),n:await unseal(q.note),a:await unseal(q.reply)})))).filter(q=>q.b?.name&&q.b.film&&q.b.d);
  const nw=RQ.filter(q=>q.st==='new').length;$('tr').textContent='변경 요청'+(nw?` ${nw}`:'');
  const o=own(),back=RQ.filter(q=>o[q.id]&&q.st!=='new'&&o[q.id].u!==q.upd);for(const q of back)o[q.id].u=q.upd;if(back.length)ownSet(o);
  if(back.length&&!$('qd').open)bar('촬영일 변경 요청에 답이 왔습니다',back.map(q=>`${fmt(q.b.film)} 촬영: ${ST[q.st]}${q.a?`. ${q.a}`:''}`),[['요청 보기',()=>{shut();toR()}],['확인',shut]]);
  if(media){const ids=RQ.filter(q=>q.st==='new').map(q=>q.id),fresh=told?ids.filter(i=>!told.has(i)):[];if(fresh.length){const t=RQ.filter(q=>fresh.includes(q.id)).map(q=>`${call(q.b.name)}: ${slot(q.b)} → ${wish(q.b)}`);bar('새 촬영일 변경 요청이 왔습니다',t,[['요청 보기',()=>{shut();toR()}],['확인',shut]]);try{if(document.hidden&&Notification.permission==='granted')new Notification('촬영일 변경 요청',{body:t.join('\n'),icon:'icon-192.png'})}catch{}}told=new Set(ids)}
  if(st.tab==='r'&&!$('rq').contains(document.activeElement?.closest?.('textarea,select')))draw();return true}
const wish=b=>fmt(b.d)+(b.t?' '+b.t:''),toR=()=>{st.tab='r';show();scrollTo(0,0)};
function draw(){
  $('rm').hidden=media;$('ro').hidden=!media||admin&&!mt;$('rs2').hidden=!media;$('rn').hidden=!media||!('Notification'in window)||Notification.permission!=='default';if(MKS.sheet)$('rs2').href=MKS.sheet();
  $('rp').textContent=media?'요청을 확인하고 시트에서 촬영일을 고친 뒤, 상태와 답글을 남겨 주세요. 답글은 요청한 분의 앱에 알림으로 뜹니다.':'촬영일 변경 요청과 미디어팀의 답을 봅니다. 사유는 미디어팀만 볼 수 있습니다.';
  const o=own();$('re').hidden=RQ.length>0;
  $('rl2').replaceChildren(...RQ.map(q=>{const b=q.b,l=el('li'),h=el('div',null,'rh');h.append(el('b',call(b.name)),el('em',ST[q.st],'s-'+q.st),el('small',ago(q.made)));l.append(h);
    const d=el('dl');for(const[k,v]of[['지금',slot(b)],['희망',wish(b)],['송출',`${fmt(b.air)}, ${b.text}`],...(q.n?[['사유',q.n]]:[]),...(q.a&&!media?[['답글',q.a]]:[])])d.append(el('dt',k),el('dd',v));l.append(d);
    const now=DB.rows.find(r=>r.air===b.air&&r.name===b.name);if(now&&(now.film!==b.film||now.time!==b.time))l.append(el('p',`시트에 반영됨: ${slot(now)}`,'ok'));else if(q.st==='done')l.append(el('p',media?'시트의 촬영일이 아직 그대로입니다. 시트도 고쳐 주세요.':'곧 일정에 반영됩니다.','say2'));
    if(media){const s=el('select'),t=el('textarea'),sv=el('button','답 저장','act'),m=el('p',null,'say2');s.setAttribute('aria-label','상태');s.append(...Object.entries(ST).map(([v,x])=>qopt(v,x)));s.value=q.st;t.rows=2;t.maxLength=500;t.placeholder='답글 (선택)';t.value=q.a||'';sv.type='button';
      sv.onclick=async()=>{sv.disabled=true;m.textContent='저장 중입니다.';try{const x=await rpc('mk_req_set',{p_t:mt||tok,p_id:q.id,p_st:s.value,p_reply:t.value.trim()?await seal(t.value.trim()):''});if(!x.ok)throw x;sv.blur();await reqs();draw()}catch(e){console.error(e);sv.disabled=false;m.textContent='저장하지 못했습니다. 다시 눌러 주세요.'}};
      const w=el('div',null,'two');w.append(s,sv);l.append(t,w,m)}
    else if(o[q.id]&&q.st==='new'){const c=el('button','요청 취소');c.type='button';c.onclick=async()=>{if(!confirm('이 요청을 취소할까요?'))return;c.disabled=true;try{await rpc('mk_req_del',{p_id:q.id,p_key:o[q.id].k});const z=own();delete z[q.id];ownSet(z);await reqs();draw()}catch(e){console.error(e);c.disabled=false}};l.append(c)}
    return l}))}
$('tr').onclick=()=>{toR();reqs()};$('rm').onclick=()=>{$('mw').value='';say('mz','');$('ml').showModal();$('mw').focus()};$('mx2').onclick=()=>$('ml').close();
$('mlf').onsubmit=async e=>{e.preventDefault();$('mgo').disabled=true;say('mz','확인 중입니다.');try{const x=await rpc('mk_media_login',{p_pw:$('mw').value},15000);if(x.ok){mt=x.t;ls.set('muksang-ms',mt);told=null;$('ml').close();await reqs();draw()}else say('mz',x.none?'미디어팀 비밀번호가 아직 없습니다. 관리자 화면에서 먼저 정해 주세요.':x.locked?'여러 번 틀려 10분 동안 잠겼습니다.':'비밀번호가 맞지 않습니다.')}catch(e){console.error(e);say('mz','연결하지 못했습니다. 다시 눌러 주세요.')}$('mw').value='';$('mgo').disabled=false};
$('ro').onclick=async()=>{const t=mt;mt=null;media=false;ls.set('muksang-ms',null);rpc('mk_media_out',{p_t:t}).catch(()=>{});await reqs();draw()};
$('rn').onclick=()=>Notification.requestPermission().then(draw);
$('mb2').onclick=()=>busy($('mb2'),'ms2',async()=>{const p=$('mp1').value;if(p.length<6)return say('ms2','6자 이상으로 정해 주세요.');must(await rpc('mk_media_set',{p_t:tok,p_new:p}));$('mp1').value='';say('ms2','정했습니다. 미디어팀에 이 비밀번호를 알려 주세요.')});
$('qc').onclick=()=>$('qd').close();
function watch(){
  $('vn').textContent=VER;$('vb').onclick=()=>check(true);$('cm').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText('contact@mokyangdesk.com')}catch{ok=false}bar(ok?'메일 주소를 복사했습니다.':'contact@mokyangdesk.com',[],[['확인',shut]],5000)};inst();
  const seen=ls.get('muksang-n');ls.set('muksang-n',VER);if(seen&&newer(VER,seen))news().then(n=>{if(n?.version===VER&&$('up').hidden)bar(`${VER}으로 업데이트했습니다`,n.notes,[['확인',shut]],15000)});
  run();sky();sync(true);check();let last=Date.now();const go=()=>{if(document.hidden||Date.now()-last<30000)return;last=Date.now();today=MKS.today();sky();check();reqs();fresh().then(()=>sync())};
  reqs();setInterval(()=>{if(media)reqs()},60000)
  setInterval(go,5*60000);document.addEventListener('visibilitychange',go);addEventListener('online',go)}

for(const[k,t]of Object.entries(TH)){const l=el('label'),i=el('input'),c=el('i');i.type='radio';i.name='theme';i.value=k;c.style.background=t[1];l.append(i,c,el('span',t[0]));$('lt').append(l)}
const picked=()=>Object.fromEntries(['bar','theme','mode'].map(g=>[g,$('lk').querySelector(`[name=${g}]:checked`).value]));
$('lk').onchange=()=>{$('lk').dataset.t=1;const l=picked();skin(l);$('nw').hidden=l.bar==='off'||!chg().length;say('ls','미리 보기입니다. 저장해야 모두에게 적용됩니다.')};
$('lv').onclick=()=>busy($('lv'),'ls',async()=>{const l=picked();say('ls','저장 중입니다.');await commit(d=>{d.look=l});delete $('lk').dataset.t;show();run();say('ls','저장했습니다. 다른 분들 화면에도 적용됩니다.')});
$('bb').onclick=()=>busy($('bb'),'bs',async()=>{if(!SH)return say('bs','시트를 읽은 뒤에 할 수 있습니다.');if(!confirm('지금 시트 일정을 새 기준으로 삼을까요? 흐르던 변경 알림 중 시트 비고에 적힌 것만 남습니다.'))return;const rows=[...MKS.mix(SH,base()),...SH.open].map(({id,name,film,time,text,air})=>({id,name,film,time,text,air}));await commit(d=>{d.base={at:fmt(today),rows}});show();run();say('bs','지금 일정을 새 기준으로 잡았습니다.')});

/* 시작 */
const stop=t=>{for(const e of document.querySelectorAll('.tabs,#q,#pick,#hd,footer,#in'))e.hidden=true;$('sm').textContent=t;$('sl').hidden=false};
$('sl').onsubmit=e=>{e.preventDefault();location.reload()};
const validReadKey=k=>/^[0-9a-f]{32}$/.test(k||'');
async function readPublicKey(){
  try{const r=await fetch('/muksang/public-read.json',{cache:'no-store'});if(r.ok){const j=await r.json();if(validReadKey(j.key))return j.key}}catch(e){console.warn('공개 열람 연결',e)}
  return '';
}
(async()=>{
  let old=false;const[h,sc]=location.hash.slice(1).split('.');const k=await readPublicKey()||(validReadKey(h)?h:ls.get('muksang-k'));
  if(!validReadKey(k))return stop('촬영표에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.');
  try{KEY=await crypto.subtle.importKey('raw',hex(k),'AES-GCM',false,['encrypt','decrypt']);
    try{const x=await latest(8000);DB=x.d;rev=x.rev}catch(e){if(e?.name==='OperationError')throw e;console.error(e);DB=await saved();old=true}
    to0=await dec(un64(TO0)).then(b=>new TextDecoder().decode(b)).catch(()=>'');
    ls.set('muksang-k',k);if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
  catch(e){console.error(e);if(e?.name==='OperationError'){ls.set('muksang-k',null);return stop('링크가 맞지 않습니다. 받으신 링크 전체를 다시 눌러 주세요.')}return stop('일정을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로 고쳐 주세요.')}
  const V=new URLSearchParams(location.search).get('v'); // 렉시오 안에서 묵상지 한 장만 볼 때
  if(V){const say=t=>document.body.replaceChildren(el('p',t));if(!DB.pages[V])return say('이 날의 묵상지가 아직 없습니다.');return picUrl(V).then(u=>{const i=el('img');i.src=u;i.alt='오늘의 양식 묵상지';i.style.cssText='display:block;width:100%';document.body.replaceChildren(i)}).catch(()=>say('묵상지를 불러오지 못했습니다.'))}
  try{await MKS.setup(dec);SH=MKS.cached()}catch(e){console.error(e)}use(DB);
  try{st.name=JSON.parse(ls.get('muksang-v2'))?.name||null}catch{}ls.set('muksang-m',null);
  show();$('dt').hidden=false;
  // The schedule can now open without a secret in the URL.
  const integrated=new URL('/shepherds-desk/dawn-scheduler/',location.origin);
  const copyIntegrated=el('button','교역자용 통합 링크 복사');copyIntegrated.type='button';
  copyIntegrated.onclick=async()=>{try{await navigator.clipboard.writeText(integrated.href);bar('통합 링크를 복사했습니다.',['교역자에게만 공유해 주세요. 새벽기도와 매일의 묵상을 주소 입력 없이 열 수 있습니다.'],[['확인',shut]])}catch{window.prompt('교역자에게만 공유할 통합 링크를 복사해 주세요.',integrated.href)}};
  $('cm').after(copyIntegrated);
  const dawnLink=document.querySelector('#dw footer a');
  if(dawnLink)dawnLink.href=integrated.href;
  ls.set('muksang-t',null);if(old)$('msg').textContent='서버가 잠시 응답하지 않아 최근에 보관한 일정을 보여 드립니다. 잠시 뒤 새로 고쳐 주세요.';if(sc)rpc('mk_setup',{p_code:sc,p_new:''}).then(r=>{if(r.short){setup=sc;ask('')}}).catch(()=>{});watch()})();
addEventListener('hashchange',()=>location.reload());
}
