/* eslint-disable @typescript-eslint/no-require-imports */
// Kiểm 2.5D bằng lib/plate3d.ts thật: node plate_check.js  (cần node_modules của repo, playwright)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const esbuild=require('/home/user/evosandbox/node_modules/esbuild');
(async()=>{
 const out=esbuild.buildSync({entryPoints:['/home/user/evosandbox/lib/plate3d.ts'],bundle:true,format:'iife',globalName:'P3',write:false});
 const code=out.outputFiles[0].text;
 const items=[];
 for(let i=4;i<=10;i++){const d=path.join(__dirname,'lo'+i,'svg');for(const f of fs.readdirSync(d).filter(x=>x.endsWith('_25d.svg')))items.push({lo:i,id:f.replace('_25d.svg',''),svg:fs.readFileSync(path.join(d,f),'utf8')});}
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1500,height:900}});
 await p.setContent('<body style="margin:0;background:#000"></body>');await p.addScriptTag({content:code});
 const res=await p.evaluate((items)=>{
  const r=[];
  for(const it of items){let m=null,err=null;try{m=P3.buildModel(it.id,it.svg)}catch(e){err=String(e)}
   r.push({lo:it.lo,id:it.id,ok:!!m,verts:m?m.verts:0,lines:m?m.lines.length:0,radius:m?m.radius:0,err});}
  return r;},items);
 const bad=res.filter(r=>!r.ok||r.verts>4000||r.lines<2);
 console.log('tổng',res.length,'lỗi/quá nặng',bad.length,JSON.stringify(bad.slice(0,20)));
 const mx=Math.max(...res.map(r=>r.verts));console.log('verts max',mx,'trung bình',Math.round(res.reduce((a,r)=>a+r.verts,0)/res.length));
 await b.close();
})();
