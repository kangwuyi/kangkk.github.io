const fs = require('node:fs');
const path = require('node:path');
const dayjs = require('dayjs');
const advancedFormat = require('dayjs/plugin/advancedFormat');
const customParseFormat = require('dayjs/plugin/customParseFormat');

dayjs.extend(advancedFormat);
dayjs.extend(customParseFormat);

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

function isJournalVisible(markdown) {
  const value = getParameterValue(markdown, 'show');
  return value === null || value.toLowerCase() === 'true';
}

function loadJournalTemplate(templatesDirectory, markdown) {
  const templateName = getParameterValue(markdown, 'template') ?? '';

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

module.exports = { getJournalDateValues, isJournalVisible, loadJournalTemplate };
