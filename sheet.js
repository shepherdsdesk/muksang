/* 미디어팀 구글 시트의 촬영 일정을 읽어 옵니다 (읽기만 합니다). 시트 주소와 기준 일정은 d/base.bin 에 암호화해 두었습니다.
   촬영표와 새벽기도 옆 창이 함께 씁니다. AI나 유료 서비스는 쓰지 않습니다. */
window.MKS=(()=>{
const HOME=new URL('.',document.currentScript.src).href,CK='muksang-sheet';
const kst=()=>new Date(Date.now()+324e5).toISOString(),td=()=>kst().slice(0,10),hm=()=>kst().slice(11,16); // 기기 시계의 시간대와 상관없이 한국 시간
const md=s=>{const m=/(\d{1,2})\s*(?:월|\/)\s*(\d{1,2})/.exec(s||'');return m&&+m[1]<13&&+m[2]<32?[m[1].padStart(2,'0'),m[2].padStart(2,'0')].join('-'):null};
const tm=s=>{const m=/(\d{1,2}):(\d\d)\s*[~\-–]\s*(\d{1,2}):(\d\d)/.exec(s||'');return m?`${m[1].padStart(2,'0')}:${m[2]} ~ ${m[3].padStart(2,'0')}:${m[4]}`:''};
const one=s=>String(s??'').replace(/\s+/g,' ').trim();
let cfg=null;
async function setup(dec){if(cfg)return cfg;const r=await fetch(HOME+'d/base.bin?v=3');if(!r.ok)throw Error('base '+r.status);return cfg=JSON.parse(new TextDecoder().decode(await dec(await r.arrayBuffer())))}
function parse(t){ // 칸 순서가 바뀌어도 제목 줄을 보고 찾습니다
  const j=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));if(j.status!=='ok'&&!j.table)throw Error('sheet '+j.status);
  const L=j.table.rows.map(r=>(r.c||[]).map(c=>one(c?(c.f??c.v):''))),lab=(j.table.cols||[]).map(c=>one(c.label));
  const top=[lab,...L.slice(0,6)].flat().join(' '),yr=/(\d\d)년도/.exec(top),ver=/(\d+\/\d+)\s*ver/.exec(top),Y=yr?2000+ +yr[1]:cfg.year;
  let at={text:1,name:2,film:3,time:4,air:5,note:6};const H=[lab,...L.slice(0,6)].find(r=>r.some(x=>/송출일$/.test(x))&&r.some(x=>/촬영일$/.test(x)));
  if(H){const f=re=>H.findIndex(x=>re.test(x));at={text:f(/본문$/),name:f(/목사님$|담당$|이름$/),film:f(/촬영일$/),time:f(/시간$/),air:f(/송출일$/),note:f(/비고$/)};if([at.text,at.name,at.film,at.time,at.air].some(i=>i<0))throw Error('sheet columns')}
  const ids=new Map(cfg.rows.map(r=>[r.air,r.id])),seen=new Set(),rows=[],open=[];
  for(const r of L){const a=md(r[at.air]),name=r[at.name];if(!a||!name)continue;const air=Y+'-'+a;if(seen.has(air))continue;seen.add(air);
    const f=md(r[at.film]),time=tm(r[at.time]),x={id:ids.get(air)||'s'+air,name,film:f?(f>a?Y-1:Y)+'-'+f:'',time,text:r[at.text]||'미정',air,note:at.note<0?'':r[at.note]||''};(x.film&&time?rows:open).push(x)}
  if(rows.length<20)throw Error('sheet rows '+rows.length);
  return{ver:ver?ver[1]+' ver':'',rows,open,at:Date.now()}}
const cached=()=>{try{const c=JSON.parse(localStorage.getItem(CK));return c?.rows?.length?c:null}catch{return null}};
async function read(){const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch(`https://docs.google.com/spreadsheets/d/${cfg.id}/gviz/tq?tqx=out:json&headers=0&gid=${cfg.gid}&_=${Date.now()}`,{signal:c.signal,credentials:'omit',cache:'no-store'});if(!r.ok)throw Error('sheet '+r.status);
    const s=parse(await r.text());try{localStorage.setItem(CK,JSON.stringify(s))}catch{}return s}finally{clearTimeout(t)}}
// 시트가 감춘 지난 촬영은 기준 일정에서 채웁니다
const mix=(s,base)=>{const has=new Set([...s.rows,...s.open].map(r=>r.air)),d=td();return[...s.rows,...base.filter(r=>r.film&&r.film<d&&!has.has(r.air))]};
const same=(a,b)=>String(a).replace(/\s/g,'')===String(b).replace(/\s/g,'');
function diff(s,base){ // 앞으로 찍을 일정 가운데 기준과 달라졌거나 비고에 변경이 적힌 것
  const B=new Map(base.map(r=>[r.air,r])),d=td(),t=hm(),out=[];
  for(const r of s.rows){if(r.film<d||r.film===d&&r.time.slice(-5)<=t)continue;const o=B.get(r.air),c=[];
    if(o){if(!same(o.name,r.name))c.push(['담당',o.name,r.name]);if(o.text!=='미정'&&!same(o.text,r.text))c.push(['본문',o.text,r.text]);if(o.film&&(o.film!==r.film||!same(o.time,r.time)))c.push(['촬영',[o.film,o.time],[r.film,r.time]])}
    if(c.length||/변경|바뀜|바뀐|교체/.test(r.note))out.push({r,c})}
  for(const r of s.open){const o=B.get(r.air);if(o?.film>=d)out.push({r,c:[['촬영',[o.film,o.time],null]]})} // 정해졌던 촬영일이 지워진 것만
  return out.sort((a,b)=>((a.r.film||'0')+a.r.time).localeCompare((b.r.film||'0')+b.r.time))}
const T=n=>cfg?.title?.[n]??''; // 목사, 전도사. 모르면 빈칸
return{today:td,hm,page:a=>cfg?.pt?.[a]||'',sheet:()=>cfg?`https://docs.google.com/spreadsheets/d/${cfg.id}/edit#gid=${cfg.gid}`:'',setup,read,cached,mix,diff,call:n=>n+' '+T(n)+'님',role:T,get base(){return cfg?.rows||[]}}
})();
