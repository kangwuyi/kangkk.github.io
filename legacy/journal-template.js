const fs = require('node:fs');
const path = require('node:path');
const matter = require('gray-matter');
const dayjs = require('dayjs');
const advancedFormat = require('dayjs/plugin/advancedFormat');
const customParseFormat = require('dayjs/plugin/customParseFormat');
const { HtmlValidate } = require('html-validate');

dayjs.extend(advancedFormat);
dayjs.extend(customParseFormat);

const htmlvalidate = new HtmlValidate();
const defaultInterHtml = '<!-- inter html -->';
const defaultJournalDate = {
  currentYear: '年',
  currentMonth: '月',
  currentFullMonth: '月',
  currentShortMonth: '月',
  currentOrdinalDay: '日',
  currentPaddedDay: '日',
  currentPlainDay: '日',
  currentFullWeekday: '',
  currentShortWeekday: '',
  currentUsFormat: '年月日'
};

function isWithinDirectory(directory, file) {
  const relative = path.relative(directory, file);
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith(`..${path.sep}`) &&
    !path.isAbsolute(relative)
  );
}

function getFrontMatter(markdown) {
  return matter(markdown).data;
}

function getMarkdownBody(markdown) {
  return matter(markdown).content;
}

function getParameterValue(markdown, parameterName) {
  const value = getFrontMatter(markdown)[parameterName];
  if (value === undefined || value === null) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return typeof value === 'string' ? value.trim() : value;
}

function getStringParameterValue(markdown, parameterName) {
  const value = getParameterValue(markdown, parameterName);
  return typeof value === 'string' ? value : '';
}

function getJournalTitle(markdown, fallbackTitle) {
  return getStringParameterValue(markdown, 'title') || fallbackTitle;
}

function isJournalVisible(markdown) {
  const value = getParameterValue(markdown, 'show');
  return value === null || value === true || String(value).toLowerCase() === 'true';
}

async function getCurrentInterHtml(markdown) {
  const value = getParameterValue(markdown, 'interhtml');
  if (!value) return defaultInterHtml;

  const report = await htmlvalidate.validateString(value);
  return report.valid ? value : defaultInterHtml;
}

function insertCurrentInterHtml(html, currentInterHtml) {
  const bodyTag = /<body\b[^>]*>/i;
  if (!bodyTag.test(html)) {
    throw new Error('Journal template must define a body element for interhtml insertion');
  }
  return html.replace(bodyTag, (openingTag) => `${openingTag}\n${currentInterHtml}`);
}

function loadJournalTemplate(templatesDirectory, markdown) {
  const templateName = getParameterValue(markdown, 'template') ?? '';
  let templatePath = path.join(templatesDirectory, 'journal.ejs');

  if (templateName) {
    const requestedTemplatePath = path.resolve(templatesDirectory, `${templateName}.ejs`);
    if (
      isWithinDirectory(templatesDirectory, requestedTemplatePath) &&
      fs.existsSync(requestedTemplatePath) &&
      fs.statSync(requestedTemplatePath).isFile()
    ) {
      templatePath = requestedTemplatePath;
    }
  }

  return {
    filename: templatePath,
    source: fs.readFileSync(templatePath, 'utf8')
  };
}

function getJournalDateValues(markdown) {
  const value = getParameterValue(markdown, 'datetime') ?? '';
  const dateValues = {
    datetime: value,
    mtime: getParameterValue(markdown, 'mtime') ?? '年月日',
    datetxt: getStringParameterValue(markdown, 'datetxt'),
    author: getStringParameterValue(markdown, 'author'),
    description: getStringParameterValue(markdown, 'description'),
    subtitle: getStringParameterValue(markdown, 'subtitle'),
    abstract: getStringParameterValue(markdown, 'abstract'),
    ...defaultJournalDate
  };
  const currentDatetime = dayjs(value, 'YYYY-MM-DD', true);
  if (!value || !currentDatetime.isValid()) return { ...dateValues, datetime: '' };

  return {
    ...dateValues,
    currentYear: currentDatetime.format('YYYY'),
    currentMonth: currentDatetime.format('MM'),
    currentFullMonth: currentDatetime.format('MMMM'),
    currentShortMonth: currentDatetime.format('MMM'),
    currentOrdinalDay: currentDatetime.format('Do'),
    currentPaddedDay: currentDatetime.format('DD'),
    currentPlainDay: currentDatetime.format('D'),
    currentFullWeekday: currentDatetime.format('dddd'),
    currentShortWeekday: currentDatetime.format('ddd'),
    currentUsFormat: currentDatetime.format('dddd, MMMM Do, YYYY')
  };
}

module.exports = {
  getCurrentInterHtml,
  getJournalDateValues,
  getJournalTitle,
  getMarkdownBody,
  insertCurrentInterHtml,
  isJournalVisible,
  loadJournalTemplate
};
