import { ChessSession, legalMoves, type Mode, type Move } from '@pawnword/chess'
import { ChessBoard, names } from './board.js'
export { ChessBoard } from './board.js'
import { styles } from './styles.js'

const results = {welcome:'Welcome to Pawnword!', match:'A perfect match!', mismatch:'Different openings.'}
const template = `<style>${styles}</style>
<main><section>
  <small></small><h1></h1><p></p>
  <div id="menu">
    <button class="primary" id="guided">Try Pawnword <b aria-hidden="true">→</b></button>
    <button class="choice" id="custom">Create your own Pawnword <b aria-hidden="true">+</b></button>
  </div>
  <meter min="0" aria-label="Moves entered"></meter>
  <div role="status" aria-atomic="true" id="status"></div>
  <div id="promotion" role="group" aria-label="Promote pawn" class="controls">
    ${['q','r','b','n'].map(p => '<button data-piece="'+p+'">'+names[p]+'</button>').join('')}
    <button id="cancel">Cancel</button>
  </div>
  <div id="edit">
    <div class="controls"><button id="undo">↶ Undo</button><button id="redo">↷ Redo</button>
    <button id="reset">Reset</button></div>
    <button id="confirm" class="primary">Confirm <b aria-hidden="true">→</b></button>
  </div>
  <button id="again" class="primary">Play again <b aria-hidden="true">↻</b></button>
  <button id="back">Start over</button>
</section>
<aside><div class="frame"><div class="board" role="group" aria-label="Chessboard, White at the bottom" aria-describedby="keys">
</div></div><div id="keys"></div></aside></main>`

export function registerPawnword() {
  if (customElements.get('pawnword-board')) return
  customElements.define('pawnword-board', class extends HTMLElement {
    #root = this.attachShadow({ mode:'open' })
    #board: ChessBoard
    #game?: ChessSession
    #selected = ''
    #promotion?: Move
    #cursor = 'e2'
    #get<T extends HTMLElement = HTMLButtonElement>(selector: string) {
      return this.#root.querySelector<T>(selector)!
    }

    constructor() {
      super()
      this.#root.innerHTML = template
      this.#board = new ChessBoard(this.#get('.board'))
      this.#root.addEventListener('click', event => {
        const button = (event.target as Element).closest('button')
        if (!button || button.disabled) return
        const {square, piece} = button.dataset
        if (square) this.#select(square)
        else if (piece && this.#promotion) {
          this.#play({...this.#promotion, promotion:piece as Move['promotion']})
        } else this.#control(button.id)
      })
      this.#root.addEventListener('keydown', event => this.#key(event as KeyboardEvent))
    }

    connectedCallback() {
      const mode = this.getAttribute('mode')
      this.#start(mode === 'guided' || mode === 'custom' ? mode : undefined, false)
    }
    disconnectedCallback() { this.#start(undefined, false) }

    #start(mode?: Mode, focus = true) {
      this.#game?.end()
      const length = Number(this.getAttribute('length') ?? 6)
      this.#game = mode ? new ChessSession(mode, Number.isSafeInteger(length) && length > 0 ? length : 6) : undefined
      this.#cursor = 'e2'
      this.#clear()
      this.#render()
      if (focus) mode ? this.#focus() : this.#get('#guided').focus()
    }
    #clear() {
      this.#selected = ''
      this.#promotion = undefined
    }
    #focus() { this.#get('[data-square="'+this.#cursor+'"]').focus({preventScroll:true}) }
    #control(id: string) {
      const game = this.#game
      if (id === 'guided' || id === 'custom') return this.#start(id)
      if (!game) return
      if (id === 'back') return this.#start()
      if (id === 'again') return this.#start(game.mode)
      if (id === 'undo' || id === 'redo' || id === 'reset') game[id]()
      if (id === 'confirm') game.confirm()
      if (id === 'reset' || id === 'confirm') this.#cursor = 'e2'
      this.#clear()
      this.#update()
    }
    #key(event: KeyboardEvent) {
      if (event.key === 'Escape' && (this.#selected || this.#promotion)) {
        this.#control('cancel')
        return
      }
      const square = (event.target as HTMLElement).dataset.square
      if (!square) return
      this.#cursor = this.#board.navigate(square,event)
    }

    #select(to: string) {
      const game = this.#game!
      this.#cursor = to
      const from = this.#selected
      const target = game.position.board[to]
      if (from === to) return this.#control('cancel')
      if (target && (target === target.toUpperCase()) === (game.position.turn === 'White')) {
        this.#selected = to
        this.#render(to + ' selected. Choose a destination.')
      } else if (!from) this.#render('Select a piece of your color first.')
      else if (legalMoves(game.position, from).some(move => move.to === to && move.promotion)) {
        this.#promotion = {from, to}
        this.#render('Choose a promotion.')
        this.#get('[data-piece]').focus()
      } else this.#play({from, to})
    }
    #play(move: Move) {
      this.#clear()
      const ok = this.#game!.play(move)
      this.#update(ok ? '' : this.#game!.hint ? 'Follow the highlighted move.' : 'Illegal move. Try again.')
    }
    #update(message = '') {
      this.#render(message)
      const {phase, canConfirm} = this.#game!
      if (phase === 'welcome' || phase === 'match' || phase === 'mismatch') {
        this.#get('#again').focus()
        this.dispatchEvent(new CustomEvent('pawnword-complete', {
          detail:{result:phase}, bubbles:true, composed:true
        }))
      } else if (canConfirm) this.#get('#confirm').focus()
      else this.#focus()
    }

    #render(message = '') {
      const game = this.#game
      const {position, phase, hint, count, length} = game ?? new ChessSession()
      const done = phase === 'welcome' || phase === 'match' || phase === 'mismatch'
      const editing = !!game && !done && !this.#promotion
      this.#get('#menu').hidden = !!game
      this.#get('#edit').hidden = !editing
      this.#get('#promotion').hidden = !this.#promotion
      this.#get('#again').hidden = !done
      this.#get('#back').hidden = !game
      this.#get('#undo').disabled = !game?.canUndo
      this.#get('#redo').disabled = !game?.canRedo
      this.#get('#confirm').hidden = game?.mode !== 'custom'
      this.#get('#confirm').disabled = !game?.canConfirm
      const meter = this.#get<HTMLMeterElement>('meter')
      meter.hidden = !game || done
      meter.max = length
      meter.value = count
      this.#get('small').textContent = !game ? 'A chess memory game' : game.mode === 'guided' ?
        'Giuoco Piano' : phase === 'repeat' ? 'Your opening · 2 of 2' : done ? 'Your result' : 'Your opening · 1 of 2'
      this.#get('h1').innerHTML = !game ? 'Your password<br>is <em>your opening.</em>' : done ?
        results[phase] : hint ? 'Play both sides.' : phase === 'repeat' ? 'Once more.' : 'Make it yours.'
      this.#get('p').textContent = !game ? 'Follow a classic opening or invent one of your own. Can you play it twice from memory?' :
        phase === 'welcome' ? 'Six moves, two bishops in play. Ready to make your own?' :
        phase === 'match' ? 'You played every move in the same order.' :
        phase === 'mismatch' ? 'The moves or their order changed. Give it another go.' :
        game.mode === 'guided' && hint?.move === 'g1f3' ? 'Follow the gold squares. N means knight. K is reserved for king.' :
        hint ? 'Follow the gold squares. Select the piece, then its destination.' :
        phase === 'repeat' ? 'Repeat the same moves in order, then confirm.' :
        'Play both colors. Each turn counts as one move. Confirm when you reach ' + length + '.'
      const status = this.#get('#status')
      status.hidden = !game
      const turn = game?.canConfirm ? 'Ready to confirm.' : position.blocked ?
        'No legal moves. Undo or reset.' : position.turn + ' to move.' + (position.check ? ' Check!' : '')
      status.textContent = done ? results[phase] : `${count} / ${length} · ${turn} ${message}` +
        (hint ? ` ${hint.move.slice(0,2)} → ${hint.move.slice(2)} (${hint.notation})` : '')
      this.#get('#keys').textContent = game && !done ? 'Arrow keys to move · Enter to select · Esc to cancel' : 'White plays from the bottom'
      this.#board.render(position, {selected:this.#selected, cursor:this.#cursor,
        disabled:!editing || !!game?.canConfirm, hint:hint?.move})
    }
  })
}

if (typeof customElements !== 'undefined') registerPawnword()
