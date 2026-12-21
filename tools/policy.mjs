import assert from 'node:assert/strict'

export function decision(license) {
  if (!license || /unknown|unlicensed|noncommercial|\bNC\b/i.test(license)) return 'reject'
  if (license === 'MIT OR GPL-3.0-only') return 'accept MIT'
  if (['MIT','ISC','Apache-2.0','BSD-2-Clause','BSD-3-Clause'].includes(license)) return 'accept'
  return 'review'
}

export function inventory(lock, installed) {
  const seen = new Set()
  const rows = []
  function visit(parent, dependencies, path, dev) {
    for (const [name, entry] of Object.entries(dependencies ?? {})) {
      const version = entry.version ?? entry
      if (version.startsWith('link:')) continue
      const key = name + '@' + version
      assert.ok(lock.packages[key], 'Missing lock entry ' + key)
      const chain = path.concat(key)
      const item = installed(parent, name, key)
      const outcome = decision(item.license)
      rows.push({...item, key, dev, path:chain.join(' > '), outcome})
      seen.add(key)
      if (path.includes(key)) continue
      const snapshot = lock.snapshots[key]
      visit(item.dir, snapshot.dependencies, chain, dev)
      visit(item.dir, snapshot.optionalDependencies, chain, dev)
    }
  }
  for (const [dir, importer] of Object.entries(lock.importers)) {
    visit(dir, importer.dependencies, [dir], false)
    visit(dir, importer.optionalDependencies, [dir], false)
    visit(dir, importer.devDependencies, [dir], true)
  }
  assert.deepEqual([...seen].sort(), Object.keys(lock.packages).sort(), 'Unreviewed lock entries')
  return rows
}

export function notices(rows) {
  return rows.filter(row => !row.dev).map(row =>
    row.key + ' (' + row.license + ')\n\n' + row.text.trim()).join('\n\n')
}

export function verifyNotice(content, expected) {
  assert.ok(expected.trim() && content.includes(expected.trim()), 'Missing complete notice')
}
