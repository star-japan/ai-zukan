// Read-only publication preflight. No repository writes or deployment.
import { execFileSync } from 'node:child_process';
function snapshot(cat,list,routes,sitemap,articleTrees){
  const rows=JSON.parse(cat).articles;
  const routeData=routes.match(/new Set\((\[[\s\S]*?\])\)/);
  if(!routeData)throw Error("Cannot parse route set");
  return {rows,surfaces:{list:[...list.matchAll(/href=["'](?:\/ai-zukan\/)?(?:\.\/)?articles\/([a-z0-9-]+)\/["']/g)].map(x=>x[1]),routes:JSON.parse(routeData[1]),sitemap:[...sitemap.matchAll(/<loc>https:\/\/star-japan\.github\.io\/ai-zukan\/articles\/([a-z0-9-]+)\/<\/loc>/g)].map(x=>x[1]),directories:Object.keys(articleTrees)},articleTrees};
}
function audit(base,candidate,allowedIds=[]){
  const allowed=new Set(allowedIds),errors=[];
  const unique=(label,values)=>{const s=new Set();for(const v of values){if(s.has(v))errors.push(label+": duplicate "+v);s.add(v)}return s};
  const old=new Map(base.rows.map(x=>[x.id,x])),next=new Map(candidate.rows.map(x=>[x.id,x]));
  unique("baseline catalog",base.rows.map(x=>x.id));
  unique("candidate catalog",candidate.rows.map(x=>x.id));
  const stable=x=>x===null||typeof x!=="object"?JSON.stringify(x):Array.isArray(x)?"["+x.map(stable).join(",")+"]":"{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+stable(x[k])).join(",")+"}";
  for(const [id,row] of old){
    if(!next.has(id)){errors.push("catalog: removed "+id);continue}
    if(!allowed.has(id)&&stable(row)!==stable(next.get(id)))errors.push("catalog: unauthorized modification "+id);
    if(row.updateStatus==="published"&&next.get(id).updateStatus!=="published")errors.push("catalog: published article demoted "+id);
    if(row.firstPublishedAt!=null&&row.firstPublishedAt!==next.get(id).firstPublishedAt)errors.push("catalog: firstPublishedAt changed "+id);
    if(row.firstPublishedDate!=null&&row.firstPublishedDate!==next.get(id).firstPublishedDate)errors.push("catalog: firstPublishedDate changed "+id);
  }
  for(const id of next.keys())if(!old.has(id)&&!allowed.has(id))errors.push("catalog: unauthorized addition "+id);
  const published=new Set(candidate.rows.filter(x=>x.updateStatus==="published").map(x=>x.id));
  for(const [label,values] of Object.entries(candidate.surfaces)){
    const actual=unique(label,values);
    for(const id of published)if(!actual.has(id))errors.push(label+": missing "+id);
    for(const id of actual)if(!published.has(id))errors.push(label+": non-published entry "+id);
  }
  for(const [id,sha] of Object.entries(base.articleTrees)){
    if(!allowed.has(id)&&candidate.articleTrees[id]!==sha)errors.push("article tree: unexpected change or removal "+id);
  }
  for(const id of Object.keys(candidate.articleTrees)){
    if(!(id in base.articleTrees)&&!allowed.has(id))errors.push("article tree: unauthorized addition "+id);
  }
  return {ok:errors.length===0,catalog:candidate.rows.length,published:published.size,counts:Object.fromEntries(Object.entries(candidate.surfaces).map(([k,v])=>[k,v.length])),errors};
}
function read(ref,path){return execFileSync('git',['show',ref+':'+path],{encoding:'utf8',maxBuffer:64*1024*1024});}
function fromGit(ref){
  const sha=execFileSync('git',['rev-parse','--verify',ref+'^{commit}'],{encoding:'utf8'}).trim();
  const entries=execFileSync('git',['ls-tree',sha+':articles'],{encoding:'utf8'});
  const trees=Object.fromEntries(entries.split('\n').map(x=>x.match(/^040000 tree ([0-9a-f]+)\t([a-z0-9-]+)$/)).filter(Boolean).map(m=>[m[2],m[1]]));
  return snapshot(read(sha,'article-catalog.json'),read(sha,'articles/index.html'),read(sha,'assets/article-routes.js'),read(sha,'sitemap.xml'),trees);
}
const [baseRef,candidateRef,...allowedIds]=process.argv.slice(2);
if(!baseRef||!candidateRef){console.error('Usage: node scripts/audit-publication.mjs BASE_REF CANDIDATE_REF [allowed-article-id ...]');process.exit(2);}
try{
  const report=audit(fromGit(baseRef),fromGit(candidateRef),allowedIds);
  console.log(JSON.stringify(report,null,2));
  if(!report.ok)process.exitCode=1;
}catch(error){console.error(String(error));process.exitCode=2;}
