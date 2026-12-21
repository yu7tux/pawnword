import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '@pawnword/core'

const game = {
  start: () => 0,
  copy: action => ({ ...action }),
  apply: (sum, { n }) => n > 0 ? sum + n : undefined,
  equal: (a, b) => a.n === b.n
}

test('fixed length, snapshots, rejected actions and branching', () => {
  for (const size of [0, -1, 1.5, Infinity]) assert.throws(() => new Session(game, size))
  const session = new Session(game, 2)
  assert.equal(session.play({ n: -1 }), false)
  assert.equal(session.confirm(), false)
  const action = { n: 1 }
  session.play(action)
  action.n = 5
  session.play({ n: 4 })
  assert.equal(session.play(action), false)
  session.undo()
  assert.equal(session.position, 1)
  session.play({ n: 0 })
  session.redo()
  assert.equal(session.position, 5)
  session.undo()
  session.play({ n: 2 })
  assert.equal(session.canRedo, false)
  assert.equal(session.position, 3)
  session.confirm()
  session.undo()
  assert.equal(session.position, 0)
  assert.equal(session.count, 0)
  session.play(action)
  session.reset()
  assert.equal(session.canRedo, false)
  session.play({ n: 2 })
  session.play({ n: 1 })
  assert.equal(session.position, 3)
  assert.equal(session.phase, 'repeat')
  session.confirm()
  assert.equal(session.phase, 'mismatch')
  assert.equal(session.count, 0)
  assert.equal(session.play(action), false)
  session.end()
  assert.equal(session.phase, 'ended')
})
