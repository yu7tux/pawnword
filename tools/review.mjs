import { createRequire } from 'node:module'
import { existsSync, readFileSync, realpathSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { parse } from 'yaml'
import { inventory, notices } from './policy.mjs'

export const read = path => readFileSync(path, 'utf8').replaceAll('\r','')
const lock = parse(read('pnpm-lock.yaml'))
const reviews = JSON.parse(read('tools/reviewed.json'))
export const mit = read('LICENSE').trim()
export const rows = inventory(lock, (parent,name,key) => {
  const paths = createRequire(realpathSync(join(parent,'package.json'))).resolve.paths(name)
  const dir = realpathSync(paths.map(base => join(base,name)).find(path => existsSync(join(path,'package.json'))))
  const pkg = JSON.parse(read(join(dir,'package.json')))
  assert.equal(pkg.name+'@'+pkg.version,key)
  const files = readdirSync(dir).filter(f => /^(license|notice|thirdparty)/i.test(f)).sort()
  const evidence = Object.fromEntries(files.map(f => [f,
    createHash('sha256').update(read(join(dir,f))).digest('hex')]))
  const license = pkg.license
  const file = files.find(f => /^license/i.test(f))
  return { dir, license, evidence, text:file ? read(join(dir,file)) : '' }
})
for (const {path, dev, key, license, evidence, outcome, text} of rows) {
  console.log(path, dev ? 'dev' : 'runtime', license, Object.keys(evidence).join(', '), outcome)
  assert.ok(outcome.startsWith('accept') && text.trim(), 'Review required for '+path)
  assert.deepEqual({license,evidence}, reviews[key], 'Unreviewed version or license change at '+path)
}
assert.deepEqual(rows.filter(r=>!r.dev).map(r=>r.key), ['chess.js@1.4.0'])
export const bsd = notices(rows)
