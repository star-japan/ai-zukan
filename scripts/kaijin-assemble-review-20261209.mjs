// Internal draft, not published. Rebuild a byte-identical single HTML from the split review preview.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const [input,output]=process.argv.slice(2);
if(!input||!output||path.resolve(input)===path.resolve(output))throw Error('Usage: node scripts/kaijin-assemble-review-20261209.mjs PREVIEW_HTML OUTPUT_HTML');
const expected=["25c8fde4dc1c9cd70bd16f70e24e479b495b3428","ecd1cc1cc6fe4cb185feca1a950769e201c045ec","becc690e783943d4c98a8802d6327a317c232be6","d920a2cfcbee721e993c58332a6dcdff7df36934","a5317da9d07d065218260034f0d9ae79ce141525","1515883909cdce3546c60241fd61942289a9a629","762e10b35f6a210a644ea7dff2518b6029a8f5b9","4cc06d40dec7a791837bd21168152f098ad27972","5f9f44a72471f97c473ac2d008971b60ae321701","969837c70324b034fb25c54df1397c4216996c93","8cbae9d860f6666cfdd8bfbff5497a1d08426995"];
const gitBlob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
let count=0;
let html=fs.readFileSync(input,'utf8').replace(/images\/figure-(\d{2})\.webp/g,(name,n)=>{
 const i=Number(n)-1;
 if(i!==count||!expected[i])throw Error('Unexpected image index '+n);
 const b=fs.readFileSync(path.join(path.dirname(input),name));
 if(gitBlob(b)!==expected[i])throw Error('Changed image '+name);
 count++;
 return 'data:image/webp;base64,'+b.toString('base64');
}).replaceAll('href="../../../index.html#/"','href="../../index.html#/"');
const bytes=Buffer.from(html,'utf8');
if(count!==11||gitBlob(bytes)!=='dc213582e02ae1d65767a6d3294c960824184730')throw Error('Standalone bytes differ');
fs.writeFileSync(output,bytes,{flag:'wx'});
console.log(JSON.stringify({images:count,bytes:bytes.length,gitBlob:gitBlob(bytes),sha256:crypto.createHash('sha256').update(bytes).digest('hex')},null,2));
