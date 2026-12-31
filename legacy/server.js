const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');
const { marked } = require('marked');
const {
  getCurrentInterHtml,
  getJournalDateValues,
  getMarkdownBody,
  insertCurrentInterHtml,
  isJournalVisible,
  loadJournalTemplate
} = require('./journal-template');
const {
  PUBLIC_JOURNAL_BASE_URL,
  createSequenceId,
  createPageHash,
  createFullPageHash,
  createQrCodeSvg,
  createBarcodeSvg
} = require('./journal-codes');

const templatesDirectory = path.join(__dirname, 'templates');
const examplePath = path.join(templatesDirectory, 'example.json');
const archiveTemplatePath = path.join(templatesDirectory, 'archive.ejs');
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

function renderArchive(url) {
  const example = JSON.parse(fs.readFileSync(examplePath, 'utf8'));
  if (!Array.isArray(example.categories) || !Array.isArray(example.posts)) {
    throw new Error('example.json must define categories and posts arrays');
  }

  const selectedCategory = example.categories.find(
    (category) => category.slug === url.searchParams.get('category')
  );
  const categories = example.categories.map((category) => ({
    name: category.name,
    slug: category.slug,
    href: `/?category=${encodeURIComponent(category.slug)}`
  }));
  const posts = selectedCategory
    ? example.posts
        .filter(
          (post) =>
            post.category === selectedCategory.slug &&
            isJournalVisible(post.content)
        )
        .map((post) => ({
          title: post.title,
          url: `/journal.html?id=${encodeURIComponent(post.slug)}`
        }))
    : categories.map((category) => ({
        title: category.name,
        url: category.href
      }));

  return ejs.render(fs.readFileSync(archiveTemplatePath, 'utf8'), {
    archive: {
      assetPrefix: '',
      categories,
      currentCategorySlug: selectedCategory?.slug ?? null,
      titleListClass: selectedCategory ? undefined : 'this-archive-list',
      posts
    }
  });
}

async function renderJournal(url) {
  const example = JSON.parse(fs.readFileSync(examplePath, 'utf8'));
  if (!Array.isArray(example.posts)) {
    throw new Error('example.json must define a posts array');
  }

  const post = example.posts.find((item) => item.slug === url.searchParams.get('id'));
  if (!post) return null;
  if (!isJournalVisible(post.content)) return null;
  const visiblePosts = example.posts.filter((item) => isJournalVisible(item.content));
  const postIndex = visiblePosts.findIndex((item) => item.slug === post.slug);
  const sequenceIndex = postIndex + 1;
  const sequenceSortId = String(sequenceIndex);
  const sequenceId = createSequenceId(sequenceIndex);
  const outputPath = `${crypto.createHash('md5').update(`${post.category}${post.title}`, 'utf8').digest('hex')}.html`;
  const qrCodeSvg = await createQrCodeSvg(`${PUBLIC_JOURNAL_BASE_URL}${outputPath}`);
  const barcodeSvg = createBarcodeSvg(sequenceId);
  const pageHash = createPageHash(post.content);
  const pageFullHash = createFullPageHash(post.content);
  const currentInterHtml = await getCurrentInterHtml(post.content);
  const { filename, source } = loadJournalTemplate(templatesDirectory, post.content);
  const markdownBody = getMarkdownBody(post.content);
  return insertCurrentInterHtml(
    ejs.render(
      source,
      {
        ...getJournalDateValues(post.content),
        journal: {
          assetPrefix: '',
          archiveUrl: '/',
          title: post.title,
          content:
            post.contentFormat === 'markdown' ? marked.parse(markdownBody) : markdownBody,
          qrCodeSvg,
          barcodeSvg,
          sequenceId,
          sequenceSortId,
          pageHash,
          pageFullHash,
          journalFileName: outputPath
        }
      },
      { filename }
    ),
    currentInterHtml
  );
}

function send(res, status, contentType, content, cacheControl = 'no-store') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl
  });
  res.end(content);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost:3333');
  try {
    if (url.pathname === '/' || url.pathname === '/archive.html') {
      return send(res, 200, 'text/html; charset=utf-8', renderArchive(url));
    }

    if (url.pathname === '/journal.html') {
      const journal = await renderJournal(url);
      if (journal === null) return send(res, 404, 'text/plain; charset=utf-8', 'Example entry not found');
      return send(res, 200, 'text/html; charset=utf-8', journal);
    }

    const asset = resolveStaticAsset(url.pathname);
    if (asset) {
      if (asset.status) {
        return send(
          res,
          asset.status,
          'text/plain; charset=utf-8',
          asset.status === 400 ? 'Invalid asset path' : 'Static file not found'
        );
      }
      return fs.readFile(asset.file, (error, content) => {
        if (error) {
          console.error('Unable to read static asset:', error);
          return send(
            res,
            error.code === 'ENOENT' ? 404 : 500,
            'text/plain; charset=utf-8',
            error.code === 'ENOENT' ? 'Static file not found' : 'Unable to read static file'
          );
        }
        const cacheControl = asset.contentType.startsWith('text/html')
          ? 'no-cache'
          : 'public, max-age=86400';
        send(res, 200, asset.contentType, content, cacheControl);
      });
    }

    return send(res, 404, 'text/plain; charset=utf-8', 'Page not found');
  } catch (error) {
    console.error('Unable to render development page:', error);
    return send(res, 500, 'text/plain; charset=utf-8', 'Unable to render development page');
  }
}).listen(3333, '0.0.0.0', () => {
  console.log('🚀 模板调试服务已启动: http://localhost:3333');
});
