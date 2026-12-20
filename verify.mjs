import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const url=process.argv[2]||"https://nobet-aerothon-turkiye.genuinefir4.chatgpt.site"
const before=process.argv.includes('before')
const browser=await chromium.launch({channel:'chrome'})
try{
for(const enabled of [false,true]){
const page=await browser.newPage({javaScriptEnabled:enabled})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
page.on('response',r=>{if(r.status()>=400||['stylesheet','script','font'].includes(r.request().resourceType()))console.log(r.status(),r.url().slice(0,120))})
const res=await page.goto(url,{waitUntil:'load'})
console.log(enabled,res.status(),page.url(),await page.title(),(await page.locator('body').innerText()).slice(0,130))
if(enabled){
await page.waitForSelector('canvas',{timeout:15000})
await page.waitForTimeout(1300)
console.log(await page.locator('h1').innerText(),await page.locator('.time').innerText(),errors)
assert.equal(errors.length,0)
}else if(!before){
assert.match(await page.locator('body').innerText(),/Gözetim borcu/i)
await page.goto(url+'/proje-inceleme.html',{timeout:120000})
assert.equal(await page.locator('figure img').count(),6)
for(const img of await page.locator('figure img').all()){
console.log(await img.getAttribute('alt'),await img.evaluate(i=>i.naturalWidth))
assert.ok(await img.evaluate(i=>i.complete&&i.naturalWidth>=1920))}
const doc=await page.request.get(url+'/nobet-inceleme.md')
console.log(doc.status(),doc.headers()['content-type'])
assert.match(await doc.text(),/Gözetim borcu/i)
}
await page.close()
}
}finally{await browser.close()}
