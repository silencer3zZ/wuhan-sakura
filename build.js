import { execFileSync } from 'node:child_process'
import { readFileSync as read, existsSync } from 'node:fs'
import { writeFileSync } from 'node:fs'
const exe = 'D:/tree-build-tools/package/esbuild.exe'
const args = ['src/main.js', '--bundle', '--minify', '--outfile=.build.js', '--legal-comments=inline']
if (existsSync(exe)) execFileSync(exe, args)
else
  (await import('esbuild')).buildSync({
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: true,
    outfile: '.build.js',
    legalComments: 'inline',
  })
writeFileSync(
  'index.html',
  read('src/page.html', 'utf8')
    .replace('/*APP*/', () => read('.build.js', 'utf8').replaceAll('</script', '<\\/script'))
    .replace('<!--license-->', () => '<!--' + read('node_modules/three/LICENSE', 'utf8') + '-->'),
)
