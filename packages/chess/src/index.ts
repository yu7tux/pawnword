import { Chess } from 'chess.js'
import { Session, type Game } from '@pawnword/core'

export type Move = { from: string, to: string, promotion?: 'q' | 'r' | 'b' | 'n' }
export type Mode = 'guided' | 'custom'
export type Position = {
  readonly fen: string
  readonly turn: 'White' | 'Black'
  readonly board: Readonly<Record<string, string>>
  readonly check: boolean
  readonly blocked: boolean
}

export const opening = Object.freeze(['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5'])
const notation = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5']

export function parseMove(text: string): Move | undefined {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(text)) return
  return { from: text.slice(0, 2), to: text.slice(2, 4), promotion: text[4] as Move['promotion'] }
}

function snapshot(engine: Chess): Position {
  const board: Record<string, string> = {}
  for (const piece of engine.board().flat()) {
    if (piece) board[piece.square] = piece.color === 'w' ? piece.type.toUpperCase() : piece.type
  }
  return Object.freeze({
    fen: engine.fen({ forceEnpassantSquare: true }),
    turn: engine.turn() === 'w' ? 'White' : 'Black',
    board: Object.freeze(board),
    check: engine.inCheck(),
    blocked: engine.moves().length === 0
  })
}

const standard: Game<Position, Move> = {
  start: () => snapshot(new Chess()),
  copy: ({ from, to, promotion }) => ({ from, to, promotion }),
  equal: (a, b) => a.from === b.from && a.to === b.to && a.promotion === b.promotion,
  apply(position, move) {
    if (!/^[a-h][1-8]$/.test(move.from) || !/^[a-h][1-8]$/.test(move.to)) return
    const promotes = position.board[move.from]?.toLowerCase() === 'p' && /[18]$/.test(move.to)
    if (promotes !== (move.promotion !== undefined)) return
    const engine = new Chess(position.fen)
    try {
      engine.move(move)
    } catch {
      return
    }
    return snapshot(engine)
  }
}

/** Legal choices for one square, including each available promotion. */
export function legalMoves(position: Position, from: string): Move[] {
  if (!/^[a-h][1-8]$/.test(from)) return []
  return new Chess(position.fen).moves({verbose:true})
    .filter(move => move.from === from)
    .map(move => ({from, to:move.to, promotion:move.promotion as Move['promotion']}))
}

export class ChessSession {
  readonly #entry: Session<Position, Move>
  constructor(readonly mode: Mode = 'custom', length: number | 'open' = 6) {
    this.#entry = new Session(standard, mode === 'guided' ? opening.length : length)
  }

  get position() { return this.#entry.position }
  get moves() { return this.#entry.actions }
  get count() { return this.#entry.count }
  get length() { return this.#entry.length }
  get canUndo() { return this.phase !== 'welcome' && this.#entry.canUndo }
  get canRedo() { return this.#entry.canRedo }
  get canConfirm() { return this.mode === 'custom' && this.#entry.canConfirm }
  get phase() {
    if (this.mode === 'custom' || !this.#entry.active) return this.#entry.phase
    return this.#entry.canConfirm ? 'welcome' : 'guided'
  }
  get hint() {
    if (this.phase === 'guided') return { move: opening[this.count], notation: notation[this.count] }
  }

  play(move: Move) {
    if (this.hint && !standard.equal(move, parseMove(this.hint.move)!)) return false
    return this.#entry.play(move)
  }
  undo() { if (this.phase !== 'welcome') this.#entry.undo() }
  redo() { this.#entry.redo() }
  reset() { this.#entry.reset() }
  confirm() { return this.canConfirm && this.#entry.confirm() }
  checkAttempt() { return this.#entry.checkAttempt() }
  end() { this.#entry.end() }
}
