import { legalMoves, type Move, type Position } from '@pawnword/chess'
import { piece } from './pieces.js'

const squares = Array.from({length:64}, (_, i) => 'abcdefgh'[i%8] + (8 - (i >> 3)))
export const names: Record<string,string> = {p:'pawn',r:'rook',n:'knight',b:'bishop',k:'king',q:'queen'}

type View = {
  selected: string
  cursor: string
  disabled: boolean
  hint?: string
  last?: Move
  destinations?: boolean
}

/** Shared board view. The host owns its session and controls. */
export class ChessBoard {
  readonly #buttons: HTMLButtonElement[]

  constructor(element: HTMLElement) {
    this.#buttons = squares.map(square => {
      const button = element.ownerDocument.createElement('button')
      button.type = 'button'
      button.dataset.square = square
      return button
    })
    element.replaceChildren(...this.#buttons)
  }
  cell(square: string) { return this.#buttons[squares.indexOf(square)] }

  navigate(square: string, event: KeyboardEvent) {
    const i = squares.indexOf(square)
    const next = new Map([['ArrowUp',i-8],['ArrowDown',i+8],
      ['ArrowLeft',i%8 ? i-1 : i],['ArrowRight',i%8===7 ? i : i+1]]).get(event.key)
    if (next === undefined) return square
    event.preventDefault()
    const target = squares[next] ?? square
    this.cell(square).tabIndex = -1
    this.cell(target).tabIndex = 0
    this.cell(target).focus()
    return target
  }

  render(position: Position, view: View) {
    const { selected, cursor, disabled, hint, last } = view
    const legal = view.destinations && selected ? legalMoves(position,selected).map(m => m.to) : []
    this.#buttons.forEach((button,i) => {
      const s = squares[i], v = position.board[s]
      const side = v ? (v === v.toUpperCase() ? 'White ' : 'Black ') + names[v.toLowerCase()] : 'empty'
      button.setAttribute('aria-label',s+', '+side)
      button.setAttribute('aria-pressed',String(selected === s))
      button.className = (i+(i>>3))%2 ? 'dark' : ''
      if (last && (last.from === s || last.to === s)) button.classList.add('last')
      if (hint?.includes(s)) button.classList.add('hint')
      if (hint?.endsWith(s)) button.classList.add('target')
      if (legal.includes(s) && (!hint || hint === selected+s)) button.classList.add('legal')
      button.disabled = disabled
      button.tabIndex = s === cursor ? 0 : -1
      if (button.dataset.drawn !== (v || '-')) {
        button.dataset.drawn = v || '-'
        button.innerHTML = (v ? piece(v) : '') + (i%8 ? '' : '<i>'+s[1]+'</i>') +
          (i<56 ? '' : '<i class="file">'+s[0]+'</i>')
      }
    })
  }
}
