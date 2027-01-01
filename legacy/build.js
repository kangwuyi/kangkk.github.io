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
const outputDirectory = path.join(__dirname, 'dist');
const templatesDirectory = path.join(__dirname, 'templates');
const archiveTemplatePath = path.join(templatesDirectory, 'archive.ejs');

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

function createHashedPageName(value) {
  return `${crypto.createHash('md5').update(value, 'utf8').digest('hex')}.html`;
}

function rewriteMarkdownReferences(content, sourceFile, outputPath, markdownOutputPaths) {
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
      const markdownOutputPath = markdownOutputPaths.get(sourceTarget);
      if (!markdownOutputPath) return match;
      target = path.resolve(outputDirectory, markdownOutputPath);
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

async function buildSite() {
  const archiveTemplate = fs.readFileSync(archiveTemplatePath, 'utf8');
  const categoryDirectories = fs
    .readdirSync(markdownDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((left, right) => left.name.localeCompare(right.name));
  const categories = categoryDirectories.map((directory) => ({
    name: directory.name,
    slug: directory.name,
    outputPath: createHashedPageName(directory.name)
  }));
  const pages = [];
  const allPosts = [];
  const markdownOutputPaths = new Map();
  const markdownEntriesByCategory = new Map();

  for (const categoryDirectory of categoryDirectories) {
    const categoryName = categoryDirectory.name;
    const markdownEntries = listMarkdownFiles(
      path.join(markdownDirectory, categoryName)
    ).flatMap((sourceFile) => {
      const markdown = fs.readFileSync(sourceFile, 'utf8');
      if (!isJournalVisible(markdown)) return [];

      const filenameTitle = path.basename(sourceFile, path.extname(sourceFile));
      const title = getJournalTitle(markdown, filenameTitle);
      const outputPath = createHashedPageName(`${categoryName}${filenameTitle}`);
      const sequenceIndex = allPosts.length + 1;
      const sequenceSortId = String(sequenceIndex);
      const sequenceId = createSequenceId(sequenceIndex);
      const pageHash = createPageHash(markdown);
      const pageFullHash = createFullPageHash(markdown);
      const entry = {
        sourceFile,
        markdown,
        title,
        outputPath,
        url: encodeUrlPath(outputPath),
        sequenceId,
        sequenceSortId,
        pageHash,
        pageFullHash
      };

      markdownOutputPaths.set(path.resolve(sourceFile), outputPath);
      allPosts.push(entry);
      return [entry];
    });
    markdownEntriesByCategory.set(categoryName, markdownEntries);
  }

  for (const category of categories) {
    const categoryPosts = markdownEntriesByCategory.get(category.name);

    for (const post of categoryPosts) {
      const { markdown } = post;
      const currentInterHtml = await getCurrentInterHtml(markdown);
      const content = rewriteMarkdownReferences(
        marked.parse(getMarkdownBody(markdown)),
        post.sourceFile,
        post.outputPath,
        markdownOutputPaths
      );
      const { filename, source } = loadJournalTemplate(templatesDirectory, markdown);
      const qrCodeSvg = await createQrCodeSvg(`${PUBLIC_JOURNAL_BASE_URL}${post.outputPath}`);
      const barcodeSvg = createBarcodeSvg(post.sequenceId);
      const templateDateValues = getJournalDateValues(markdown);

      pages.push({
        outputPath: post.outputPath,
        content: insertCurrentInterHtml(
          ejs.render(
            source,
            {
              ...templateDateValues,
              journal: {
                assetPrefix: '../',
                archiveUrl: 'index.html',
                title: post.title,
                datetxt: templateDateValues.datetxt,
                author: templateDateValues.author,
                description: templateDateValues.description,
                subtitle: templateDateValues.subtitle,
                abstract: templateDateValues.abstract,
                content,
                qrCodeSvg,
                barcodeSvg,
                sequenceId: post.sequenceId,
                sequenceSortId: post.sequenceSortId,
                pageHash: post.pageHash,
                pageFullHash: post.pageFullHash,
                journalFileName: post.outputPath
              }
            },
            { filename }
          ),
          currentInterHtml
        )
      });
    }

    pages.push({
      outputPath: category.outputPath,
      content: ejs.render(archiveTemplate, {
        archive: {
          assetPrefix: '../',
          categories: categories.map((item) => ({
            name: item.name,
            slug: item.slug,
            href: encodeUrlPath(item.outputPath)
          })),
          currentCategorySlug: category.slug,
          posts: categoryPosts.map((post) => ({
            title: post.title,
            url: post.url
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
          href: encodeUrlPath(item.outputPath)
        })),
        currentCategorySlug: null,
        titleListClass: 'this-archive-list',
        posts: categories.map((category) => ({
          title: category.name,
          url: encodeUrlPath(category.outputPath)
        }))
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

  const indexMap = allPosts.map((post) => ({
    sequenceId: post.sequenceId,
    sequenceSortId: post.sequenceSortId,
    pageHash: post.pageHash,
    pageFullHash: post.pageFullHash,
    journalFileName: post.outputPath,
    title: post.title
  }));
  fs.writeFileSync(
    path.join(outputDirectory, 'indexMap.json'),
    `${JSON.stringify(indexMap, null, 2)}\n`,
    'utf8'
  );

  return { categories: categories.length, posts: allPosts.length, pages: pages.length };
}

buildSite()
  .then((result) => {
    console.log(
      `Generated ${result.pages} HTML pages for ${result.categories} categories and ${result.posts} entries in dist`
    );
  })
  .catch((error) => {
    console.error('Unable to build static pages:', error);
    process.exitCode = 1;
  });
