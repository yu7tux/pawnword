import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inventory, notices, verifyNotice } from '../tools/policy.mjs'

function fixture(license, version = 1) {
  const child = 'child@'+version
  const lock = {
    importers:{ '.':{dependencies:{direct:{version:'1'}}} },
    packages:{'direct@1':{},[child]:{}},
    snapshots:{'direct@1':{dependencies:{child:String(version)}},[child]:{}}
  }
  return inventory(lock, (_, name) => ({license:name==='direct'?'MIT':license, text:'license of '+name}))
}

test('reject missing transitive license with path', () => {
  const row = fixture(undefined)[1]
  assert.equal(row.path,'. > direct@1 > child@1')
  assert.equal(row.outcome,'reject')
})
test('ISC upgrade to MPL needs individual review', () => {
  assert.equal(fixture('ISC')[1].outcome,'accept')
  assert.equal(fixture('MPL-2.0',2)[1].outcome,'review')
})
test('choose MIT for dual licensing and retain its text', () => {
  const rows = fixture('MIT OR GPL-3.0-only')
  assert.equal(rows[1].outcome,'accept MIT')
  assert.match(notices(rows),/license of child/)
})
test('minification must preserve BSD text', () => {
  const expected = notices(fixture('BSD-2-Clause'))
  assert.throws(()=>verifyNotice(expected.slice(0,-2),expected))
  verifyNotice('minified '+expected,expected)
})
test('review development tools but omit unshipped tools from notices', () => {
  const rows = fixture('MIT')
  rows[1].dev = true
  assert.equal(rows.length,2)
  assert.doesNotMatch(notices(rows),/child/)
})
