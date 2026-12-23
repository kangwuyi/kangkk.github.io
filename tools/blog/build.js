const fs = require('node:fs');
const path = require('node:path');
const ejs = require('ejs');
const { marked } = require('marked');

const markdownDirectory = path.join(__dirname, 'markdown');
const outputDirectory = path.join(__dirname, 'dist');
const archiveTemplatePath = path.join(__dirname, 'archive.ejs');
const journalTemplatePath = path.join(__dirname, 'journal.ejs');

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
    if (['assets/', 'lib/', 'static/'].some((prefix) => projectPath.startsWith(prefix))) {
      target = path.resolve(__dirname, projectPath);
      if (!isWithinDirectory(__dirname, target)) return match;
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

    if (!isWithinDirectory(__dirname, target) && !isWithinDirectory(outputDirectory, target)) return match;
    let relativeUrl = encodeUrlPath(path.relative(outputDirectoryForPage, target));
    if (!relativeUrl.startsWith('.')) relativeUrl = `./${relativeUrl}`;
    return `${attribute}${quote}${relativeUrl}${suffix}${quote}`;
  });
}

function clearOutputDirectory() {
  if (fs.existsSync(outputDirectory)) {
    const stats = fs.lstatSync(outputDirectory);
    if (!stats.isDirectory() || stats.isSymbolicLink()) {
      throw new Error('dist exists but is not a regular directory');
    }
    fs.rmSync(outputDirectory, { recursive: true, force: true });
  }
  fs.mkdirSync(outputDirectory);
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
        url: encodeUrlPath(relativeHtmlPath)
      };
      const content = rewriteMarkdownReferences(
        marked.parse(fs.readFileSync(sourceFile, 'utf8')),
        sourceFile,
        relativeHtmlPath
      );

      pages.push({
        outputPath: relativeHtmlPath,
        content: ejs.render(journalTemplate, {
          journal: { title, content }
        })
      });
      categoryPosts.push(post);
      allPosts.push(post);
    }

    pages.push({
      outputPath: path.join('category', `${categoryDirectory.name}.html`),
      content: ejs.render(archiveTemplate, {
        archive: {
          assetPrefix: '../../',
          categories: categories.map((item) => ({
            name: item.name,
            slug: item.slug,
            href: `${encodeURIComponent(item.slug)}.html`
          })),
          currentCategorySlug: category.slug,
          posts: categoryPosts.map((post) => ({
            title: post.title,
            url: `../${post.url}`
          }))
        }
      })
    });
  }

  pages.push({
    outputPath: 'index.html',
    content: ejs.render(archiveTemplate, {
      archive: {
        assetPrefix: '../',
        categories: categories.map((item) => ({
          name: item.name,
          slug: item.slug,
          href: `category/${encodeURIComponent(item.slug)}.html`
        })),
        currentCategorySlug: null,
        posts: allPosts
      }
    })
  });

  const outputPaths = pages.map((page) => page.outputPath);
  if (new Set(outputPaths).size !== outputPaths.length) {
    throw new Error('Generated HTML output paths are not unique');
  }

  clearOutputDirectory();
  for (const page of pages) {
    const file = path.resolve(outputDirectory, page.outputPath);
    if (!isWithinDirectory(outputDirectory, file)) {
      throw new Error(`Generated page path escapes dist: ${page.outputPath}`);
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page.content, 'utf8');
  }

  return { categories: categories.length, posts: allPosts.length, pages: pages.length };
}

const result = buildSite();
console.log(
  `Generated ${result.pages} HTML pages for ${result.categories} categories and ${result.posts} entries in dist`
);
