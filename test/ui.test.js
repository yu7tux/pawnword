// Minimal DOM doubles exercise handlers without a browser. No layout or native events.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = name => fs.readFileSync('src/' + name, 'utf8')
function load() {
  const nodes = {}
  let active
  class Element {
    dataset = {}
    classList = {toggle() {}}
    setAttribute(key, value) { this[key] = value }
    append(cell) { nodes[cell.dataset.key] = cell }
    closest() { return this }
    focus() { active = this }
    setPointerCapture() {}
    querySelector() { return Object.values(nodes).find(c => c.tabIndex === 0) }
  }
  for (const [, id] of source('page.html').matchAll(/ id="([^"]+)"/g)) nodes[id] = new Element()
  const context = vm.createContext({document:{
    createElement:() => new Element(),
    getElementById:id => nodes[id],
    elementFromPoint:key => nodes[key]
  }})
  for (const file of ['opening.js','pieces.js','app.js']) vm.runInContext(source(file), context)
  function click(...keys) {
    for (const key of keys) nodes[key].onclick({detail:0})
  }
  function drag(from, to) {
    nodes.board.onpointerdown({target:nodes[from], button:0, preventDefault(){}, pointerId:1})
    nodes.board.onpointerup({pointerId:1, clientX:to})
  }
  function arrow(key) { nodes.board.onkeydown({key,target:active,preventDefault(){}}) }
  return { nodes, click, drag, arrow, focused:() => active }
}

test('wrong line, hint, all six moves, completion, replay', () => {
  const {nodes, click} = load()
  click('d2','d4')
  assert.match(nodes.notice.textContent, /Different/)
  click('hint')
  assert.match(nodes.notice.textContent, /e2 → e4/)
  click('e2','e4','e7','e5','g1','f3','b8','c6','f1','c4','f8','c5')
  assert.match(nodes.notice.textContent, /Welcome/)
  assert.equal(nodes.hint.textContent,'Play again')
  click('hint')
  assert.match(nodes.notice.textContent, /1 of 6/)
  assert.equal(nodes.e2['aria-label'], 'e2, White pawn')
})

test('pointer release outside board, drag, arrow navigation, cancel and reset', () => {
  const {nodes, click, drag, arrow, focused} = load()
  drag('e2','outside')
  assert.match(nodes.notice.textContent, /1 of 6/)
  drag('e2','e4')
  assert.match(nodes.notice.textContent, /Black/)
  arrow('ArrowUp')
  assert.equal(focused(),nodes.e3)
  click('e7')
  arrow('Escape')
  assert.equal(nodes.e7['aria-pressed'],'false')
  click('reset')
  assert.match(nodes.notice.textContent, /1 of 6/)
})

test('undo rewinds one side, preserves hints and stops at the initial position', () => {
  const {nodes, click} = load()
  assert.equal(nodes.undo.disabled, true)
  click('hint','e2','e4','e7','e5','g1','undo')
  assert.equal(nodes.g1['aria-pressed'],'false')
  assert.equal(nodes.e4['aria-label'],'e4, White pawn')
  assert.equal(nodes.e7['aria-label'],'e7, Black pawn')
  assert.match(nodes.notice.textContent, /e7 → e5/)
  click('undo')
  assert.equal(nodes.undo.disabled, true)
  assert.match(nodes.notice.textContent, /e2 → e4/)
})

test('undo after completion reopens the final move', () => {
  const {nodes, click} = load()
  click('e2','e4','e7','e5','g1','f3','b8','c6','f1','c4','f8','c5','undo')
  assert.match(nodes.notice.textContent, /Black to play · 6 of 6/)
  assert.equal(nodes.reset.hidden, false)
  click('f8','c5')
  assert.match(nodes.notice.textContent, /Welcome/)
})
