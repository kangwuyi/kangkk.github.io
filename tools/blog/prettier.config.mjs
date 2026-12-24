/** @type {import("prettier").Config} */
export default {
  // 1. 插件声明（需已通过 npm i -D prettier-plugin-ejs 安装在当前目录）
  plugins: ["prettier-plugin-ejs", "prettier-plugin-zh"],

  // 2. 基础排版
  printWidth: 100, // 单行最大字符数，超过自动折行（默认 80，前端/模板常用 100 或 120）
  tabWidth: 2, // 缩进空格数
  useTabs: false, // 使用空格缩进（true 为 Tab）
  endOfLine: "lf", // 统一使用 Linux/macOS 换行符（避免跨平台 Git 冲突）

  // 3. JS / TS / JSON 语法风格
  semi: true, // 语句末尾加分号
  singleQuote: false, // JS 字符串优先双引号（true 为单引号）
  quoteProps: "as-needed", // 对象属性仅在必要时加引号
  trailingComma: "es5", // 多行对象/数组末尾保留逗号（"all" | "es5" | "none"）
  bracketSpacing: true, // 对象花括号内侧加空格：{ foo: bar }
  arrowParens: "always", // 单参数箭头函数保留括号：(x) => x

  // 4. HTML / EJS / JSX 标签风格
  jsxSingleQuote: false, // JSX 中使用双引号
  bracketSameLine: true, // 多行 HTML/EJS 标签的闭合尖括号 `>` 单独放一行（true 则紧跟最后一个属性）
  singleAttributePerLine: false, // 是否强制每个 HTML 属性独占一行
  htmlWhitespaceSensitivity: "css", // 尊重 CSS display 属性处理 HTML 空白符（"css" | "strict" | "ignore"）

  // 5. Markdown / 注释
  proseWrap: "preserve", // Markdown 文本保持原有折行（"always" | "never" | "preserve"）
  // 关闭嵌入代码的自动格式化
  // embeddedLanguageFormatting: "off",
  // 6. 针对特定文件类型的差异化覆盖
  overrides: [
    {
      files: ["*.json", "*.jsonc"],
      options: {
        trailingComma: "none", // 标准 JSON 禁止尾随逗号
      },
    },
    {
      files: ["*.md"],
      options: {
        tabWidth: 2,
      },
    },
  ],
};
