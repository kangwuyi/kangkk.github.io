#!/usr/bin/env node

/*
 * SVG 压缩与图形转换脚本
 *
 * 用途：
 *   使用 SVGO 压缩 SVG，并将 rect、circle、ellipse、line、
 *   polyline、polygon 等图形节点统一转换为 path。
 *
 * 用法：
 *   node svg-compress.js <SVG 路径>
 *   示例：node svg-compress.js ./images/icon.svg
 *   示例：node svg-compress.js ./images/icon-origin.svg
 *
 * 文件处理规则：
 *   - 输入 icon.svg 时，如果 icon-origin.svg 不存在，则先复制 icon.svg
 *     到 icon-origin.svg，作为后续可重复压缩的源文件。
 *   - 如果 icon-origin.svg 已存在，则始终以它作为压缩源。
 *   - 输入 icon-origin.svg 时，按同样规则使用源文件，并输出 icon.svg。
 *   - 压缩和转换后的结果覆盖原图的普通文件名 icon.svg。
 *   - 不存在源文件或目标文件时，以错误信息退出。
 */

const fs = require('fs').promises;
const path = require('path');
const { optimize } = require('svgo');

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
  const [, , targetArg] = process.argv;

  if (!targetArg) {
    throw new Error('请传入 SVG 路径。用法: node svg-compress.js <SVG路径>');
  }

  const inputPath = path.resolve(process.cwd(), targetArg);
  const dir = path.dirname(inputPath);
  const ext = path.extname(inputPath).toLowerCase();

  if (ext !== '.svg') {
    throw new Error(`只支持 SVG 文件，当前文件格式为: ${ext || '未知'}`);
  }

  const rawBaseName = path.basename(inputPath, ext);
  const baseName = rawBaseName.endsWith('-origin')
    ? rawBaseName.slice(0, -7)
    : rawBaseName;

  const targetPath = path.join(dir, `${baseName}.svg`);
  const originPath = path.join(dir, `${baseName}-origin.svg`);
  const hasTarget = await exists(targetPath);
  const hasOrigin = await exists(originPath);

  let sourcePath;

  if (hasOrigin) {
    sourcePath = originPath;
    console.log(`ℹ️ 使用源文件: ${originPath}`);
  } else if (hasTarget) {
    await fs.copyFile(targetPath, originPath);
    sourcePath = originPath;
    console.log(`📦 已复制源文件: ${originPath}`);
  } else {
    throw new Error(`未找到 SVG 文件: ${targetPath} 或 ${originPath}`);
  }

  const svg = await fs.readFile(sourcePath, 'utf8');
  const originalSize = Buffer.byteLength(svg);

  const convertShapesToPath = {
    name: 'convertAllShapesToPath',
    fn() {
      return {
        element: {
          enter(node) {
            const { name, attributes } = node;
            let d;

            if (name === 'rect') {
              if (attributes.width === undefined || attributes.height === undefined) return;
              const x = Number(attributes.x || 0);
              const y = Number(attributes.y || 0);
              const width = Number(attributes.width);
              const height = Number(attributes.height);

              const rx = attributes.rx || attributes.ry;
              const ry = attributes.ry || attributes.rx;

              if (rx && ry) {
                d = `M${x + rx} ${y}H${Number(x) + Number(width) - Number(rx)}A${rx} ${ry} 0 0 1 ${Number(x) + Number(width)} ${Number(y) + Number(ry)}V${Number(y) + Number(height) - Number(ry)}A${rx} ${ry} 0 0 1 ${Number(x) + Number(width) - Number(rx)} ${Number(y) + Number(height)}H${Number(x) + Number(rx)}A${rx} ${ry} 0 0 1 ${x} ${Number(y) + Number(height) - Number(ry)}V${Number(y) + Number(ry)}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`;
              } else {
                d = `M${x} ${y}H${Number(x) + Number(width)}V${Number(y) + Number(height)}H${x}Z`;
              }

              delete attributes.x;
              delete attributes.y;
              delete attributes.width;
              delete attributes.height;
              delete attributes.rx;
              delete attributes.ry;
            } else if (name === 'circle') {
              if (attributes.cx === undefined || attributes.cy === undefined || attributes.r === undefined) return;
              const cx = attributes.cx;
              const cy = attributes.cy;
              const r = attributes.r;
              d = `M${Number(cx) + Number(r)} ${cy}A${r} ${r} 0 1 0 ${Number(cx) - Number(r)} ${cy}A${r} ${r} 0 1 0 ${Number(cx) + Number(r)} ${cy}Z`;
              delete attributes.cx;
              delete attributes.cy;
              delete attributes.r;
            } else if (name === 'ellipse') {
              if (attributes.cx === undefined || attributes.cy === undefined || attributes.rx === undefined || attributes.ry === undefined) return;
              const cx = attributes.cx;
              const cy = attributes.cy;
              const rx = attributes.rx;
              const ry = attributes.ry;
              d = `M${Number(cx) + Number(rx)} ${cy}A${rx} ${ry} 0 1 0 ${Number(cx) - Number(rx)} ${cy}A${rx} ${ry} 0 1 0 ${Number(cx) + Number(rx)} ${cy}Z`;
              delete attributes.cx;
              delete attributes.cy;
              delete attributes.rx;
              delete attributes.ry;
            } else if (name === 'line') {
              if (attributes.x1 === undefined || attributes.y1 === undefined || attributes.x2 === undefined || attributes.y2 === undefined) return;
              d = `M${attributes.x1} ${attributes.y1}L${attributes.x2} ${attributes.y2}`;
              delete attributes.x1;
              delete attributes.y1;
              delete attributes.x2;
              delete attributes.y2;
            } else if (name === 'polyline' || name === 'polygon') {
              if (!attributes.points) return;
              const points = attributes.points.trim().split(/[\s,]+/).filter(Boolean);
              if (points.length < 4) return;
              d = `M${points[0]} ${points[1]}`;
              for (let index = 2; index < points.length; index += 2) {
                d += `L${points[index]} ${points[index + 1]}`;
              }
              if (name === 'polygon') d += 'Z';
              delete attributes.points;
            } else {
              return;
            }

            node.name = 'path';
            attributes.d = d;
          }
        }
      };
    }
  };

  const result = optimize(svg, {
    multipass: true,
    plugins: [
      convertShapesToPath,
      {
        name: 'preset-default',
        params: {
          overrides: {
            convertShapeToPath: false
          }
        }
      },
      'convertShapeToPath'
    ]
  });

  if (result.error) {
    throw new Error(result.error);
  }

  const tempPath = path.join(dir, `.${baseName}-compress-${process.pid}.svg`);

  try {
    await fs.writeFile(tempPath, result.data, 'utf8');
    await fs.rename(tempPath, targetPath);
  } finally {
    await fs.unlink(tempPath).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }

  const compressedSize = Buffer.byteLength(result.data);
  console.log(`✅ SVG 压缩完成: ${targetPath}`);
  console.log(`   文件大小: ${originalSize} -> ${compressedSize} 字节`);
  console.log(`   保留源文件: ${originPath}`);
}

main().catch((error) => {
  console.error('❌ SVG 压缩失败:', error.message);
  process.exitCode = 1;
});
