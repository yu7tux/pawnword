import assert from 'node:assert/strict'
import test from 'node:test'
import { ChessSession, parseMove, legalMoves } from '@pawnword/chess'
import { complexity } from '../demo/complexity.mjs'

test('open creation locks just the chosen prefix, repeated checks clear only the attempt', () => {
  const game = new ChessSession('custom','open')
  const start = game.position
  const play = code => game.play(parseMove(code))
  assert.equal(game.confirm(),false)
  assert.equal(game.canConfirm,false)
  assert.ok(play('e2e4'))
  assert.ok(game.canConfirm)
  assert.ok(play('e7e5'))
  game.undo()
  const moves = game.moves
  assert.equal(moves.length,1)
  moves[0].to='e3'
  assert.ok(game.confirm())
  assert.equal(game.length,1)
  assert.equal(game.checkAttempt(),undefined)
  for (const code of ['d2d4','e2e4','e2e4']) {
    assert.deepEqual(game.moves,[])
    assert.equal(game.position,start)
    assert.ok(!game.canRedo && !game.canUndo)
    assert.ok(play(code))
    assert.equal(play('e7e5'),false)
    assert.equal(game.checkAttempt(),code==='e2e4')
  }
  game.end()
  assert.equal(game.phase,'ended')
  assert.equal(play('e2e4'),false)
  assert.deepEqual(game.moves,[])
})

test('legal options and promotion choice are part of the ordered login', () => {
  const game = new ChessSession('custom','open')
  const line = 'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2'.split(' ')
  assert.deepEqual(legalMoves(game.position,'e2').map(m=>m.to).sort(),['e3','e4'])
  assert.deepEqual(legalMoves(game.position,'a9'),[])
  for (const move of ['b7a8n','b7a8q','b7a8n']) {
    for (const code of line) assert.ok(game.play(parseMove(code)))
    assert.deepEqual(legalMoves(game.position,'b7').filter(m=>m.to==='a8').map(m=>m.promotion).sort(),['b','n','q','r'])
    assert.ok(!game.play(parseMove('b7a8')))
    assert.ok(game.play(parseMove(move)))
    if (game.phase==='create') assert.ok(game.confirm())
    else assert.equal(game.checkAttempt(),move==='b7a8n')
  }
})

test('standard chess counts, rounded bits, fixed format and exact BigInt products at every depth', () => {
  assert.deepEqual(complexity(0),{count:1n,bits:'0.00'})
  assert.equal(complexity(16),undefined)
  const expected = [
    [20n,'4.32','k',26n],
    [400n,'8.64','K7',520n],
    [8902n,'13.12','km7',6760n],
    [197281n,'17.59','kmz7',175760n],
    [4865609n,'22.21','kmzp7',4569760n],
    [119060324n,'26.83','kmzpa7',118813760n],
    [3195901860n,'31.57','kmzpaq7',3089157760n],
    [84998978956n,'36.31','kmzpaqt7',80318101760n],
    [2439530234167n,'41.15','kmzpaqtr7',2088270645760n],
    [69352859712417n,'45.98','kmzpaqt7392',80318101760000n],
    [2097651003696806n,'50.90','kmzpaqtr7392',2088270645760000n],
    [62854969236701747n,'55.80','kmzpaqtrv7392',54295036789760000n],
    [1981066775000396239n,'60.78','kmzpaqtrvhsbx',2481152873203736576n],
    [61885021521585529237n,'65.75','kmzpaqtrvhsbxj',64509974703297150976n],
    [2015099950053364471960n,'70.77','kmzpaqtrvhsbxjf',1677259342285725925376n]
  ]
  expected.forEach(([count,bits,example,combinations],i) => {
    const row = complexity(i+1)
    assert.deepEqual([row.count,row.bits,row.example,row.combinations],[count,bits,example,combinations])
    const {alphabet,letters,digits} = row
    assert.equal(alphabet,i===1 ? 52 : 26)
    assert.match(example,new RegExp('^'+(alphabet===26?'[a-z]':'[a-zA-Z]')+'{'+letters+'}[0-9]{'+digits+'}$'))
    assert.equal(combinations,BigInt(alphabet)**BigInt(letters)*10n**BigInt(digits))
    assert.equal(row.pattern.includes('digit'),!!digits)
  })
})
