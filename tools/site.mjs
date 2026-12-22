import { build, version } from 'esbuild-wasm'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { read, bsd, mit, rows } from './review.mjs'
import { verifyNotice } from './policy.mjs'

const bundle = await build({
  entryPoints:['demo/app.js'], bundle:true, write:false, minify:true,
  target:'es2022', format:'esm', metafile:true, legalComments:'none'
})
const inputs = Object.keys(bundle.metafile.inputs)
assert.ok(inputs.some(path => path.includes('chess.js/')))
for (const path of inputs) assert.match(path,/^(demo\/(app\.js|complexity\.mjs)$|packages\/(web|core|chess)\/dist\/|.*node_modules\/chess\.js\/)/)
const script = bundle.outputFiles[0].text
assert.ok(script.trim() && !/<\/script/i.test(script))
const bundler = rows.find(row => row.key === 'esbuild-wasm@' + version)
assert.ok(bundler?.text.trim(), 'Missing reviewed license for esbuild-wasm@' + version)
const helperNotice = bundler.key + ' (' + bundler.license + ')\n\n' + bundler.text.trim()
const licenses = mit + '\n\n' + bsd + '\n\n' + helperNotice
const page = read('demo/page.html').replace('/* bundle */', () => script)
  .replace('<!-- notices -->', () => licenses)
mkdirSync('site', {recursive:true})
for (const path of ['site/index.html','pawnword.html']) {
  writeFileSync(path,page)
  const output = read(path)
  assert.equal(output,page)
  assert.match(output,/<style>\s*[^<\s]/)
  assert.ok(output.includes('<script type="module">'+script+'</script>'))
  assert.doesNotMatch(output,/<(?:script|link|img)\b[^>]+(?:src|href)=/i)
  verifyNotice(output,licenses)
  verifyNotice(output,helperNotice)
  console.log(path, Buffer.byteLength(output),'bytes, inline bundle and licenses verified')
}
writeFileSync('THIRD_PARTY_NOTICES',bsd+'\n')
for (const name of ['core','web','chess','cli']) {
  const dir = 'packages/'+name+'/'
  writeFileSync(dir+'LICENSE',mit+'\n')
  writeFileSync(dir+'THIRD_PARTY_NOTICES',name === 'core' ?
    'No third-party runtime dependencies.\n' :
    'Installed separately through @pawnword/chess.\n\n'+bsd+'\n')
}
