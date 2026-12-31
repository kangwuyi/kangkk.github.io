const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const {
  getCurrentInterHtml,
  getJournalDateValues,
  getMarkdownBody,
  isJournalVisible,
  loadJournalTemplate,
} = require("./journal-template");

test("reads template settings from YAML Front Matter and removes it from the body", () => {
  const markdown = `---
template: poem-v4
show: true
---
# Entry
`;

  assert.equal(getMarkdownBody(markdown), "# Entry\n");
  assert.equal(isJournalVisible(markdown), true);

  const templatesDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "journal-templates-"));
  try {
    fs.writeFileSync(path.join(templatesDirectory, "journal.ejs"), "default");
    fs.writeFileSync(path.join(templatesDirectory, "poem-v4.ejs"), "poem");
    assert.equal(loadJournalTemplate(templatesDirectory, markdown).source, "poem");
  } finally {
    fs.rmSync(templatesDirectory, { recursive: true, force: true });
  }
});

test("uses YAML boolean visibility with a default of visible", () => {
  assert.equal(isJournalVisible("# No Front Matter\n"), true);
  assert.equal(isJournalVisible("---\nshow: false\n---\nHidden"), false);
});

test("reads multiline interhtml from YAML Front Matter", async () => {
  const markdown = `---
interhtml: |
  <div>Inserted markup</div>
---
Body`;

  assert.equal(await getCurrentInterHtml(markdown), "<div>Inserted markup</div>");
});

test("uses Front Matter dates for template values and supports existing date fields", () => {
  const values = getJournalDateValues(`---
date: 2008-08-16
mtime: "2008年08月16日"
---
Body`);

  assert.equal(values.datetime, "2008-08-16");
  assert.equal(values.mtime, "2008年08月16日");
  assert.equal(values.currentYear, "2008");
  assert.equal(values.currentShortMonth, "Aug");
  assert.equal(values.currentOrdinalDay, "16th");
});

test("example test posts use Front Matter for template settings", async () => {
  const example = JSON.parse(
    fs.readFileSync(path.join(__dirname, "templates/example.json"), "utf8")
  );
  const posts = new Map(example.posts.map((post) => [post.slug, post]));

  for (const post of example.posts) {
    assert.doesNotMatch(post.content, /<!--\s*kk-(?:template|show|mtime|datetime|interhtml)\b/);
  }

  const poemPost = posts.get("sample-pebble-002");
  assert.equal(
    path.basename(
      loadJournalTemplate(path.join(__dirname, "templates"), poemPost.content).filename
    ),
    "poem-v2.ejs"
  );
  assert.match(getMarkdownBody(poemPost.content), /^# 响应式字体 002/m);
  assert.equal(isJournalVisible(posts.get("九几年的肇东").content), false);

  const interhtml = await getCurrentInterHtml(posts.get("sample-tech-diary").content);
  assert.match(interhtml, /<div>这是一个 html 标签<\/div>/);
});

test("waterChestnut source articles are included as life fixtures without content changes", () => {
  const sourceDirectory = path.join(__dirname, "markdown/waterChestnut/other");
  const example = JSON.parse(
    fs.readFileSync(path.join(__dirname, "templates/example.json"), "utf8")
  );
  const posts = new Map(example.posts.map((post) => [post.slug, post]));
  const sourceFiles = fs.readdirSync(sourceDirectory).filter((name) => name.endsWith(".md"));

  for (const fileName of sourceFiles) {
    const slug = path.basename(fileName, ".md");
    const fixture = posts.get(slug);
    assert.ok(fixture, `Missing fixture for ${fileName}`);
    assert.equal(fixture.category, "life");
    assert.equal(fixture.contentFormat, "markdown");
    assert.equal(fixture.content, fs.readFileSync(path.join(sourceDirectory, fileName), "utf8"));
  }
});
