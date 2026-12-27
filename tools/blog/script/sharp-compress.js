#!/usr/bin/env node

/*
 * 图片压缩脚本
 *
 * 用途：
 *   使用 Sharp 将单张图片压缩到原格式，并保留原始图片以便重新压缩。
 *
 * 用法：
 *   node sharp-compress.js <图片路径> [质量 1-10]
 *   默认质量为 9；质量数值会转换为对应的 10%-100% 编码质量。
 *   示例：node sharp-compress.js ./images/photo.jpg 8
 *
 * 支持格式：
 *   JPEG、PNG、WebP、AVIF。
 *
 * 文件处理规则：
 *   - 首次传入正常文件名时，将原文件重命名为 <原文件名>-origin<扩展名>。
 *   - 压缩结果写回原文件名；例如 photo.jpg 压缩后覆盖 photo.jpg。
 *   - 再次传入 photo-origin.jpg 时，使用该源文件压缩并生成 photo.jpg。
 *   - 再次传入 photo.jpg 时，如果 photo-origin.jpg 已存在，则直接压缩传入的 photo.jpg；
 *     如果不存在，则先将传入的 photo.jpg 重命名为 photo-origin.jpg，再压缩并覆盖 photo.jpg。
 *   - 压缩过程使用临时目录，成功或失败后都会清理临时文件。
 *   - 不支持的格式、无效质量参数或缺失源文件都会以错误信息退出。
 *
 * 保留元数据：
 *   压缩时使用 withMetadata() 保留图片元数据。
 */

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
  const isOriginInput = rawBaseName.endsWith('-origin');
  let sourcePath;

  if (isOriginInput) {
    if (!hasOrigin) {
      throw new Error(`未找到源图片文件: ${originPath}`);
    }
    sourcePath = originPath;
    console.log(`ℹ️ 使用传入的源文件: ${originPath}`);
  } else if (hasOrigin) {
    if (!hasTarget) {
      throw new Error(`未找到图片文件: ${targetPath}`);
    }
    sourcePath = targetPath;
    console.log(`ℹ️ 源文件已存在，直接压缩传入文件: ${targetPath}`);
  } else if (hasTarget) {
    await fs.rename(targetPath, originPath);
    sourcePath = originPath;
    console.log(`📦 已保留源文件: ${originPath}`);
  } else {
    throw new Error(`未找到图片文件: ${targetPath}`);
  }

  const quality = Number(qualityArg);
  const metadata = await sharp(sourcePath).metadata();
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
    const originalSize = (await fs.stat(sourcePath)).size;
    const result = await sharp(sourcePath)
      .withMetadata()
      .toFormat(metadata.format, options)
      .toFile(tempPath);
    await fs.rename(tempPath, targetPath);

    console.log(`✅ 压缩完成：${targetPath}`);
    console.log(`   格式: ${metadata.format}；质量: ${quality}/10`);
    console.log(`   尺寸: ${metadata.width} x ${metadata.height}`);
    console.log(`   文件大小: ${originalSize} -> ${result.size} 字节`);
    console.log(`   本次压缩源文件: ${sourcePath}`);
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
