// Keep the editable files separate. Export a portable version with no network dependencies.
const fs = require('node:fs')
const vm = require('node:vm')
process.chdir(__dirname)
const read=path=>fs.readFileSync(path,'utf8')
let html=read('index.html.txt')
const css=['style.css','mobile.css'].map(read).join('\n')
const js=['field.js','main.js'].map(read).join('\n')
new vm.Script(js)
html=html.replace(/<link rel="stylesheet"[^>]+>/g,'').replace(/<script defer[^>]+><\/script>/g,'')
html=html.replace('</head>',()=>'<style>\n'+css+'\n</style>\n</head>').replace('</body>',()=>'<script>\n'+js+'\n</script>\n</body>')
for(const [file,mime] of Object.entries({'space.woff2':'font/woff2','mono.woff2':'font/woff2','s.svg':'image/svg+xml','avatar.jpg':'image/jpeg'})){
 const path='assets/'+file
 html=html.replaceAll(path,'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64'))
}
const notes=['space','mono','hugeicons'].map(id=>read('assets/'+id+'-LICENSE.txt')).join('\n')
html=html.replace('</body>',()=>'<script type="text/plain" id="asset-licenses">'+notes+'</script>\n</body>')
html=html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-soda-hosted>')
fs.writeFileSync('home.html.txt',html)
console.log('Built home.html.txt ('+Buffer.byteLength(html)+' bytes)')
