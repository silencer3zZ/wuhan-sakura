import { execFileSync } from 'node:child_process'
import { readFileSync as read, existsSync, writeFileSync } from 'node:fs'
const exe = 'D:/tree-build-tools/package/esbuild.exe'
async function bundle(source, out) {
  const args = [
    source,
    '--bundle',
    '--minify',
    '--target=es2020',
    '--outfile=' + out,
    '--loader:.worker=text',
    '--legal-comments=inline',
  ]
  if (existsSync(exe)) execFileSync(exe, args)
  else
    (await import('esbuild')).buildSync({
      entryPoints: [source],
      bundle: true,
      minify: true,
      target: 'es2020',
      outfile: out,
      loader: { '.worker': 'text' },
      legalComments: 'inline',
    })
}
await bundle('src/print-worker.js', '.prints.worker')
await bundle('src/main.js', '.build.js')
writeFileSync(
  'index.html',
  read('src/page.html', 'utf8')
    .replace('PREVIEW_IMAGE', read('src/preview.jpg').toString('base64'))
    .replace('/*APP*/', () => read('.build.js', 'utf8').replaceAll('</script', '<\\/script'))
    .replace('<!--license-->', () => '<!--' + read('node_modules/three/LICENSE', 'utf8') + '-->'),
)
