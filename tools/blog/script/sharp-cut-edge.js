#!/usr/bin/env node
const fs = require('fs').promises;
const path = require('path');
const sharp = require('sharp');

async function main() {
  const targetArg = process.argv[2];

  if (!targetArg) {
    console.error('❌ 请传入图片路径！\n用法示例: node trim.js ./input.png');
    process.exit(1);
  }

  // 解析绝对路径，支持相对路径、绝对路径及带空格路径
  const filePath = path.resolve(process.cwd(), targetArg);

  try {
    await fs.access(filePath);
  } catch {
    console.error(`❌ 找不到文件: ${filePath}`);
    process.exit(1);
  }

  const dir = path.dirname(filePath);
  const ext = path.extname(filePath);
  const baseName = path.basename(filePath, ext);
  const originPath = path.join(dir, `${baseName}-orgin${ext}`);

  // 检查是否已存在 -orgin 备份文件，防止误将已裁切图覆盖真正的原图
  let originExists = false;
  try {
    await fs.access(originPath);
    originExists = true;
  } catch {
    originExists = false;
  }

  // 步骤 1：将 input.png 重命名为 input-orgin.png
  if (!originExists) {
    await fs.rename(filePath, originPath);
  } else {
    console.log(`⚠️ 检测到已存在 ${path.basename(originPath)}，跳过重命名，直接基于该原图重新裁切...`);
  }

  // 步骤 2：读取 input-orgin.png 进行无损白边裁切，输出为 input.png
  await sharp(originPath)
    .trim({
      background: '#ffffff', // 仅针对白边进行裁切
      threshold: 2           // 容差值（纯白可用 0，带轻微杂点可用 2~5）
    })
    .withMetadata()          // 完整保留原图的 EXIF、ICC 色彩配置文件、DPI 等元数据
    .png({
      compressionLevel: 9,   // 最高无损压缩等级（不损画质，仅减小体积）
      palette: false         // 禁用调色板量化，保留 100% 无损真彩像素
    })
    .toFile(filePath);

  console.log(`✅ 裁切完成，已同时保留两个文件：\n   原始图片: ${originPath}\n   裁切结果: ${filePath}`);
}

main().catch((err) => {
  console.error('❌ 处理失败:', err);
  process.exit(1);
});

// 运行方式
// node sharp-cut-edge.js ./input.png