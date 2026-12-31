// Keep editable files separate and export a portable homepage.
const fs = require('node:fs')
const vm = require('node:vm')
process.chdir(__dirname)
const read = path => fs.readFileSync(path, 'utf8')
const css = ['style.css', 'mobile.css', 'new-year.css'].map(read).join('\n')
const js = ['field.js', 'main.js'].map(read).join('\n')

const themeIds = ['mono', 'endfield', 'arknights', 'delta', 'nier']
const themeFiles = (theme, filename) => read(`new-year-themes/${theme}/${filename}`)
// Match the homepage's shared defaults inside each isolated scene.
const sceneDefaults = `*{box-sizing:border-box;font-weight:300;font-style:normal}
h1,p{margin:0}
a{color:inherit;text-decoration:none;font:inherit;touch-action:manipulation}
[hidden]{display:none!important}
svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.25;flex:none}
:focus-visible{outline:1px dashed currentColor;outline-offset:3px}`
const templates = themeIds.map(theme => `<template id="new-year-theme-${theme}">
<style>
${sceneDefaults}
${themeFiles(theme, 'new-year.css')}
</style>
${themeFiles(theme, 'new-year.html.txt')}
</template>`).join('\n')
const eventHtml = read('new-year.html.txt').replace('<!-- new-year-theme-templates -->', () => templates)
const eventJs = [...themeIds.map(theme => themeFiles(theme, 'new-year.js')), read('new-year.js')].join('\n')
const wrappedJs = 'function startPersonalRealm(){\n' + js + '\n}\n' + eventJs
new vm.Script(wrappedJs)

// Use the same window for the first paint and the live event controller.
const gate = `const newYearWindow = {
  startsAt: Date.parse('2026-12-31T00:00:00+08:00'),
  midnight: Date.parse('2027-01-01T00:00:00+08:00'),
  endsAt: Date.parse('2027-01-01T00:00:10+08:00'),
}
{
  const now = Date.now()
  if (now >= newYearWindow.startsAt && now < newYearWindow.endsAt) {
    document.documentElement.classList.add('new-year-active')
  }
}`
new vm.Script(gate)
let html = read('index.html.txt')
  .replace(/<link rel="stylesheet"[^>]+>/g, '')
  .replace(/<script defer[^>]+><\/script>/g, '')
  .replace('</head>', () => '<script>\n' + gate + '\n</script>\n<style>\n' + css + '\n</style>\n</head>')
  .replace('<body>', () => '<body>\n' + eventHtml)
  .replace('</body>', () => '<script>\n' + wrappedJs + '\n</script>\n</body>')

for (const [file, mime] of Object.entries({
  'space.woff2': 'font/woff2',
  'mono.woff2': 'font/woff2',
  's.svg': 'image/svg+xml',
  'avatar.jpg': 'image/jpeg',
})) {
  const path = 'assets/' + file
  html = html.replaceAll(path, 'data:' + mime + ';base64,' + fs.readFileSync(path).toString('base64'))
}
const notes = ['space', 'mono', 'hugeicons'].map(id => read('assets/' + id + '-LICENSE.txt')).join('\n')
html = html.replace('</body>', () => '<script type="text/plain" id="asset-licenses">' + notes + '</script>\n</body>')
html = html.replace('<html lang="zh-CN">', '<html lang="zh-CN" data-soda-hosted>')
fs.writeFileSync('home.html.txt', html)
console.log('Built home.html.txt (' + Buffer.byteLength(html) + ' bytes)')
