const { readdir, writeFile } = require("node:fs/promises");
const path = require("node:path");

const directory = __dirname;
const shareDirectory = path.join(directory, "share");
const outputFile = path.join(directory, "media-manifest.json");
const imageExtensions = new Set([
  ".avif",
  ".gif",
  ".jpeg",
  ".jpg",
  ".png",
  ".svg",
  ".webp",
]);
const videoExtensions = new Set([".m4v", ".mov", ".mp4", ".ogv", ".webm"]);

async function collectFiles(relativeDirectory = "") {
  const absoluteDirectory = path.join(shareDirectory, relativeDirectory);
  const entries = await readdir(absoluteDirectory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = path.posix.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(relativePath)));
    } else if (entry.isFile()) {
      files.push(relativePath);
    }
  }

  return files;
}

async function main() {
  const files = (await collectFiles()).sort((left, right) =>
    left.localeCompare(right, "zh-CN"),
  );
  const manifest = files.map((relativePath) => {
    const extension = path.extname(relativePath).toLowerCase();
    const pathParts = relativePath.split(path.sep);
    const folderParts = pathParts.slice(0, -1);
    const year = /^\d{4}$/.test(pathParts[0]) ? pathParts[0] : "其他";

    return {
      path: pathParts.join("/"),
      name: path.basename(relativePath),
      folder: folderParts.length ? folderParts.join("/") : "share",
      year,
      type: imageExtensions.has(extension)
        ? "image"
        : videoExtensions.has(extension)
          ? "video"
          : "file",
    };
  });

  await writeFile(outputFile, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Generated ${manifest.length} media entries in media-manifest.json`);
}

main().catch((error) => {
  console.error("Failed to generate media manifest from share/.", error);
  process.exitCode = 1;
});
