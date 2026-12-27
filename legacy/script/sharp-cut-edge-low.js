#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const targetArg = process.argv[2];

  if (!targetArg) {
    console.error('❌ 请传入图片路径！\n用法示例: node trim.js ./input.png');
    process.exit(1);
  }

  const inputArgPath = path.resolve(process.cwd(), targetArg);
  const dir = path.dirname(inputArgPath);
  const ext = path.extname(inputArgPath);
  const rawBaseName = path.basename(inputArgPath, ext);

  // 兼容用户在命令行直接传入 input.png 或 input-origin.png
  const baseName = rawBaseName.endsWith('-origin')
    ? rawBaseName.slice(0, -7)
    : rawBaseName;

  const targetPath = path.join(dir, `${baseName}${ext}`);        // input.png
  const originPath = path.join(dir, `${baseName}-origin${ext}`); // input-origin.png

  const hasTarget = await exists(targetPath);
  const hasOrigin = await exists(originPath);

  if (hasOrigin) {
    // 覆盖【场景二】与【场景四】：只要存在 input-origin.png，无论 input.png 是否存在，均直接基于 origin 裁剪覆盖输出
    const sceneLabel = hasTarget ? '场景二（两者均存在）' : '场景四（仅存在源文件）';
    console.log(`ℹ️ ${sceneLabel}：跳过备份，直接裁剪 ${path.basename(originPath)} -> ${path.basename(targetPath)}`);
  } else if (hasTarget) {
    // 覆盖【场景一】：存在 input.png 但不存在 input-origin.png -> 先重命名再裁剪
    await fs.rename(targetPath, originPath);
    console.log(`📦 场景一（仅存在目标文件）：已将 ${path.basename(targetPath)} 重命名为 ${path.basename(originPath)}`);
  } else {
    // 覆盖【场景三】：两者均不存在 -> 报错退出
    console.error(`❌ 场景三（文件均不存在）：未找到 ${targetPath} 或 ${originPath}`);
    process.exit(1);
  }

  // 读取源文件尺寸用于前后对比
  const origMeta = await sharp(originPath).metadata();

  // 执行最高无损质量裁剪并输出/覆盖 targetPath (input.png)
  const info = await sharp(originPath)
    .trim({
      threshold: 15 // 兼容纯白边与透明边，如有需要可调整容差
    })
    .extend({
      top: 4,
      bottom: 4,
      left: 4,
      right: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    })
    .withMetadata() // 完整保留 EXIF、ICC 色彩配置、DPI 等原始数据
    .png({
      compressionLevel: 9,
      palette: false // 禁用调色板量化，保持 100% 无损真彩
    })
    .toFile(targetPath);

  console.log(`✅ 裁剪完成：`);
  console.log(`   原始尺寸: ${origMeta.width} x ${origMeta.height}`);
  console.log(`   裁切尺寸: ${info.width} x ${info.height}`);
  console.log(`   保留原图: ${originPath}`);
  console.log(`   输出结果: ${targetPath}`);
}

main().catch((err) => {
  console.error('❌ 处理失败:', err);
  process.exit(1);
});
