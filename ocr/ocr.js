/* 일정표 이미지 읽기: 표의 선을 찾아 칸별로 글자를 읽습니다. */
window.OCR=(()=>{
const BOOKS='창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한1서 요한2서 요한3서 유다서 요한계시록'.split(' ');
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const near=(s,L)=>{const r=L.map(x=>[dist(s,x),x]).sort((a,b)=>a[0]-b[0]);return{v:r[0][1],d:r[0][0],tie:r[1]&&r[1][0]===r[0][0]}};
function lines(sum,n,min){const o=[];for(let i=0;i<n;i++)if(sum[i]>=min){let j=i;while(j+1<n&&sum[j+1]>=min)j++;o.push([i,j]);i=j}return o}
function grid(img){
  const W=img.width,H=img.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(img,0,0);
  const d=g.getImageData(0,0,W,H).data,lo=(x,y)=>{const i=(y*W+x)*4;return Math.min(d[i],d[i+1],d[i+2])},dark=(x,y)=>lo(x,y)<140,ln=(x,y)=>lo(x,y)<185;
  const hs=new Float64Array(H);for(let y=0;y<H;y++){let n=0;for(let x=0;x<W;x++)n+=ln(x,y);hs[y]=n/W}
  let h=lines(hs,H,.7);if(h.length<4)return null;
  const top=h[0][1],bot=h.at(-1)[0],vs=new Float64Array(W);for(let x=0;x<W;x++){let n=0;for(let y=top;y<=bot;y++)n+=ln(x,y);vs[x]=n/(bot-top+1)}
  let v=lines(vs,W,.7);if(!v.length||v[0][0]>W*.05)v.unshift([-1,-1]);if(v.at(-1)[1]<W*.95)v.push([W,W]);
  const gap=[];for(let i=1;i<h.length;i++)gap.push(h[i][0]-h[i-1][1]);const mid=[...gap].sort((a,b)=>a-b)[gap.length>>1];
  if(H-h.at(-1)[1]>mid*.6)h.push([H,H]);
  const rows=[];for(let i=1;i<h.length;i++)if(h[i][0]-h[i-1][1]>mid*.5)rows.push([h[i-1][1]+1,h[i][0]-1]);
  const cols=[];for(let i=1;i<v.length;i++)if(v[i][0]-v[i-1][1]>W*.04)cols.push([v[i-1][1]+1,v[i][0]-1]);
  return{c,dark,rows,cols}}
function cell(G,r,c){ // 글자가 있는 곳만 잘라 크게 만듭니다
  let[y0,y1]=r,[x0,x1]=c;y0+=1;y1-=1;x0+=2;x1-=2;let a=1e9,b=-1,t=1e9,u=-1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(G.dark(x,y)){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y)}
  if(b-a<4)return null;const h=u-t+1,s=48/Math.max(h,8),p=14,o=document.createElement('canvas');o.width=(b-a+1)*s+p*2;o.height=h*s+p*2;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);g.imageSmoothingQuality='high';g.drawImage(G.c,a,t,b-a+1,h,p,p,(b-a+1)*s,h*s);return o}
const jamo=s=>s.normalize('NFD');
const CH=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const book=s=>{const r=BOOKS.map(x=>[dist(jamo(s),jamo(x))-(s.length>1&&x.startsWith(s)?1:0),x]).sort((a,b)=>a[0]-b[0]);return{v:r[0][1],d:r[0][0],tie:r[1][0]===r[0][0]}};
function okRef(t,b){ // 장절이 말이 되는지: 순서가 앞에서 뒤로 가고 장 수를 넘지 않아야 합니다
  if(!/^\d{1,3}:\d/.test(t)||!/^[\d:,;\- ]+$/.test(t))return false;const max=CH[BOOKS.indexOf(b)]||150;let c=0,v=0;
  for(const part of t.split(/\s*[,;]\s*/)){const m=part.match(/^(?:(\d+):)?(\d+)(?:-(?:(\d+):)?(\d+))?$/);if(!m)return false;if(m[1]){if(+m[1]<c||+m[1]>max)return false;if(+m[1]>c)v=0;c=+m[1]}if(+m[2]<=v||+m[2]>176)return false;v=+m[2];if(m[4]){if(m[3]){if(+m[3]<=c||+m[3]>max)return false;c=+m[3]}else if(+m[4]<=v)return false;v=+m[4];if(v>176)return false}}return true}
function passage(tries){ // 여러 번 읽은 결과로 정합니다
  const B={},F={};for(const t of tries){const m=t.replace(/[=]/g,':').replace(/[~–—]/g,'-').match(/^\D*?([가-힣]+[123]?[가-힣]*)\s*(.*)$/);if(!m)continue;const b=book(m[1]);if(b.d<=3){const w=b.tie?.4:b.d<=0?2:1;B[b.v]=(B[b.v]||0)+w}m[2]&&(F[m[2].replace(/\s*([,;])\s*/g,'$1 ').replace(/\s*([:\-])\s*/g,'$1').trim()]??=0,F[m[2].replace(/\s*([,;])\s*/g,'$1 ').replace(/\s*([:\-])\s*/g,'$1').trim()]++)}
  const bs=Object.entries(B).sort((a,b)=>b[1]-a[1]),b=bs[0]?.[0];if(!b)return{text:tries[0]||'',sure:false};
  const fs=Object.entries(F).filter(([t])=>okRef(t,b)).sort((a,b)=>b[1]-a[1]);if(!fs.length)return{text:b+' '+(Object.keys(F)[0]||''),sure:false};
  const n=fs.reduce((a,x)=>a+x[1],0);return{text:b+' '+fs[0][0],sure:fs[0][1]>=2&&fs[0][1]/n>=.6&&(!bs[1]||bs[0][1]>bs[1][1]*2)}}
const zoom=(k,h)=>{const o=document.createElement('canvas'),s=h/k.height;o.width=k.width*s+30;o.height=h+30;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);g.imageSmoothingQuality='high';g.drawImage(k,15,15,k.width*s,h);return o};
/* 결과: 줄마다 [본문, 목사님, 촬영일, 시간, 송출일, 본문 확신 여부] */
async function read(img,base,tick){
  const G=grid(img);if(!G||G.cols.length!==5||G.rows.length<2)return null;
  const make=async()=>{const w=await Tesseract.createWorker('kor',1,{workerPath:base+'worker.min.js',corePath:base.replace(/\/$/,''),langPath:base.replace(/\/$/,'')});await w.setParameters({tessedit_pageseg_mode:'7'});return w};
  const ws=await Promise.all([make(),make()]),out=[];let at=0,done=0;
  try{await Promise.all(ws.map(async w=>{const T=async c=>(await w.recognize(c)).data.text.trim();for(;;){const n=at++;if(n>=G.rows.length)return;const o=[];
    for(let i=4;i>=0;i--){const k=cell(G,G.rows[n],G.cols[i]);if(!k){o[i]='';if(!i)o[5]=true;continue}
      if(i){o[i]=await T(k);continue}
      if(!/\d/.test(o[2]+o[3]+o[4]))continue;const t=[await T(k)];for(const h of[36,44,60,70,90,110])t.push(await T(zoom(k,h)));const p=passage(t);o[0]=p.text;o[5]=p.sure}
    out[n]=o;tick?.(++done,G.rows.length)}}))}finally{ws.forEach(w=>w.terminate())}
  return out.filter(o=>/\d/.test(o[2]+o[3]+o[4]))}
/* 읽은 글자에서 날짜와 시간만 골라냅니다 */
const md=t=>{const m=t.match(/(\d{1,2})\D{1,3}?(\d{1,2})(?!\d)/);return m&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=31?[+m[1],+m[2]]:null};
const hm=t=>{const q=t.split(/[~\-–]/).map(x=>x.replace(/\D/g,''));let p=q.length===2&&q.every(x=>x.length===4||x.length===5)?q:null;if(!p){const d=t.replace(/\D/g,'');if(d.length!==8)return null;p=[d.slice(0,4),d.slice(4)]}p=p.map(x=>x.slice(0,2)+':'+x.slice(-2));return p.every(x=>x.slice(0,2)<24&&x.slice(3)<60)?p:null};
return{md,hm,jd:(a,b)=>dist(jamo(a),jamo(b)),read,BOOKS,near,grid,cell,book,okRef,passage}})();
window.OCR_READY=true;
