const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path'); // 1. 新增 path 模块
const ejs = require('ejs');

const categories = ['Tech', 'Life', 'Notes'];
const staticDirectories = ['assets', 'static', 'lib', 'markdown', '2333'].map((directory) =>
  path.resolve(__dirname, directory)
);
const staticContentTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.gif', 'image/gif'],
  ['.webp', 'image/webp'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2']
]);

function resolveStaticAsset(pathname) {
  let relativePath;
  try {
    relativePath = decodeURIComponent(pathname.slice(1));
  } catch {
    return { status: 400 };
  }

  const contentType = staticContentTypes.get(path.extname(relativePath).toLowerCase());
  if (!contentType) return null;

  const candidates = [path.resolve(__dirname, relativePath)];
  if (!relativePath.includes(path.sep)) {
    candidates.push(path.resolve(__dirname, '2333', relativePath));
  }

  const file = candidates.find((candidate) => {
    const isAllowed = staticDirectories.some((directory) => {
      const relative = path.relative(directory, candidate);
      return relative && !relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative);
    });
    return isAllowed && fs.existsSync(candidate) && fs.statSync(candidate).isFile();
  });

  return file ? { file, contentType } : { status: 404 };
}

http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const asset = resolveStaticAsset(pathname);
  if (asset) {
    if (asset.status) {
      res.writeHead(asset.status, { 'Cache-Control': 'no-store' });
      return res.end(asset.status === 400 ? 'Invalid asset path' : 'Static file not found');
    }

    return fs.readFile(asset.file, (error, content) => {
      if (error) {
        res.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Cache-Control': 'no-store' });
        return res.end(error.code === 'ENOENT' ? 'Static file not found' : 'Unable to read static file');
      }
      res.writeHead(200, {
        'Content-Type': asset.contentType,
        'Cache-Control': 'no-store'
      });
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

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(html);
}).listen(3333, '0.0.0.0', () => {
  console.log('🚀 极简预览服务已启动: http://localhost:3333');
});
