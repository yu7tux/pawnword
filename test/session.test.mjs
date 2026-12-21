import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ChessSession, parseMove } from '@pawnword/chess'

function play(game, text) {
  for (const move of text.split(' ')) assert.ok(game.play(parseMove(move)), move)
}

test('two explicit boundaries, reset during repeat, no result or stored moves after exit', () => {
  const game = new ChessSession('custom',4)
  const initial = game.position
  const moves = 'e2e4 e7e5 g1f3 b8c6'
  play(game, moves)
  assert.equal(game.phase,'create')
  assert.equal(game.play(parseMove('f1c4')),false)
  assert.equal(game.confirm(),true)
  game.undo()
  assert.equal(game.position,initial)
  assert.equal(game.canRedo,false)
  play(game,'d2d4')
  assert.equal(game.hint,undefined)
  game.reset()
  play(game,moves)
  assert.equal(game.phase,'repeat')
  assert.equal(game.confirm(),true)
  assert.equal(game.phase,'match')
  game.end()
  assert.equal(game.phase,'ended')
  assert.equal(game.position,initial)
  assert.equal(game.count,0)
  assert.equal(game.confirm(),false)
  assert.equal(game.play(parseMove('e2e4')),false)
})

test('promotion choice is part of SEQUENCE', () => {
  const game = new ChessSession('custom',9)
  for (const piece of ['q','n']) {
    play(game,'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8'+piece)
    game.confirm()
  }
  assert.equal(game.phase,'mismatch')
})

test('guided line rejects a different legal move and can be replayed', () => {
  const game = new ChessSession('guided')
  assert.equal(game.play(parseMove('d2d4')),false)
  assert.equal(game.hint.move,'e2e4')
  play(game,'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5')
  assert.equal(game.phase,'welcome')
  assert.equal(game.canUndo,false)
  game.reset()
  assert.equal(game.hint.move,'e2e4')
})
