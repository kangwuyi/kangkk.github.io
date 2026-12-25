#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function main() {
  const [, , targetArg, qualityArg = '9'] = process.argv;

  if (!targetArg) {
    throw new Error('请传入图片路径。用法: node sharp-compress.js <图片路径> [质量 1-10]');
  }

  if (!/^(?:[1-9]|10)$/.test(qualityArg)) {
    throw new Error('图片质量必须是 1 到 10 的整数。');
  }

  const inputArgPath = path.resolve(process.cwd(), targetArg);
  const dir = path.dirname(inputArgPath);
  const ext = path.extname(inputArgPath);
  const rawBaseName = path.basename(inputArgPath, ext);
  const baseName = rawBaseName.endsWith('-origin')
    ? rawBaseName.slice(0, -7)
    : rawBaseName;
  const targetPath = path.join(dir, `${baseName}${ext}`);
  const originPath = path.join(dir, `${baseName}-origin${ext}`);
  const hasTarget = await exists(targetPath);
  const hasOrigin = await exists(originPath);

  if (!hasOrigin && hasTarget) {
    await fs.rename(targetPath, originPath);
    console.log(`📦 已保留源文件: ${originPath}`);
  } else if (!hasOrigin) {
    throw new Error(`未找到图片文件: ${targetPath} 或 ${originPath}`);
  } else {
    console.log(`ℹ️ 使用保留的源文件: ${originPath}`);
  }

  const quality = Number(qualityArg);
  const metadata = await sharp(originPath).metadata();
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

  const tempDir = await fs.mkdtemp(path.join(dir, '.sharp-compress-'));
  const tempPath = path.join(tempDir, path.basename(targetPath));

  try {
    const originalSize = (await fs.stat(originPath)).size;
    const result = await sharp(originPath)
      .withMetadata()
      .toFormat(metadata.format, options)
      .toFile(tempPath);
    await fs.rename(tempPath, targetPath);

    console.log(`✅ 压缩完成：${targetPath}`);
    console.log(`   格式: ${metadata.format}；质量: ${quality}/10`);
    console.log(`   尺寸: ${metadata.width} x ${metadata.height}`);
    console.log(`   文件大小: ${originalSize} -> ${result.size} 字节`);
    console.log(`   保留源文件: ${originPath}`);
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
