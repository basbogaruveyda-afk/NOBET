import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
await mkdir('captures',{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1600,height:1050},deviceScaleFactor:1.25})
const click=n=>p.getByRole('button',{name:n,exact:true}).first().click()
const nav=i=>p.locator('aside button').nth(i).click()
const waitTime=seconds=>p.waitForFunction(t=>document.querySelector('.time')?.textContent.split(':').reduce((a,v)=>60*a+Number(v),0)>=t,seconds,{timeout:90000})
async function shot(name,fullPage=false){
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(900)
await p.evaluate(()=>window.scrollTo(0,0))
await p.screenshot({path:'captures/'+name+'.png',fullPage,animations:'disabled'})
console.log(name,await p.locator('.time').innerText())}
await p.goto('http://127.0.0.1:5173/',{waitUntil:'networkidle'})
await waitTime(70);await shot('operasyon')
await click('Demo');await click('Çıkış');await nav(0);await p.getByLabel('Görev ili').selectOption('5')
await waitTime(380);await shot('canli-iha')
await waitTime(1800);await click('Duraklat')
await nav(1);await shot('risk')
await p.getByLabel('Katman').selectOption('2');await shot('borc')
await nav(2);await shot('karsilastirma')
await nav(3);await shot('sonuclar')
console.log(await p.locator('section:not(.nationalTable) table').last().innerText())
}finally{await b.close()}
