import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { scenarios } from './scenarios.mjs'

function run(lines, args = [], ending = '\n', code = 0) {
  const child = spawnSync(process.execPath, ['packages/cli/bin.js', ...args], {
    input: lines.join(ending), encoding: 'utf8', timeout: 5000
  })
  assert.equal(child.status, code, child.stderr)
  return child.stdout
}

for (const {name, steps, result, length, mode} of scenarios) {
  test('stdin ' + name, () => {
    for (const ending of ['\n', '\r\n']) {
      const output = run([mode === 'guided' ? '1' : '2', ...steps], ['--length', String(length)], ending)
      const last = output.trim().split(/\r?\n/).at(-1)
      assert.ok(last.startsWith({welcome:'Welcome',match:'Match!',mismatch:'Mismatch.',
        create:'create 0/6 · White',ended:'Goodbye.'}[result]), output)
      if (mode === 'custom') assert.doesNotMatch(output, /Try [a-h]\d|[a-h]\d[a-h]\d/)
      if (name === 'different') assert.match(output, /repeat 6\/6 · Type confirm\.\r?\nMismatch\./)
      if (name === 'end') assert.match(run([], ['custom']), /create 0\/6/)
    }
  })
}

test('help, malformed input, EOF, cancellation and promotion', () => {
  assert.match(run([], ['--help']), /promotion/)
  run([], ['--length', '0'], '\n', 2)
  assert.match(run(['help', 'bad', 'confirm', 'e2e5', 'e2e4'], ['custom']),
    /undo.*Invalid input.*Finish the entry.*Illegal move.*create 1\/6/s)
  assert.doesNotMatch(run(['cancel', 'e2e4'], ['custom']), /1\/6/)
  assert.match(run('a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7a8n'.split(' '),
    ['custom', '--length', '9']), /9\/9 · Type confirm/)
})
