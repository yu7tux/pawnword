import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
if(process.env.PAWNWORD_FRAMES)mkdirSync(process.env.PAWNWORD_FRAMES,{recursive:true})
const url=process.env.PAWNWORD_URL ?? pathToFileURL('pawnword.html').href
const br=await chromium.launch({executablePath:process.env.PAWNWORD_BROWSER})
try{
// A touch submission can leave :hover on Log in until the next tap.
async function checkEmptyRetry() {
  const page = await br.newPage({
    viewport:{width:390,height:844}, isMobile:true, hasTouch:true, offline:!process.env.PAWNWORD_URL
  })
  try {
    const board = page.locator('.board')
    const submit = page.locator('#submit')
    const tap = square => page.locator('[data-square="'+square+'"]').tap()
    const color = () => submit.evaluate(button => getComputedStyle(button).backgroundColor)
    await page.goto(url)
    await tap('e2')
    await tap('e4')
    await submit.tap()
    await page.locator('button[data-view=empty]').tap()
    for (const square of ['e2','e4','c5']) await tap(square)
    await submit.tap()
    assert.equal(await page.locator('#note').innerText(),'Incorrect Pawnword. Try again.')

    // Keep the pointer state from submission. Moving it would hide the regression.
    // Wait for the native submit tap highlight to fade, as in the independent check.
    await page.waitForTimeout(650)
    const before = await color()
    const full = await page.screenshot({fullPage:true})
    const grid = await board.screenshot()
    for (const square of ['e2','e4']) {
      await tap(square)
      const after = await color()
      const samePage = full.equals(await page.screenshot({fullPage:true}))
      const sameBoard = grid.equals(await board.screenshot())
      assert.deepEqual({after,samePage,sameBoard},{after:before,samePage:true,sameBoard:true})
    }
    await submit.tap()
    assert.ok(await page.locator('#success').isVisible())
  } finally { await page.close() }
}

await checkEmptyRetry()
const p=await br.newPage({viewport:{width:1330,height:870},offline:!process.env.PAWNWORD_URL,hasTouch:true})
const errors=[]
p.on('pageerror',e=>{console.log(e);errors.push(String(e))})
p.on('request',r=>{if(r.url()!==url||!r.isNavigationRequest())errors.push(r.url())})
p.on('console',message=>errors.push(message.type()))
p.setDefaultTimeout(6000)
const sq=s=>p.locator('[data-square="'+s+'"]')
const go=async(line,tap='click')=>{for(const m of line.split(' ')){await sq(m.slice(0,2))[tap]();await sq(m.slice(2,4))[tap]()}}
const btn=s=>p.locator('#'+s).click()
const v=s=>p.locator('button[data-view="'+s+'"]').click()
const check=async s=>{
  assert.equal(await p.locator('pawnword-login').getAttribute('data-view'),s)
  assert.equal(await p.locator('#views [aria-pressed=true]').getAttribute('data-view'),s)
  assert.ok(await p.locator('#complexity').isHidden())
}
const snap=async s=>{if(process.env.PAWNWORD_FRAMES)await p.screenshot({path:resolve(process.env.PAWNWORD_FRAMES,s+'.png'),fullPage:true})}
const status=async()=>assert.ok(await p.locator('#success').isVisible())
const later=async()=>{await status();await btn('logout');await check('blindfold')}
await p.goto(url)
assert.ok(await p.locator('#views').isHidden())
assert.ok(await p.locator('#complexity').isVisible())
const cdp=await p.context().newCDPSession(p)
// Compare encoded PNGs before, during and after each press, with the pointer over the board.
async function unchanged(mode,squares,touch=false){
  const board=p.locator('.board')
  await board.scrollIntoViewIfNeeded()
  const pixels=()=>mode==='empty'?p.screenshot({fullPage:true}):board.screenshot()
  await p.mouse.move(1,1)
  const baseline=await pixels()
  for(const s of squares.split(' ')){
    const b=await sq(s).boundingBox()
    const x=b.x+b.width/2,y=b.y+b.height/2
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    else {await p.mouse.move(x,y);await p.mouse.down()}
    assert.ok(baseline.equals(await pixels()),mode+' changed on press')
    if(touch)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await p.mouse.up()
    assert.ok(baseline.equals(await pixels()),mode+' changed after release')
    assert.equal(await p.locator('.board .hint,.board .last,.board .legal,.board [aria-pressed=true],#ghost').count(),0)
  }
}
const reject=async()=>{
  await btn('submit')
  await check('empty')
  assert.equal(await p.locator('#note').innerText(),'Incorrect Pawnword. Try again.')
  assert.ok(await p.locator('#submit').isEnabled())
}
await go('e2e4 e7e5');await btn('submit');await check('blindfold')
await unchanged('blindfold','e2 e5')
assert.equal(await p.locator('#count').innerText(),'0 / 2 moves')
await unchanged('blindfold','e2 e4')
await snap('blindfold')
assert.equal(await p.locator('#entry').innerText(),'●')
await v('visible');await snap('visible')
assert.equal(await sq('e4').locator('svg').count(),1)
await btn('show')
assert.equal(await p.locator('#entry').innerText(),'e2e4')
await sq('e7').click()
await v('blindfold')
assert.ok(await p.locator('#show').isHidden())
await btn('undo');await btn('redo')
await unchanged('blindfold','c7 c5')
await v('visible')
assert.equal(await p.locator('#entry').innerText(),'●●')
await btn('submit')
await check('blindfold')
assert.match(await p.locator('#note').innerText(),/Incorrect/)
await go('e2e4 e7e5');await btn('submit');await later()
await v('empty');await snap('empty')
assert.equal(await p.locator('.board svg,.board .last,.board .legal').count(),0)
assert.equal(await p.locator('.board i:visible').count(),0)
await go('d2d4');await v('visible');await check('visible')
assert.equal(await p.locator('#count').innerText(),'0 / 2 moves')
await sq('e2').dragTo(sq('e4'))
await v('empty')
await check('empty')
assert.ok(await p.locator('#clear').isEnabled())
assert.equal(await p.locator('#entry').textContent(),'')
await reject()
await btn('clear')
await sq('e2').dragTo(sq('e4'))
await unchanged('empty','e2 e4 e7 e5')
await btn('submit');await later()
await v('empty')
for(const input of ['e2','e2 e4 e7','e2 e5 e7 e5','e2 e4 c7 c5','e2 e4 e7 e5 b2 b4']){
  await unchanged('empty',input)
  await reject()
}
await btn('clear')
await sq('e2').focus()
for(const key of ['Enter','ArrowUp','ArrowUp','Enter','ArrowUp','ArrowUp','ArrowUp','Enter','ArrowDown','ArrowDown','Enter'])await p.keyboard.press(key)
await btn('submit');await later()
await v('empty')
await unchanged('empty','e2 e4 e7 e5')
await btn('submit');await later()
await v('empty');await go('e2e4 c7c5');await btn('submit')
assert.match(await p.locator('#note').innerText(),/Incorrect/)
await go('e2e4');await btn('clear');await go('e2e4 e7e5');await btn('submit');await later()
await p.setViewportSize({width:390,height:844});await v('empty');await snap('mobile')
await unchanged('empty','e2 e4 e7 e5',true)
await btn('submit');await later()
await unchanged('blindfold','e2 e4 e7 e5',true)
await btn('submit');await later()
await v('visible');await go('e2e4 e7e5','tap');await btn('submit');await later()
await btn('more');await btn('forget');await btn('more')
const guide='e2e4 e7e5 g1f3 b8c6 f1c4 f8c5'
await go(guide,'tap');await btn('submit');await go(guide,'tap');await btn('submit');await later()
await v('empty');await go(guide,'tap');await btn('submit');await later()
await p.reload();await sq('d2').dragTo(sq('d4'));await btn('show')
assert.equal(await p.locator('#entry').innerText(),'d2d4')
await btn('undo');await btn('redo');await btn('submit')
await sq('d2').focus();for(const key of ['Enter','ArrowUp','ArrowUp','Enter','Enter'])await p.keyboard.press(key)
await later()
await p.reload()
const prom='a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8'
await go(prom);await p.locator('[data-piece=q]').click();await btn('submit')
await v('empty')
for(const choice of ['cancel','n','q']){
  await go(prom)
  assert.ok(await p.locator('#promo').isHidden())
  await btn('submit')
  if(choice==='cancel'){await btn('cancel');await reject();continue}
  await p.locator('[data-piece='+choice+']').click()
  if(choice==='n')assert.equal(await p.locator('#note').innerText(),'Incorrect Pawnword. Try again.')
  else await later()
}
await go(prom);await p.locator('[data-piece=q]').click();await btn('submit');await later()
await p.setViewportSize({width:320,height:690});await v('empty')
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.reload()
assert.ok(await p.locator('#complexity').isVisible())
assert.ok(await p.locator('#views').isHidden())
assert.equal(p.url(),url)
assert.deepEqual(await p.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length]),[0,0,0])
assert.deepEqual(errors,[]);console.log('PASS: normal, blindfold, empty, silent screen pixels, failed attempt, retry, logout, mobile taps, reset, guided, reload, drag, undo, redo, keyboard, promotion, no network')
}finally{await br.close()}
