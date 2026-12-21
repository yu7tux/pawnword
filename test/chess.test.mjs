import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ChessSession, parseMove } from '@pawnword/chess'

function line(moves) {
  const game = new ChessSession('custom', 16)
  for (const m of moves.split(' ')) assert.ok(game.play(parseMove(m)), m)
  return game
}

function restored(game, move) {
  const before = game.position
  assert.ok(game.play(parseMove(move)))
  const after = game.position
  game.undo()
  assert.deepEqual(game.position, before)
  assert.ok(game.canRedo)
  game.redo()
  assert.deepEqual(game.position, after)
  game.undo()
  assert.ok(game.play(parseMove(move)))
  return after.board
}

test('illegal moves preserve turn, board and history', () => {
  const game = new ChessSession()
  const initial = game.position
  for (const text of ['e2e5', 'e7e5', 'e2e4q']) assert.equal(game.play(parseMove(text)), false)
  assert.equal(game.position, initial)
  assert.equal(game.position.turn, 'White')
  assert.equal(game.count, 0)
  assert.equal(game.length, 6)
})

test('castle legally but never through an attacked f1', () => {
  const game = line('e2e4 e7e5 g1f3 b8c6 f1c4 f8c5')
  const board = restored(game, 'e1g1')
  assert.equal(board.g1, 'K')
  assert.equal(board.f1, 'R')
  const attacked = line('g2g3 d7d5 g1f3 c8h3 f1g2 h3g2 f3h4 g2h3')
  assert.equal(attacked.play(parseMove('e1g1')), false)
})

test('en passant and all promotion choices survive history navigation', () => {
  const game = line('e2e4 a7a6 e4e5 d7d5')
  const board = restored(game, 'e5d6')
  assert.equal(board.d5, undefined)
  assert.equal(board.d6, 'P')
  for (const piece of 'qrbn') {
    const promotion = line('a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2')
    assert.equal(promotion.play(parseMove('b7a8')), false)
    assert.equal(restored(promotion, 'b7a8' + piece).a8, piece.toUpperCase())
  }
})
