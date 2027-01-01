const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const {
  getCurrentInterHtml,
  getJournalDateValues,
  getJournalTitle,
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

test("uses the Front Matter title and falls back to the filename title", () => {
  assert.equal(getJournalTitle("---\ntitle: YAML title\n---\nBody", "filename"), "YAML title");
  assert.equal(getJournalTitle("---\ntitle: 123\n---\nBody", "filename"), "filename");
  assert.equal(getJournalTitle("# No Front Matter\n", "filename"), "filename");
});

test("reads multiline interhtml from YAML Front Matter", async () => {
  const markdown = `---
interhtml: |
  <div>Inserted markup</div>
---
Body`;

  assert.equal(await getCurrentInterHtml(markdown), "<div>Inserted markup</div>");
});

test("uses the datetime Front Matter field for template values", () => {
  const values = getJournalDateValues(`---
datetime: 2008-08-16
mtime: "2008年08月16日"
---
Body`);

  assert.equal(values.datetime, "2008-08-16");
  assert.equal(values.mtime, "2008年08月16日");
  assert.equal(values.currentYear, "2008");
  assert.equal(values.currentShortMonth, "Aug");
  assert.equal(values.currentOrdinalDay, "16th");

  const legacyDate = getJournalDateValues("---\ndate: 2008-08-16\n---\nBody");
  assert.equal(legacyDate.datetime, "");
  assert.equal(legacyDate.currentYear, "年");
});

test("passes datetxt and author strings from Front Matter to templates", () => {
  const values = getJournalDateValues(`---
datetxt: "2008年08月16日"
author: "五一"
description: "一段简短介绍"
subtitle: "一个副标题"
abstract: "文章摘要"
---
Body`);

  assert.equal(values.datetxt, "2008年08月16日");
  assert.equal(values.author, "五一");
  assert.equal(values.description, "一段简短介绍");
  assert.equal(values.subtitle, "一个副标题");
  assert.equal(values.abstract, "文章摘要");

  const defaults = getJournalDateValues(
    "---\ndatetxt: 123\nauthor: null\ndescription: false\nsubtitle: 123\nabstract: 123\n---\nBody"
  );
  assert.equal(defaults.datetxt, "");
  assert.equal(defaults.author, "");
  assert.equal(defaults.description, "");
  assert.equal(defaults.subtitle, "");
  assert.equal(defaults.abstract, "");
});

test("uses Markdown source articles for template settings and visibility", () => {
  const sourceDirectory = path.join(__dirname, "markdown/waterChestnut/other");
  const poem = fs.readFileSync(path.join(sourceDirectory, "命运的捉弄.md"), "utf8");
  const hiddenPost = fs.readFileSync(path.join(sourceDirectory, "九几年的肇东.md"), "utf8");

  assert.equal(
    path.basename(loadJournalTemplate(path.join(__dirname, "templates"), poem).filename),
    "poem-v4.ejs"
  );
  assert.match(getMarkdownBody(poem), /^\s*<section>/);
  assert.equal(isJournalVisible(hiddenPost), false);
});
