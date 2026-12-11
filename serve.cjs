const http=require('http'),fs=require('fs'),path=require('path')
const root=path.resolve(__dirname,'dist')
const types={'.wasm':'application/wasm','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2','.gz':'application/gzip'}
http.createServer((req,res)=>{
const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]))
if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'})
fs.createReadStream(file).pipe(res)
}).listen(4830,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4830/'))


