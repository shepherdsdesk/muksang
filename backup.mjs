// 서버의 최신 자료(암호화된 상태)를 하루 한 번 이 저장소에 보관합니다. 서버가 응답하지 않으면 앱이 이 보관본을 보여 줍니다.
import fs from 'fs';
const js=fs.readFileSync('app.js','utf8'),SB=js.match(/SB='([^']+)'/)[1],PK=js.match(/PK='([^']+)'/)[1];
const rpc=async(f,a={})=>{const r=await fetch(SB+f,{method:'POST',headers:{apikey:PK,'Content-Type':'application/json'},body:JSON.stringify(a)});if(!r.ok)throw Error(f+' '+r.status);return r.json()};
const {rev,body}=await rpc('mk_get');console.log('rev',rev);
if(body)fs.writeFileSync('d/data.bin',Buffer.from(body,'base64'));
for(const id of await rpc('mk_files')){if(!/^[0-9a-f]{16}$/.test(id)||fs.existsSync(`d/${id}.bin`))continue;const t=await rpc('mk_file',{p_id:id});if(t)fs.writeFileSync(`d/${id}.bin`,Buffer.from(t,'base64'));console.log('+',id)}
