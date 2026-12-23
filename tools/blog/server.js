const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path'); // 1. 新增 path 模块
const ejs = require('ejs');

const categories = ['Tech', 'Life', 'Notes'];

http.createServer((req, res) => {
  // 2. 使用 path.join(__dirname, ...) 锁定与 server.js 同级目录
  if (req.url === '/external-link.svg') {
    const svgPath = path.join(__dirname, 'external-link.svg');
    if (fs.existsSync(svgPath)) {
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      return res.end(fs.readFileSync(svgPath));
    }
    res.writeHead(404);
    return res.end('SVG not found');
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
