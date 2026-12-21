import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
const target=process.env.PAWNWORD_URL ?? pathToFileURL('pawnword.html').href
const frames=process.env.PAWNWORD_FRAMES
if(frames)mkdirSync(frames,{recursive:true})
import assert from 'node:assert/strict'
const br=await chromium.launch({executablePath:process.env.PAWNWORD_BROWSER||undefined})
try{
const p=await br.newPage({viewport:{width:1350,height:820},offline:!process.env.PAWNWORD_URL,hasTouch:true})
const errors=[]
p.on('pageerror',e=>errors.push(String(e)))
p.on('request',r=>{if(r.url()!==target||!r.isNavigationRequest())errors.push(r.url())})
p.on('console',e=>errors.push(e.type()))
await p.addInitScript(()=>{
  window.copies=[]
  window.leaks=[]
  Object.defineProperty(navigator,'clipboard',{value:{
    writeText:async text=>{
      if(window.denied) throw Error('Unavailable')
      if(window.delayed) await new Promise(resolve=>{window.finish=resolve})
      window.copies.push(text)
    }
  }})
  document.addEventListener('pawnword-complete',()=>window.leaks.push('event'))
  for(const method of ['setItem','removeItem','clear']){
    const fn=Storage.prototype[method]
    Storage.prototype[method]=function(...args){window.leaks.push(method);return fn.apply(this,args)}
  }
  addEventListener('pagehide',()=>{if(window.leaks.length||localStorage.length||sessionStorage.length)console.error('storage or event')})
})
p.setDefaultTimeout(5000)
const sq=s=>p.locator('[data-square="'+s+'"]')
const go=async (line,tap='click')=>{for(const m of line.split(' ')){await sq(m.slice(0,2))[tap]();await sq(m.slice(2,4))[tap]()}}
const btn=s=>p.locator('#'+s).click()
const snap=async s=>{if(frames)await p.screenshot({path:resolve(frames,s+'.png'),fullPage:true})}
const visible=id=>p.locator('#'+id).isVisible()
const txt=id=>p.locator('#'+id).innerText()
const noPanel=async()=>{
  assert.ok(!await visible('complexity'))
  for(const id of ['sequences','manual','announcement','example'])assert.equal(await p.locator('#'+id).textContent(),'')
}
const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.goto(target)
await p.locator('#title').waitFor()
assert.equal(await txt('empty'),'Play a move to see the possibilities.')
assert.ok(!await visible('copy'))
await snap('start')
assert.ok(await p.locator('#submit').isDisabled())
await go('e2e4');assert.ok(await p.locator('#submit').isEnabled());await btn('clear')
await go('e2e5');assert.ok(await p.locator('#submit').isDisabled())
await btn('clear')
await go('e2e4 e7e5');await btn('submit');await snap('login');await noPanel()
assert.equal(await txt('count'),'0 / 2 moves')
assert.equal(await p.locator('.last').count(),0)
assert.match(await p.locator('#title').innerText(),/Please enter\s+your Pawnword/)
assert.ok(await p.locator('#undo').isDisabled() && await p.locator('#redo').isDisabled())
assert.ok(await p.locator('#show').isDisabled())
assert.equal(await p.locator('.hint').count(),0)
assert.ok(!await visible('show'))
await p.locator('button[data-view=visible]').click()
await go('e2e4 c7c5')
assert.doesNotMatch(await p.locator('#entry').innerText(),/e2|c7/)
assert.doesNotMatch(await p.locator('#note').innerText(),/Incorrect/)
await btn('show')
assert.match(await p.locator('#entry').innerText(),/c7c5/)
assert.doesNotMatch(await p.locator('#entry').innerText(),/e7e5/)
await btn('submit');await noPanel()
assert.match(await p.locator('#note').innerText(),/Incorrect/)
await go('e2e4 e7e5');await btn('submit')
assert.ok(await p.locator('#success').isVisible());await snap('success');await noPanel()
await btn('logout');await noPanel();await p.setViewportSize({width:390,height:844});await snap('phone')
await go('e2e4 e7e5','tap');await btn('submit');assert.ok(await p.locator('#success').isVisible())
await btn('logout');await btn('more');await btn('keep');assert.match(await p.locator('#title').textContent(),/Please enter/)
await btn('more');await btn('forget')
await snap('small');await btn('more')
assert.equal(await txt('empty'),'Guided example · The moves are public and fixed.')
assert.equal(await p.locator('.hint').count(),2)
await go('d2d4')
assert.ok(!await visible('copy'))
await go('e2e4')
assert.ok(await p.locator('#submit').isDisabled())
await btn('more')
assert.equal(await txt('count'),'0 moves')
assert.equal(await txt('empty'),'Play a move to see the possibilities.')
await btn('more')
const guide='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5'
await go(guide,'tap');assert.ok(!await visible('stats'))
await btn('submit');await noPanel();assert.equal(await p.locator('.hint').count(),0)
await go(guide,'tap');await btn('submit')
assert.ok(await p.locator('#success').isVisible())
await p.reload();assert.match(await p.locator('#title').textContent(),/Create/)
await sq('d2').dragTo(sq('d4'));await btn('show')
assert.equal(await p.locator('#entry').innerText(),'d2d4')
await btn('undo');await btn('redo');await btn('submit')
await sq('d2').focus();for(const key of ['Enter','ArrowUp','ArrowUp','Enter','Enter'])await p.keyboard.press(key)
assert.ok(await p.locator('#success').isVisible())
await p.reload()
await go('g1f3 g8f6 b1c3 b8c6');await btn('submit')
await go('b1c3 g8f6 g1f3 b8c6');await btn('submit')
assert.match(await p.locator('#note').innerText(),/Incorrect/)
assert.equal(await p.evaluate(()=>localStorage.length + sessionStorage.length),0)
await noPanel()
await p.reload()
await p.setViewportSize({width:1200,height:900})
await p.emulateMedia({reducedMotion:'reduce'})
await sq('e2').click()
assert.equal(await p.locator('.legal').count(),2)
await sq('e4').click()
assert.equal(await txt('sequences'),'20')
assert.equal(await p.locator('#sequences').evaluate(el=>el.getAnimations().length),0)
await go('e7e4')
assert.equal(await txt('sequences'),'20')
assert.equal(await txt('turn'),'Black to move')
await btn('clear')
const six='Pawnword · 6 moves · 119,060,324 possible sequences · 26.83 bits maximum entropy · Comparable format: 5 lowercase letters + 1 digit (118,813,760 combinations).'
let first
for(const moves of [guide,'d2d4 d7d5 c2c4 e7e6 b1c3 g8f6']){
  await go(moves)
  assert.equal(await txt('sequences'),'119,060,324')
  assert.equal(await txt('bits'),'26.83 bits')
  assert.equal(await txt('example'),'kmzpa7')
  assert.equal(await txt('combinations'),'118,813,760 possible combinations')
  if(first)assert.equal(await txt('stats'),first)
  first=await txt('stats')
  await btn('show')
  assert.ok((await txt('entry')).includes(moves.slice(0,4)))
  await btn('copy')
  assert.equal(await txt('copy'),'Copied')
  assert.equal(await p.evaluate(()=>window.copies.at(-1)),six)
  await btn('undo')
  assert.equal(await txt('copy'),'Copy stats')
  await btn('redo')
  await btn('show')
  if(moves===guide) await btn('clear')
}
await p.mouse.move(0,0)
await snap('panel-desktop')
await p.locator('#complexity summary').click()
assert.match(await txt('entropy'),/log₂ N\(6\).*26.83/)
assert.match(await txt('formula'),/26\^5 × 10\^1 = 118,813,760/)
await p.locator('#complexity summary').click()
for(const width of [390,320]){
  await p.setViewportSize({width,height:844})
  await fits()
  const box=async id=>p.locator(id).boundingBox()
  assert.ok((await box('#complexity')).y>(await box('#submit')).y)
  await snap('panel-'+width)
}
await p.evaluate(()=>window.denied=true)
await btn('show')
await btn('copy')
assert.equal(await txt('manual'),six)
assert.equal(await txt('copy'),'Copy stats')
await fits()
await btn('undo')
assert.ok(!await visible('manual'))
await p.evaluate(()=>{window.denied=false;window.delayed=true})
await btn('copy');await btn('submit');await noPanel()
await p.evaluate(()=>window.finish())
await noPanel()
await p.reload()
await p.emulateMedia({reducedMotion:'no-preference'})
const promote='a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8'
await go(promote)
assert.equal(await txt('sequences'),'84,998,978,956')
await btn('cancel')
assert.equal(await txt('sequences'),'84,998,978,956')
await go('b7a8')
await p.locator('[data-piece=n]').click()
assert.equal(await txt('sequences'),'2,439,530,234,167')
await btn('submit')
for(const piece of ['q','n']){
  await go(promote)
  await p.locator('[data-piece='+piece+']').click()
  await btn('submit')
  if(piece==='q')assert.equal(await txt('note'),'Incorrect Pawnword. Try again.')
  else assert.ok(await visible('success'))
}
await p.reload()
const long=guide+' d2d3 d7d6 c2c3 g8f6 b1d2 a7a6 a2a4 h7h6 b2b4 c5a7'
await go(long)
assert.equal(await txt('empty'),'Exact counts are available for the first 15 moves.')
assert.ok(!await visible('stats')&&!await visible('copy'))
const motion=await p.locator('pawnword-login').evaluate(el=>{
  for(const id of ['undo','redo','undo','undo','redo'])el.shadowRoot.querySelector('#'+id).click()
  return el.shadowRoot.querySelector('#sequences').getAnimations().map(a=>a.effect.getTiming().duration)
})
assert.deepEqual(motion,[250])
assert.equal(await txt('sequences'),'2,015,099,950,053,364,471,960')
await fits()
await p.locator('#sequences').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
assert.equal(await txt('sequences'),'2,015,099,950,053,364,471,960')
await btn('redo');await btn('submit');await noPanel()
await go(long);await btn('submit');assert.ok(await visible('success'))
await btn('logout');await btn('more');await btn('forget')
assert.ok(await visible('complexity'))
await go('e2e4')
const other=p.locator('pawnword-login').nth(1)
await p.evaluate(()=>document.body.append(document.createElement('pawnword-login')))
assert.ok(!await other.locator('#complexity').isVisible())
for(let i=0;i<2;i++){
  for(const s of ['b2','b4'])await other.locator('[data-square='+s+']').tap()
  await other.locator('#submit').click()
}
assert.ok(await other.locator('#success').isVisible())
await other.evaluate(el=>{el.remove();document.body.append(el)})
assert.match(await other.locator('#title').textContent(),/Create/)
assert.equal(await p.locator('pawnword-login').first().locator('#sequences').innerText(),'20')
await other.evaluate(el=>el.remove())
assert.deepEqual(await p.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length,window.leaks,window.copies]),[0,0,0,[],[]])
assert.equal(p.url(),target)
console.log('PASS: login isolation, promotion, 16 moves, complexity, safe clipboard, fallback, motion, 320px')
if(frames){
  await p.setViewportSize({width:1050,height:1120})
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.reload()
  await p.locator('#title').waitFor()
  let frame=0
  const capture=async()=>{await p.mouse.move(1,1);await snap('frame'+frame++)}
  await capture()
  for(let round=0;round<2;round++){
    for(const move of guide.split(' ')){
      await go(move)
      await capture()
    }
    await btn('submit')
    await capture()
  }
  assert.ok(await visible('success'))
}
assert.deepEqual(errors,[]);console.log('PASS: custom, failed attempt, retry, logout, mobile taps, reset, guided, reload, drag, undo, redo, keyboard, no network')
}catch(e){console.log(e);process.exitCode=1}finally{await br.close()}
