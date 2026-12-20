// Run the same checks locally and on the private runner. No package install.
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const run = (...args) => execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit' })

console.log('Pawnword checks', process.version, process.platform, process.arch)
run('--test')
run('build.js')
const html = read('index.html')
assert.ok(html.includes(read('LICENSE').trimEnd()), 'Missing license notice')
for (const name of ['opening.js', 'pieces.js', 'app.js', 'styles.css']) {
  assert.ok(html.includes(read('src/' + name)), 'Missing embedded file ' + name)
}
console.log('Verified standalone HTML and license notice')
