const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path'); // 1. 新增 path 模块
const ejs = require('ejs');

const categories = ['Tech', 'Life', 'Notes'];
const staticAssets = new Map([
  ['archive.css', { file: 'archive.css', contentType: 'text/css; charset=utf-8' }],
  ['menu-mark.svg', { file: 'menu-mark.svg', contentType: 'image/svg+xml' }],
  ['external-link.svg', { file: 'external-link.svg', contentType: 'image/svg+xml' }],
  ['brand-logo.svg', { file: 'brand-logo.svg', contentType: 'image/svg+xml' }],
  ['car-art.svg', { file: 'car-art.svg', contentType: 'image/svg+xml' }]
]);

http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const asset = staticAssets.get(pathname.slice(1));
  if (asset) {
    const assetPath = path.join(__dirname, '2333', asset.file);
    return fs.readFile(assetPath, (error, content) => {
      if (error) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 500);
        return res.end(error.code === 'ENOENT' ? 'Static file not found' : 'Unable to read static file');
      }
      res.writeHead(200, { 'Content-Type': asset.contentType });
      res.end(content);
    });
  }

  const currentCategory = categories.find(
    (c) => `/${c.toLowerCase()}.html` === req.url
  ) || null;

  // 3. 读取同目录下的 template.ejs
  const templatePath = path.join(__dirname, '2333/archive.ejs');
  const html = ejs.render(fs.readFileSync(templatePath, 'utf-8'), {
    pageTitle: currentCategory ? `分类：${currentCategory}` : '全部文章',
    categories,
    currentCategory
  });

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}).listen(3333, '0.0.0.0', () => {
  console.log('🚀 极简预览服务已启动: http://localhost:3333');
});
