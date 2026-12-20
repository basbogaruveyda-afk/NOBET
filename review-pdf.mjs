import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync('public/'+f,'utf8')
const html=read('proje-inceleme.html')
const md=read('nobet-inceleme.md')
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
const sections=html.split('<section>')
assert.equal(sections.length,9)
const intro=sections[0].split('<header>')[1].split('</header>')[0].replace(/<img[^>]*>/,'')
const section=i=>sections[i].split('</section>')[0]
const pages=[intro+[1,2,3].map(section).join(''),section(7).replace(/<a href=.*?<\/a>/,""),[4,5,6].map(section).join('')]
for(const [i,m] of [...html.matchAll(/<figure><a href="\/(.*?)"><img .*?alt="(.*?)"><\/a><figcaption>(.*?)<\/figcaption>/g)].entries()){
const img=fs.readFileSync('public/'+m[1]).toString('base64')
pages.push('<h2>'+m[3]+'</h2><p>'+m[2]+'.</p><img alt="'+m[2]+'" src="data:image/png;base64,'+img+'"><p>'+(i===0||i===5?"Türkiye · 81 saha":"Ankara · Yerel gösterim")+"</p>")
}
assert.equal(pages.length,9)
await p.setContent('<!doctype html><html lang="tr"><meta charset="utf-8"><title>NÖBET • Aerothon</title><style>@page{size:A4;margin:0}body{margin:0;font:13.5px/1.36 Arial;color:#152638}article{box-sizing:border-box;width:210mm;height:296mm;padding:15mm;break-after:page}article:last-child{break-after:auto}header{display:flex;justify-content:space-between;letter-spacing:2px;border-bottom:2px solid #00ac98;padding-bottom:12px;margin-bottom:26px}h1{font-size:42px;margin:0}h2{color:#006e62;font-size:22px;margin:22px 0 8px}p{margin:7px 0}img{display:block;max-width:100%;max-height:214mm;margin:18px auto}table{border-collapse:collapse;width:100%}th,td{padding:6px;border-bottom:1px solid #b3cfce;text-align:left}</style>'+pages.map((s,i)=>'<article><header>NÖBET • AEROTHON <span>0'+(i+1)+' / 09</span></header>'+s+'</article>').join('')+'</html>')
assert.ok(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>=1920)&&[...document.querySelectorAll('article')].every(a=>a.scrollHeight<=a.clientHeight)))
const data=await p.pdf({path:'NOBET-inceleme.pdf',preferCSSPageSize:true,tagged:true})
console.log(data.length,data.toString('latin1').match(/\/Type \/Page\b/g)?.length)
fs.writeFileSync('NOBET-inceleme.txt',md)
}finally{await b.close()}
