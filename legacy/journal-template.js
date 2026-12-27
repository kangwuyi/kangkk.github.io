const fs = require('node:fs');
const path = require('node:path');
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

function getParameterValue(markdown, parameterName) {
  const marker = `kk-${parameterName}`;
  const match = markdown.match(
    new RegExp(`<!--\\s*${marker}\\b([\\s\\S]*?)\\b${marker}\\s+stop\\s*-->`)
  );
  return match ? match[1].trim() : null;
}

function removeParameter(markdown, parameterName) {
  const marker = `kk-${parameterName}`;
  const pattern = new RegExp(
    `<!--\\s*${marker}\\b[\\s\\S]*?\\b${marker}\\s+stop\\s*-->`,
    'g'
  );
  return markdown.replace(pattern, '');
}

function isJournalVisible(markdown) {
  const value = getParameterValue(markdown, 'show');
  return value === null || value.toLowerCase() === 'true';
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
  insertCurrentInterHtml,
  isJournalVisible,
  loadJournalTemplate,
  removeParameter
};
