const bwipjs = require('bwip-js');
const QRCode = require('qrcode');
const crypto = require('node:crypto');

const PUBLIC_JOURNAL_BASE_URL = 'https://365.kangwuyi.com/tools/blog/dist/';

function createSequenceId(index) {
  if (!Number.isInteger(index) || index < 1 || index > 9999999999) {
    throw new Error(`Journal sequence id is out of range: ${index}`);
  }
  return String(index).padStart(10, '0');
}

function createPageHash(markdown) {
  return crypto
    .createHash('md5')
    .update(markdown, 'utf8')
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
}

function createFullPageHash(markdown) {
  return crypto
    .createHash('md5')
    .update(markdown, 'utf8')
    .digest('hex')
    .toUpperCase();
}

async function createQrCodeSvg(pageUrl) {
  return QRCode.toString(pageUrl, {
    type: 'svg',
    margin: 0,
    width: 160,
    errorCorrectionLevel: 'M'
  });
}

function createBarcodeSvg(sequenceId) {
  if (!/^\d{10}$/.test(sequenceId)) {
    throw new Error(`Journal barcode id must be 10 digits: ${sequenceId}`);
  }

  return bwipjs.toSVG({
    bcid: 'code128',
    text: sequenceId,
    scale: 2,
    height: 12,
    includetext: false,
    padding: 0
  });
}

module.exports = {
  PUBLIC_JOURNAL_BASE_URL,
  createSequenceId,
  createPageHash,
  createFullPageHash,
  createQrCodeSvg,
  createBarcodeSvg
};
