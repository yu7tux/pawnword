import assert from 'node:assert/strict'
import { build } from 'esbuild-wasm'
import { chromium } from 'playwright-core'
import { Terminal } from '@pawnword/cli'
import { scenarios } from '../test/scenarios.mjs'

const bundle = await build({stdin:{contents:"import '@pawnword/web'",resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',target:'es2022'})
const browser = await chromium.launch({executablePath:process.env.PAWNWORD_BROWSER})
console.log('Chromium', browser.version())
try {
  const page = await browser.newPage({hasTouch:true, offline:true, viewport:{width:1100,height:760}})
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => { if (r.url() !== url) errors.push(r.url()) })
  page.on('console', e => { if (e.type() === 'error') errors.push(e.text()) })
  const url = new URL('board-fixture.html', import.meta.url).href
  await page.addInitScript({content:bundle.outputFiles[0].text})
  const board = page.locator('pawnword-board').first()
  const el = selector => board.locator(selector)
  const square = name => el('[data-square="'+name+'"]')
  const enter = async step => {
    if (step.length === 4 && /\d/.test(step)) {
      await square(step.slice(0,2)).click()
      await square(step.slice(2)).click()
    } else if (step === 'exit') await page.reload()
    else {
      const button = el('#'+(step === 'cancel' ? 'back' : step))
      if (step === 'undo' && await button.isDisabled()) return
      await button.click()
    }
  }
  const names = {p:'pawn',r:'rook',b:'bishop',n:'knight',q:'queen',k:'king'}
  for (const {name, mode, length, steps, result} of scenarios) {
    await page.goto(url)
    await board.evaluate((node, length) => {
      node.setAttribute('length',String(length))
      window.results = []
      node.addEventListener('pawnword-complete', e => window.results.push(e.detail))
    }, length)
    await el('#'+mode).click()
    const terminal = new Terminal(mode,length)
    const game = terminal.game
    let reference
    for (const step of steps) {
      if (step === 'confirm') {
        if (game.phase === 'create') reference = game.position.fen
        else if (name === 'transposition') assert.equal(game.position.fen, reference)
      }
      const previous = game.count
      terminal.input(step)
      await enter(step)
      if (game.phase === 'ended') {
        assert.ok(await el('#custom').isVisible())
        await el('#custom').click()
        assert.match(await el('#status').innerText(), /0 \/ 6 · White/)
        assert.match(await el('small').textContent(), /1 of 2/)
        break
      }
      const view = await board.evaluate(node => {
        const root = node.shadowRoot
        return {
          labels:Array.from(root.querySelectorAll('[data-square]'), b=>b.ariaLabel),
          count:root.querySelector('meter').value, hints:root.querySelectorAll('.hint').length,
          status:root.querySelector('#status').textContent,
          instruction:root.querySelector('p').textContent,
          undo:!root.querySelector('#undo').disabled, confirm:!root.querySelector('#confirm').disabled,
          results:window.results
        }
      })
      assert.equal(view.count,game.count)
      if (/\d/.test(step)) assert.equal(game.count,previous+(step==='e2e5' ? 0 : 1))
      assert.equal(view.hints,game.hint ? 2 : 0)
      assert.equal(view.undo,game.canUndo)
      assert.equal(view.confirm,game.canConfirm)
      assert.equal(view.labels.length,64)
      for (const label of view.labels) {
        const s = label.slice(0,2)
        const p = game.position.board[s]
        assert.equal(label,s+', '+(p ? (p===p.toUpperCase()?'White ':'Black ')+names[p.toLowerCase()] : 'empty'))
      }
      const done = ['match','mismatch','welcome'].includes(game.phase)
      assert.deepEqual(view.results,done ? [{ result:game.phase }] : [])
      if (!done && !game.canConfirm) assert.ok(view.status.includes(game.position.turn+' to move'))
      if (!done) assert.doesNotMatch(view.status,/match|different|wrong/i)
      if (step === 'e2e5') assert.match(view.status,/Illegal/)
      if (mode === 'guided' && game.hint?.move === 'g1f3') {
        assert.match(view.status,/g1 → f3 \(Nf3\)/)
        assert.match(view.instruction,/N means knight\. K is reserved for king\./)
      } else assert.doesNotMatch(view.instruction,/N means knight/)
    }
    assert.equal(game.phase,result)
    console.log(name, result)
  }

  await page.setViewportSize({width:320,height:610})
  await page.goto(url)
  await el('#guided').tap()
  for (const s of ['e2','e4','e7','e5']) await square(s).tap()
  // Check before tapping g1: Playwright would scroll the knight into view.
  const knight = await square('g1').boundingBox()
  assert.ok(knight && knight.y >= 0 && knight.y + knight.height <= page.viewportSize().height,
    'The guided knight must be visible after e5: ' + JSON.stringify(knight))
  await page.setViewportSize({width:1100,height:760})
  await page.goto(url)
  await el('#custom').press('Enter')
  for (const key of ['Enter','Escape']) await page.keyboard.press(key)
  assert.equal(await square('e2').getAttribute('aria-pressed'),'false')
  assert.equal(await square('e2').evaluate(b => getComputedStyle(b).outlineStyle),'dashed')
  for (const key of ['Enter','ArrowUp','ArrowUp','Enter']) await page.keyboard.press(key)
  assert.match(await el('#status').innerText(),/1 \/ 6 · Black/)
  const second = page.locator('pawnword-board').nth(1)
  await board.evaluate(node => {
    const other = document.createElement('pawnword-board')
    other.setAttribute('mode','custom')
    other.setAttribute('length','9')
    node.after(other)
    other.remove()
    node.after(other)
  })
  assert.ok(await second.locator('#undo').isDisabled())
  await page.setViewportSize({width:375,height:812})
  for (const s of ['e2','e8']) await second.locator('[data-square="'+s+'"]').tap()
  assert.ok(await second.locator('#promotion').isHidden())
  assert.match(await second.locator('#status').innerText(),/Illegal move/)
  assert.match(await second.locator('#status').innerText(),/0 \/ 9 · White/)
  for (const s of ['e2','e4']) await second.locator('[data-square="'+s+'"]').tap()
  assert.match(await second.locator('#status').innerText(),/1 \/ 9 · Black/)
  await second.locator('#undo').tap()
  for (const s of 'a2 a4 h7 h5 a4 a5 h5 h4 a5 a6 h4 h3 a6 b7 h3 g2 b7 a8'.split(' ')) {
    await second.locator('[data-square="'+s+'"]').tap()
  }
  await second.getByRole('button',{name:'knight',exact:true}).tap()
  assert.equal(await second.locator('[data-square=a8]').getAttribute('aria-label'),'a8, White knight')
  assert.ok(await second.locator('#confirm').isEnabled())
  assert.match(await el('#status').innerText(),/1 \/ 6 · Black/)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
  assert.deepEqual(errors,[])
  console.log('Keyboard, touch, promotion, independent boards, reconnect, storage and network passed')
} finally { await browser.close() }
