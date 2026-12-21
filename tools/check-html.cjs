const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

const read = path => readFileSync(path, 'utf8')
const html = read('index.html')
const license = read('LICENSE').trimEnd()
assert.ok(license.startsWith('MIT License') && html.includes('<!--\n' + license + '\n-->'),
  'Missing full MIT notice')

for (const file of ['styles.css', 'opening.js', 'pieces.js', 'app.js']) {
  const content = read('src/' + file)
  const tag = file.endsWith('.css') ? 'style' : 'script'
  assert.ok(content.trim() && html.includes(`<${tag}>${content}</${tag}>`),
    'Missing inline asset: ' + file)
}
console.log('index.html contains the MIT notice and all four inline assets')
