const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path'); // 1. 新增 path 模块
const ejs = require('ejs');
const { marked } = require('marked');

const markdownDirectory = path.join(__dirname, 'markdown');
const outputDirectory = path.join(__dirname, 'dist');
const archiveTemplatePath = path.join(__dirname, 'archive.ejs');
const journalTemplatePath = path.join(__dirname, 'journal.ejs');
const generatedPagesManifest = path.join(outputDirectory, '.generated-html.json');
const staticDirectories = ['assets', 'static', 'lib', 'markdown'].map((directory) =>
  path.resolve(__dirname, directory)
);
const staticContentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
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

function isWithinDirectory(directory, file) {
  const relative = path.relative(directory, file);
  return relative !== '' && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function resolveStaticAsset(pathname) {
  let relativePath;
  try {
    relativePath = decodeURIComponent(pathname.slice(1));
  } catch {
    return { status: 400 };
  }

  const contentType = staticContentTypes.get(path.extname(relativePath).toLowerCase());
  if (!contentType) return null;

  const file = path.resolve(__dirname, relativePath);
  const isAllowed = staticDirectories.some((directory) => isWithinDirectory(directory, file));

  if (!isAllowed) return null;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return path.extname(file).toLowerCase() === '.html' ? null : { status: 404 };
  }
  return { file, contentType };
}

function listMarkdownFiles(directory) {
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) return listMarkdownFiles(file);
      return entry.isFile() && path.extname(entry.name).toLowerCase() === '.md' ? [file] : [];
    });
}

function encodeUrlPath(filePath) {
  return filePath.split(path.sep).map((part) => encodeURIComponent(part)).join('/');
}

function rewriteMarkdownReferences(content, sourceFile, outputPath) {
  const outputDirectoryForPage = path.dirname(path.resolve(outputDirectory, outputPath));

  return content.replace(/(\b(?:href|src)\s*=\s*)(["'])(.*?)\2/gi, (match, attribute, quote, value) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value)) return match;

    const suffixIndex = value.search(/[?#]/);
    const referencePath = suffixIndex < 0 ? value : value.slice(0, suffixIndex);
    const suffix = suffixIndex < 0 ? '' : value.slice(suffixIndex);
    let decodedPath;
    try {
      decodedPath = decodeURIComponent(referencePath);
    } catch {
      return match;
    }

    const normalizedPath = decodedPath.replace(/\\/g, '/');
    const projectPath = normalizedPath.replace(/^(?:\.\.\/|\.\/)+/, '').replace(/^\/+/, '');
    let target;
    if (projectPath.startsWith('static/')) {
      target = path.resolve(outputDirectory, projectPath);
    } else if (projectPath.startsWith('lib/')) {
      target = path.resolve(outputDirectory, projectPath);
    } else if (projectPath === 'index.html') {
      target = path.join(outputDirectory, 'index.html');
    } else if (path.extname(projectPath).toLowerCase() === '.md') {
      const sourceTarget = path.resolve(path.dirname(sourceFile), decodedPath);
      if (!isWithinDirectory(markdownDirectory, sourceTarget)) return match;
      const relativeMarkdownPath = path.relative(markdownDirectory, sourceTarget);
      target = path.resolve(
        outputDirectory,
        'markdown',
        relativeMarkdownPath.replace(/\.md$/i, '.html')
      );
    } else {
      return match;
    }

    if (!isWithinDirectory(outputDirectory, target)) return match;
    let relativeUrl = encodeUrlPath(path.relative(outputDirectoryForPage, target));
    if (!relativeUrl.startsWith('.')) relativeUrl = `./${relativeUrl}`;
    return `${attribute}${quote}${relativeUrl}${suffix}${quote}`;
  });
}

function clearPreviouslyGeneratedPages() {
  if (!fs.existsSync(generatedPagesManifest)) return;

  const previousPages = JSON.parse(fs.readFileSync(generatedPagesManifest, 'utf8'));
  if (!Array.isArray(previousPages)) {
    throw new Error('Generated pages manifest must contain an array');
  }

  for (const relativePath of previousPages) {
    if (typeof relativePath !== 'string') {
      throw new Error('Generated pages manifest contains an invalid path');
    }

    const file = path.resolve(outputDirectory, relativePath);
    if (!isWithinDirectory(outputDirectory, file) || path.extname(file).toLowerCase() !== '.html') {
      throw new Error(`Generated pages manifest contains an unsafe path: ${relativePath}`);
    }
    fs.rmSync(file, { force: true });
  }

  fs.rmSync(generatedPagesManifest, { force: true });
}

function buildSite() {
  const archiveTemplate = fs.readFileSync(archiveTemplatePath, 'utf8');
  const journalTemplate = fs.readFileSync(journalTemplatePath, 'utf8');
  const categoryDirectories = fs
    .readdirSync(markdownDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((left, right) => left.name.localeCompare(right.name));
  const categories = categoryDirectories.map((directory) => ({
    name: directory.name,
    slug: directory.name
  }));
  const pages = [];
  const allPosts = [];

  for (const categoryDirectory of categoryDirectories) {
    const category = categories.find((item) => item.name === categoryDirectory.name);
    const categoryPosts = [];

    for (const sourceFile of listMarkdownFiles(path.join(markdownDirectory, categoryDirectory.name))) {
      const relativeMarkdownPath = path.relative(markdownDirectory, sourceFile);
      const relativeHtmlPath = path.join(
        'markdown',
        relativeMarkdownPath.replace(/\.md$/i, '.html')
      );
      const title = path.basename(sourceFile, path.extname(sourceFile));
      const post = {
        title,
        outputPath: relativeHtmlPath,
        url: encodeUrlPath(relativeHtmlPath)
      };
      const content = rewriteMarkdownReferences(
        marked.parse(fs.readFileSync(sourceFile, 'utf8')),
        sourceFile,
        relativeHtmlPath
      );

      pages.push({
        outputPath: relativeHtmlPath,
        content: ejs.render(journalTemplate, { title, content })
      });
      categoryPosts.push(post);
      allPosts.push(post);
    }

    pages.push({
      outputPath: path.join('category', `${categoryDirectory.name}.html`),
      content: ejs.render(archiveTemplate, {
        assetPrefix: '../',
        categories: categories.map((item) => ({
          ...item,
          href: `${encodeURIComponent(item.slug)}.html`
        })),
        currentCategory: category.name,
        posts: categoryPosts.map((post) => ({
          ...post,
          url: `../${post.url}`
        }))
      })
    });
  }

  pages.push({
    outputPath: 'index.html',
    content: ejs.render(archiveTemplate, {
      assetPrefix: '',
      categories: categories.map((item) => ({
        ...item,
        href: `category/${encodeURIComponent(item.slug)}.html`
      })),
      currentCategory: null,
      posts: allPosts
    })
  });

  const pagePaths = pages.map((page) => page.outputPath);
  if (new Set(pagePaths).size !== pagePaths.length) {
    throw new Error('Generated HTML output paths are not unique');
  }

  clearPreviouslyGeneratedPages();
  fs.mkdirSync(outputDirectory, { recursive: true });
  for (const directory of ['assets', 'static', 'lib']) {
    const source = path.join(__dirname, directory);
    if (fs.existsSync(source)) {
      fs.cpSync(source, path.join(outputDirectory, directory), { recursive: true, force: true });
    }
  }

  for (const page of pages) {
    const file = path.resolve(outputDirectory, page.outputPath);
    if (!isWithinDirectory(outputDirectory, file)) {
      throw new Error(`Generated page path escapes dist: ${page.outputPath}`);
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page.content, 'utf8');
  }

  fs.writeFileSync(generatedPagesManifest, JSON.stringify(pagePaths, null, 2), 'utf8');
  return { categories: categories.length, posts: allPosts.length, pages: pages.length };
}

function serveFile(file, contentType, res) {
  fs.readFile(file, (error, content) => {
    if (error) {
      res.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'Cache-Control': 'no-store' });
      return res.end(error.code === 'ENOENT' ? 'File not found' : 'Unable to read file');
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store'
    });
    res.end(content);
  });
}

const initialBuild = buildSite();
console.log(
  `Generated ${initialBuild.pages} HTML pages for ${initialBuild.categories} categories and ${initialBuild.posts} entries`
);

http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  const asset = resolveStaticAsset(pathname);
  if (asset) {
    if (asset.status) {
      res.writeHead(asset.status, { 'Cache-Control': 'no-store' });
      return res.end(asset.status === 400 ? 'Invalid asset path' : 'Static file not found');
    }
    return serveFile(asset.file, asset.contentType, res);
  }

  if (pathname !== '/' && path.extname(pathname).toLowerCase() !== '.html') {
    res.writeHead(404, { 'Cache-Control': 'no-store' });
    return res.end('Page not found');
  }

  let relativePagePath;
  try {
    relativePagePath = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
  } catch {
    res.writeHead(400, { 'Cache-Control': 'no-store' });
    return res.end('Invalid page path');
  }

  const pageFile = path.resolve(outputDirectory, relativePagePath);
  if (!isWithinDirectory(outputDirectory, pageFile)) {
    res.writeHead(400, { 'Cache-Control': 'no-store' });
    return res.end('Invalid page path');
  }

  try {
    buildSite();
  } catch (error) {
    console.error('Unable to build static blog pages:', error);
    res.writeHead(500, { 'Cache-Control': 'no-store' });
    return res.end('Unable to build static blog pages');
  }

  return serveFile(pageFile, 'text/html; charset=utf-8', res);
}).listen(3333, '0.0.0.0', () => {
  console.log('🚀 极简预览服务已启动: http://localhost:3333');
});
