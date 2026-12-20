const { line, position, play } = Opening
const el = id => document.getElementById(id)
const board = el('board')
const cells = {}
const names = { P:'pawn', R:'rook', N:'knight', B:'bishop', Q:'queen', K:'king' }
const files = 'abcdefgh'
let step = 0
let selected = null
let hints = false
let drag = null

el('logo').innerHTML = piece('p')
for (let rank = 8; rank >= 1; --rank) {
  for (const [i, file] of Array.from(files).entries()) {
    const key = file + rank
    const cell = document.createElement('button')
    cell.className = 'cell' + ((i + rank) % 2 ? ' dark' : '')
    cell.dataset.key = key
    cell.tabIndex = key === 'e2' ? 0 : -1
    cell.onclick = event => { if (event.detail === 0) select(key) }
    cells[key] = cell
    board.append(cell)
  }
}

function side(p) {
  return p === p.toUpperCase() ? 'White' : 'Black'
}

function render(error) {
  const squares = position(step)
  const move = line[step]
  for (const [key, cell] of Object.entries(cells)) {
    const p = squares[key]
    const description = p ? side(p) + ' ' + names[p.toUpperCase()] : 'empty'
    cell.setAttribute('aria-label', key + ', ' + description)
    cell.setAttribute('aria-pressed', String(key === selected))
    cell.classList.toggle('selected', key === selected)
    cell.classList.toggle('from', Boolean(hints && move && move[0] === key))
    cell.classList.toggle('to', Boolean(hints && move && move[1] === key))
    cell.innerHTML = (p ? piece(p) : '') +
      (key[0] === 'a' ? '<span class="coord rank">' + key[1] + '</span>' : '') +
      (key[1] === '1' ? '<span class="coord file">' + key[0] + '</span>' : '')
  }
  const token = i => '<b class="' + (i === step ? 'next' : '') + '">' +
    (i < step ? line[i][2] : '·') + '</b>'
  el('progress').innerHTML = [0,2,4].map(i => '<div class="pair"><small>' +
    (i / 2 + 1) + '.</small>' + token(i) + token(i + 1) + '</div>').join('')
  const turn = step % 2 ? 'Black' : 'White'
  const prompt = !move ? 'Welcome in. You played the Giuoco Piano!' :
    turn + ' to play' + (hints ? ' · ' + move[0] + ' → ' + move[1] :
      selected ? ' · ' + selected + ' selected' : ' · ' + (step + 1) + ' of 6')
  el('notice').className = error ? 'error' : ''
  el('notice').textContent = error ? 'Different opening. Try again.' : prompt
  el('hint').setAttribute('aria-pressed', String(hints && !!move))
  el('hint').textContent = !move ? 'Play again' : hints ? 'Hide hints' : 'Forgot your opening?'
  el('undo').disabled = step === 0
  el('reset').hidden = !move
  el('intro').textContent = move ?
    'Play the first three moves for both sides to enter the demo. Drag a piece or select two squares.' :
    'Demo unlocked. Your bishop and its rival are eyeing the weakest pawns on the board. Enjoy the quiet while it lasts.'
}

function select(key) {
  if (!line[step]) return
  const p = position(step)[key]
  if (key === selected) selected = null
  else if (p && side(p) === (step % 2 ? 'Black' : 'White')) selected = key
  else if (selected) {
    const next = play(step, selected, key)
    selected = null
    if (next === step) return render(true)
    step = next
  }
  render()
}

function focusSquare(key) {
  board.querySelector('[tabindex="0"]').tabIndex = -1
  cells[key].tabIndex = 0
  cells[key].focus({preventScroll:true})
}

board.onkeydown = event => {
  if (event.key === 'Escape') {
    cancelDrag()
    selected = null
    render()
    return
  }
  const delta = {ArrowUp:[0,1], ArrowDown:[0,-1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[event.key]
  if (!delta) return
  event.preventDefault()
  const [file, rank] = event.target.dataset.key
  const key = files[files.indexOf(file) + delta[0]] + String(Number(rank) + delta[1])
  if (cells[key]) focusSquare(key)
}

function cancelDrag() {
  el('ghost')?.remove()
  drag = null
}

board.onpointerdown = event => {
  const cell = event.target.closest('.cell')
  if (!cell || drag || event.button !== 0 || !line[step]) return
  event.preventDefault()
  focusSquare(cell.dataset.key)
  board.setPointerCapture(event.pointerId)
  drag = { id:event.pointerId, cell, x:event.clientX, y:event.clientY }
}

board.onpointermove = event => {
  if (drag?.id !== event.pointerId) return
  let ghost = el('ghost')
  if (!ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) {
    const svg = drag.cell.querySelector('svg')
    if (!svg) return
    ghost = svg.cloneNode(true)
    ghost.id = 'ghost'
    ghost.style.width = drag.cell.offsetWidth + 'px'
    document.body.append(ghost)
  }
  if (ghost) {
    ghost.style.left = event.clientX + 'px'
    ghost.style.top = event.clientY + 'px'
  }
}

board.onpointerup = event => {
  if (drag?.id !== event.pointerId) return
  const from = drag.cell.dataset.key
  const to = document.elementFromPoint(event.clientX, event.clientY)?.closest('.cell')?.dataset.key
  cancelDrag()
  if (!to) return
  if (from !== to) {
    const p = position(step)[from]
    if (!p || side(p) !== (step % 2 ? 'Black' : 'White')) return
    selected = from
  }
  select(to)
}
board.onpointercancel = board.onlostpointercapture = event => {
  if (event.pointerId === drag?.id) cancelDrag()
}

function reset() {
  cancelDrag()
  step = 0
  selected = null
  hints = false
  render()
}

el('undo').onclick = () => {
  if (step === 0) return
  cancelDrag()
  selected = null
  step -= 1
  render()
}

el('reset').onclick = reset
el('hint').onclick = () => {
  if (!line[step]) return reset()
  hints = !hints
  render()
}
render()
