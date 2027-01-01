const http = require('node:http');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');
const { marked } = require('marked');
const {
  getCurrentInterHtml,
  getJournalDateValues,
  getJournalTitle,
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

const markdownDirectory = path.join(__dirname, 'markdown');
const templatesDirectory = path.join(__dirname, 'templates');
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
  return filePath
    .split(path.sep)
    .map((part) => encodeURIComponent(part))
    .join('/');
}

function loadMarkdownData() {
  const categories = fs
    .readdirSync(markdownDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((left, right) => left.name.localeCompare(right.name))
    .map((entry) => ({
      name: entry.name,
      slug: entry.name
    }));
  const posts = categories.flatMap((category) =>
    listMarkdownFiles(path.join(markdownDirectory, category.slug)).map((sourceFile) => {
      const filenameTitle = path.basename(sourceFile, path.extname(sourceFile));
      const content = fs.readFileSync(sourceFile, 'utf8');
      return {
        id: path.relative(markdownDirectory, sourceFile).split(path.sep).join('/'),
        sourceFile,
        title: getJournalTitle(content, filenameTitle),
        filenameTitle,
        category: category.slug,
        content,
        contentFormat: 'markdown'
      };
    })
  );

  return { categories, posts };
}

function rewriteMarkdownReferences(content, sourceFile, posts) {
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
    if (['assets/', 'lib/', 'static/'].some((prefix) => projectPath.startsWith(prefix))) {
      const target = path.resolve(__dirname, projectPath);
      if (!isWithinDirectory(__dirname, target)) return match;
      return `${attribute}${quote}/${encodeUrlPath(projectPath)}${suffix}${quote}`;
    }

    if (projectPath === 'index.html') return `${attribute}${quote}/${suffix}${quote}`;
    if (path.extname(projectPath).toLowerCase() === '.md') {
      const sourceTarget = path.resolve(path.dirname(sourceFile), decodedPath);
      if (!isWithinDirectory(markdownDirectory, sourceTarget)) return match;
      const id = path.relative(markdownDirectory, sourceTarget).split(path.sep).join('/');
      if (!posts.some((post) => post.id === id && isJournalVisible(post.content))) return match;
      return `${attribute}${quote}/journal.html?id=${encodeURIComponent(id)}${suffix}${quote}`;
    }

    const target = path.resolve(path.dirname(sourceFile), decodedPath);
    if (!isWithinDirectory(markdownDirectory, target)) return match;
    const relativePath = path.relative(markdownDirectory, target);
    return `${attribute}${quote}/markdown/${encodeUrlPath(relativePath)}${suffix}${quote}`;
  });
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
  const { categories: sourceCategories, posts: sourcePosts } = loadMarkdownData();

  const selectedCategory = sourceCategories.find(
    (category) => category.slug === url.searchParams.get('category')
  );
  const categories = sourceCategories.map((category) => ({
    name: category.name,
    slug: category.slug,
    href: `/?category=${encodeURIComponent(category.slug)}`
  }));
  const posts = selectedCategory
    ? sourcePosts
        .filter(
          (post) =>
            post.category === selectedCategory.slug &&
            isJournalVisible(post.content)
        )
        .map((post) => ({
          title: post.title,
          url: `/journal.html?id=${encodeURIComponent(post.id)}`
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
  const { posts } = loadMarkdownData();

  const post = posts.find((item) => item.id === url.searchParams.get('id'));
  if (!post) return null;
  if (!isJournalVisible(post.content)) return null;
  const visiblePosts = posts.filter((item) => isJournalVisible(item.content));
  const postIndex = visiblePosts.findIndex((item) => item.id === post.id);
  const sequenceIndex = postIndex + 1;
  const sequenceSortId = String(sequenceIndex);
  const sequenceId = createSequenceId(sequenceIndex);
  const outputPath = `${crypto.createHash('md5').update(`${post.category}${post.filenameTitle}`, 'utf8').digest('hex')}.html`;
  const qrCodeSvg = await createQrCodeSvg(`${PUBLIC_JOURNAL_BASE_URL}${outputPath}`);
  const barcodeSvg = createBarcodeSvg(sequenceId);
  const pageHash = createPageHash(post.content);
  const pageFullHash = createFullPageHash(post.content);
  const currentInterHtml = await getCurrentInterHtml(post.content);
  const { filename, source } = loadJournalTemplate(templatesDirectory, post.content);
  const markdownBody = getMarkdownBody(post.content);
  const templateDateValues = getJournalDateValues(post.content);
  return insertCurrentInterHtml(
    ejs.render(
      source,
      {
        ...templateDateValues,
        journal: {
          assetPrefix: '',
          archiveUrl: '/',
          title: post.title,
          datetxt: templateDateValues.datetxt,
          author: templateDateValues.author,
          description: templateDateValues.description,
          subtitle: templateDateValues.subtitle,
          abstract: templateDateValues.abstract,
          content: rewriteMarkdownReferences(marked.parse(markdownBody), post.sourceFile, posts),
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
      if (journal === null) return send(res, 404, 'text/plain; charset=utf-8', 'Markdown entry not found');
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
