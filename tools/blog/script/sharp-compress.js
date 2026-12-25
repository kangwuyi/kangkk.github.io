#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function main() {
  const [, , targetArg, qualityArg = '9'] = process.argv;

  if (!targetArg) {
    throw new Error('请传入图片路径。用法: node sharp-compress.js <图片路径> [质量 1-10]');
  }

  if (!/^(?:[1-9]|10)$/.test(qualityArg)) {
    throw new Error('图片质量必须是 1 到 10 的整数。');
  }

  const inputPath = path.resolve(process.cwd(), targetArg);
  const quality = Number(qualityArg);
  const metadata = await sharp(inputPath).metadata();
  const qualityPercent = quality * 10;

  const encoderOptions = {
    jpeg: { quality: qualityPercent, mozjpeg: true },
    png: {
      quality: qualityPercent,
      palette: true,
      compressionLevel: 9,
      effort: 10
    },
    webp: { quality: qualityPercent, effort: 6 },
    avif: { quality: qualityPercent, effort: 6 }
  };
  const options = encoderOptions[metadata.format];

  if (!options) {
    throw new Error(`不支持的图片格式: ${metadata.format || '未知'}`);
  }

  const tempDir = await fs.mkdtemp(path.join(path.dirname(inputPath), '.sharp-compress-'));
  const tempPath = path.join(tempDir, path.basename(inputPath));

  try {
    const originalSize = (await fs.stat(inputPath)).size;
    const result = await sharp(inputPath)
      .withMetadata()
      .toFormat(metadata.format, options)
      .toFile(tempPath);

    if (result.size < originalSize) {
      await fs.rename(tempPath, inputPath);
      console.log(`✅ 压缩完成：${inputPath}`);
    } else {
      console.log(`ℹ️ 编码结果没有更小，保留原图：${inputPath}`);
    }

    console.log(`   格式: ${metadata.format}；质量: ${quality}/10`);
    console.log(`   尺寸: ${metadata.width} x ${metadata.height}`);
    console.log(`   文件大小: ${originalSize} -> ${result.size} 字节`);
  } finally {
    await fs.unlink(tempPath).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    await fs.rmdir(tempDir);
  }
}

main().catch((error) => {
  console.error('❌ 压缩失败:', error.message);
  process.exitCode = 1;
});
