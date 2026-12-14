import { lightImage } from './tools/atlas.js'
import { build } from 'esbuild'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
const input = async (path) => readFile(path, 'utf8')
const images = { bakedMap: 'data:image/png;base64,' + lightImage().toString('base64') }
for (const name of await readdir('src/maps')) {
  if (!name.endsWith('.webp')) continue
  images[name.slice(0, -5) + 'Map'] =
    'data:image/webp;base64,' + (await readFile('src/maps/' + name)).toString('base64')
}
const result = await build({
  entryPoints: ['src/app.js'],
  define: { BUNDLED_MAPS: JSON.stringify(images) },
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  target: ['safari16', 'chrome110', 'firefox111'],
  legalComments: 'inline',
  charset: 'utf8',
})
const code = result.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script')
const html = (await input('src/template.html'))
  .replace('/*styles*/', await input('src/style.css'))
  .replace('/*bundle*/', () => code)
const license = await input('node_modules/three/LICENSE')
await mkdir('docs', { recursive: true })
const output = html + '\n<!--\n' + license + '\n-->\n'
await writeFile('docs/index.html', output)
await writeFile('docs/.nojekyll', '')
console.log('Готово: docs/index.html,', Math.ceil(Buffer.byteLength(output) / 1024), 'КиБ')
