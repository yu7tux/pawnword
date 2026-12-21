import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync, readdirSync, realpathSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { build } from 'esbuild-wasm'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { read, mit, bsd } from './review.mjs'
import { verifyNotice } from './policy.mjs'

const [archives,consumer] = process.argv.slice(2)
assert.ok(archives && consumer,'Pass the archive directory and a fresh consumer directory')
const cwd = resolve(consumer)
assert.ok(!cwd.startsWith(process.cwd()+sep), 'Use a consumer outside the checkout')
mkdirSync(cwd)
const packages = ['core','chess','web','cli']
const tarballs = packages.map(name => {
  const file = resolve(archives,'pawnword-'+name+'-0.1.0.tgz')
  const listing = execFileSync('tar',['-tf',file],{encoding:'utf8'}).trim().split(/\r?\n/)
  const files = ['package.json','README.md','dist/index.js','dist/index.d.ts','LICENSE','THIRD_PARTY_NOTICES']
  if (name === 'cli') files.push('bin.js')
  if (name === 'web') files.push('dist/board.js','dist/board.d.ts','dist/styles.js','dist/styles.d.ts','dist/pieces.js','dist/pieces.d.ts')
  assert.deepEqual(listing.sort(), files.map(f=>'package/'+f).sort())
  return file
})
assert.equal(readdirSync(archives).filter(f=>f.endsWith('.tgz')).length,4)
writeFileSync(join(cwd,'package.json'),JSON.stringify({name:'pawnword-consumer',private:true,type:'module'}))
const windows = process.platform === 'win32'
const run = (exe,args,input) => execFileSync(exe,args,{cwd,input,encoding:'utf8',timeout:120000})
const npm = (args,input) => windows ?
  run('cmd.exe',['/d','/s','/c','npm '+args.join(' ')],input) : run('npm',args,input)
for (const path of tarballs) assert.match(path,/^[\w.:\\/-]+$/)
console.log(npm(['install','--ignore-scripts','--no-audit','--no-fund',...tarballs]))
console.log(npm(['ls','--all','--omit=dev']))
for (const name of packages) {
  const dir = realpathSync(join(cwd,'node_modules','@pawnword',name))
  assert.ok(dir.startsWith(realpathSync(cwd)+sep))
  const manifest = read(join(dir,'package.json'))
  assert.doesNotMatch(manifest,/workspace:|link:|file:/)
  const pkg = JSON.parse(manifest)
  const readme = read(join(dir,'README.md'))
  assert.ok(readme.startsWith('# @pawnword/'+name+'\n'))
  assert.ok(readme.includes('npm install @pawnword/'+name))
  assert.equal(pkg.version,'0.1.0')
  assert.equal(pkg.name,'@pawnword/'+name)
  assert.equal(pkg.license,'MIT')
  assert.deepEqual(pkg.dependencies ?? {}, name === 'core' ? {} :
    name === 'chess' ? {'@pawnword/core':'0.1.0','chess.js':'1.4.0'} : {'@pawnword/chess':'0.1.0'})
  verifyNotice(read(join(dir,'LICENSE')),mit)
  if (name !== 'core') verifyNotice(read(join(dir,'THIRD_PARTY_NOTICES')),bsd)
  assert.doesNotMatch(read(join(dir,'dist','index.d.ts')), /chess\.js/)
}
verifyNotice(bsd,read(join(cwd,'node_modules','chess.js','LICENSE')))
const sample = `import { Session } from '@pawnword/core'
import { ChessSession, parseMove } from '@pawnword/chess'
import { Terminal } from '@pawnword/cli'
import '@pawnword/web'
const session = new Session<number, number>({
  start: () => 0, copy: n => n, apply: (sum,n) => sum+n, equal: (a,b) => a===b
}, 1)
for (let i=0;i<2;i++) { session.play(1); session.confirm() }
if (session.phase !== 'match') throw Error('core')
const game = new ChessSession('custom', 4)
const move = parseMove('e2e4')
if (!move || !game.play(move) || game.position.turn !== 'Black') throw Error('chess')
if (!new Terminal('guided').status().includes('e2e4')) throw Error('cli')`
writeFileSync(join(cwd,'example.ts'),sample)
run(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--strict','--target','ES2022',
  '--module','NodeNext','example.ts'])
run(process.execPath,['example.js'])
const output = npm(['exec','--offline','--','pawnword','guided'],'e2e4\ne7e5\ng1f3\nb8c6\nf1c4\nf8c5\n')
assert.match(output,/Welcome to Pawnword/)
const bundle = await build({absWorkingDir:cwd, stdin:{contents:"import '@pawnword/web'",resolveDir:cwd},
  bundle:true,write:false,format:'esm',target:'es2022',metafile:true})
assert.ok(Object.keys(bundle.metafile.inputs).every(p=>p.startsWith('node_modules/')||p==='<stdin>'))
const browser = await chromium.launch({executablePath:process.env.PAWNWORD_BROWSER})
try {
  const page = await browser.newPage({offline:true})
  await page.setContent('<pawnword-board mode="custom" length="4"></pawnword-board>')
  await page.addScriptTag({type:'module',content:bundle.outputFiles[0].text})
  await page.locator('[data-square=e2]').click({timeout:5000})
  await page.locator('[data-square=e4]').click()
  assert.match(await page.getByRole('status').innerText(),/1 \/ 4 · Black/)
} finally { await browser.close() }
console.log('Consumer passed: archives, dependencies, licenses, declarations, ESM, CLI and mounted board')
