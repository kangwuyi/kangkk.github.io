const fs = require('node:fs');
const path = require('node:path');

function isWithinDirectory(directory, file) {
  const relative = path.relative(directory, file);
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function loadJournalTemplate(templatesDirectory, markdown) {
  const match = markdown.match(
    /<!--\s*kk-template\b([\s\S]*?)\bkk-template\s+stop\s*-->/
  );
  const templateName = match?.[1].trim();

  if (templateName) {
    const templatePath = path.resolve(templatesDirectory, `${templateName}.ejs`);
    if (
      isWithinDirectory(templatesDirectory, templatePath) &&
      fs.existsSync(templatePath) &&
      fs.statSync(templatePath).isFile()
    ) {
      return fs.readFileSync(templatePath, 'utf8');
    }
  }

  return fs.readFileSync(path.join(templatesDirectory, 'journal.ejs'), 'utf8');
}

module.exports = { loadJournalTemplate };
