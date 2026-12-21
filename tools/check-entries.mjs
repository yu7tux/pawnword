import assert from 'node:assert/strict'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const consumer = fileURLToPath(import.meta.url)
const options = { moduleResolution: ts.ModuleResolutionKind.NodeNext }

for (const folder of ['core', 'chess', 'web', 'cli']) {
  const name = '@pawnword/' + folder
  const entry = 'packages/' + folder + '/dist/index'
  const js = fileURLToPath(import.meta.resolve(name))
  assert.equal(realpathSync(js), realpathSync(entry + '.js'), name + ' JavaScript entry')
  await import(name)

  const { resolvedModule } = ts.resolveModuleName(name, consumer, options, ts.sys)
  assert.ok(resolvedModule, name + ' types not found')
  assert.equal(realpathSync(resolvedModule.resolvedFileName), realpathSync(entry + '.d.ts'),
    name + ' declaration entry')
  console.log(name + ' loads and resolves its declarations')
}
