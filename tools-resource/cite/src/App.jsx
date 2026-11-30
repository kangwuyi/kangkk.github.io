import { useEffect, useMemo, useState } from "react";

const STYLES = [
  { id: "apa", name: "APA", detail: "第 7 版", color: "lavender" },
  { id: "mla", name: "MLA", detail: "第 9 版", color: "peach" },
  { id: "chicago", name: "Chicago", detail: "第 17 版", color: "blue" },
  { id: "harvard", name: "Harvard", detail: "Author–Date", color: "lavender" },
  { id: "vancouver", name: "Vancouver", detail: "ICMJE", color: "peach" },
  { id: "ieee", name: "IEEE", detail: "Citation Style", color: "blue" },
  { id: "turabian", name: "Turabian", detail: "第 9 版", color: "lavender" },
  { id: "ama", name: "AMA", detail: "第 11 版", color: "lavender" },
  { id: "cse", name: "CSE", detail: "科学学术规范", color: "blue" },
  { id: "acs", name: "ACS", detail: "化学规范", color: "peach" },
  { id: "oscola", name: "OSCOLA", detail: "第 4 版", color: "lavender" },
  { id: "mhra", name: "MHRA", detail: "第 4 版", color: "peach" },
  { id: "apsa", name: "APSA", detail: "第 5 版", color: "blue" },
  { id: "bluebook", name: "Bluebook", detail: "第 21 版", color: "lavender" },
  { id: "aglc", name: "AGLC", detail: "第 4 版", color: "mint" },
  { id: "gbt", name: "GB/T 7714", detail: "2015", color: "mint" },
];

const TYPES = [
  { id: "book", name: "书籍", icon: "▤" },
  { id: "article", name: "期刊文章", icon: "▥" },
  { id: "chapter", name: "图书章节", icon: "§" },
  { id: "website", name: "网页", icon: "↗" },
  { id: "newspaper", name: "报纸文章", icon: "▤" },
  { id: "magazine", name: "杂志文章", icon: "▥" },
  { id: "thesis", name: "学位论文", icon: "⌂" },
  { id: "conference", name: "会议论文", icon: "▦" },
  { id: "report", name: "技术报告", icon: "▧" },
  { id: "standard", name: "标准", icon: "✓" },
  { id: "patent", name: "专利", icon: "P" },
  { id: "dataset", name: "数据集", icon: "DB" },
  { id: "software", name: "软件", icon: "⌘" },
  { id: "encyclopedia", name: "百科 / 手册", icon: "A" },
  { id: "audiovisual", name: "音视频", icon: "▶" },
  { id: "manuscript", name: "手稿 / 档案", icon: "≡" },
  { id: "blog", name: "博客文章", icon: "B" },
  { id: "social", name: "社交媒体", icon: "@" },
  { id: "press", name: "新闻发布会 / 通稿", icon: "PR" },
  { id: "interview", name: "访谈", icon: "说" },
  { id: "lecture", name: "讲座 / 课堂材料", icon: "课" },
  { id: "map", name: "地图", icon: "地" },
  { id: "artwork", name: "艺术作品", icon: "画" },
  { id: "image", name: "图片 / 图表", icon: "图" },
  { id: "email", name: "电子邮件", icon: "✉" },
  { id: "legal", name: "判例 / 法律案例", icon: "§" },
  { id: "legislation", name: "法规 / 法令", icon: "法" },
  { id: "government", name: "政府文件", icon: "府" },
  { id: "monograph-extracted", name: "专著析出文献", icon: "A" },
  { id: "serial", name: "连续出版物", icon: "G" },
  { id: "serial-extracted", name: "连续出版物析出文献", icon: "J" },
  { id: "ancient", name: "古籍", icon: "O" },
  { id: "compilation", name: "汇编", icon: "G" },
  { id: "reference-tool", name: "参考工具", icon: "K" },
  { id: "search-tool", name: "检索工具", icon: "W" },
  { id: "bulletin", name: "电子公告", icon: "EB" },
  { id: "regulation", name: "条例", icon: "条例" },
  { id: "other", name: "其他文献", icon: "Z" },
];

const GB_T_FORMATS = {
  book: "著者. 题名[M]. 出版地: 出版者, 出版年.",
  article: "著者. 题名[J]. 刊名, 出版年, 卷(期):页码. DOI.",
  chapter: "析出文献著者. 析出题名[A]//专著编者. 专著名. 出版地: 出版者, 出版年: 页码.",
  website: "著者. 网页题名[EB/OL]. 网站名, 发布日期[引用日期]. URL.",
  newspaper: "著者. 篇名[N]. 报纸名, 出版日期(版次).",
  magazine: "著者. 篇名[J]. 杂志名, 出版年, 卷(期):页码.",
  thesis: "著者. 题名[D]. 出版地: 学位授予单位, 出版年.",
  conference: "著者. 论文题名[C]//会议录名. 出版地: 出版者, 出版年: 页码.",
  report: "著者. 报告题名[R]. 出版地: 报告机构, 出版年. 报告编号.",
  standard: "标准编号. 标准名称[S]. 出版地: 发布机构, 出版年.",
  patent: "专利权人. 专利题名: 国别, 专利号[P]. 公告日期.",
  dataset: "著者. 数据集名称[DB/OL]. 版本. 发布机构, 出版年[引用日期]. DOI/URL.",
  software: "著者. 软件名称: 版本[CP/OL]. 发布机构, 出版年[引用日期]. URL.",
  encyclopedia: "条目著者. 条目名[K]//编者. 工具书名. 出版地: 出版者, 出版年: 页码.",
  audiovisual: "责任者. 题名[Z]. 制作地: 制作者, 出版年.",
  manuscript: "责任者. 档案题名[G]. 收藏机构, 收藏地, 年份. 档案号.",
  blog: "著者. 博文题名[EB/OL]. 博客名, 发布日期[引用日期]. URL.",
  social: "著者. 帖文内容[EB/OL]. 社交平台, 发布日期[引用日期]. URL.",
  press: "发布机构. 新闻通稿题名[EB/OL]. 发布日期[引用日期]. URL.",
  interview: "受访者. 访谈题名[Z]. 采访者, 访谈日期.",
  lecture: "讲者. 讲座题名[Z]. 主办机构, 讲座日期, 地点.",
  map: "制图者. 地图题名[Z]. 出版地: 出版者, 出版年.",
  artwork: "创作者. 作品名[Z]. 创作年份, 收藏机构, 收藏地.",
  image: "创作者. 图片题名[Z]. 发布机构, 出版年[引用日期]. URL.",
  email: "发件人. 邮件主题[Z]. 收件人, 发送日期.",
  legal: "案件名称. 案号, 审理法院, 裁判日期.",
  legislation: "法规名称. 发布机关, 发布日期, 法规编号.",
  government: "发布机构. 文件题名[Z]. 出版地: 发布机构, 出版年. 文件编号.",
  "monograph-extracted": "析出文献著者. 析出题名[A]//专著编者. 专著名. 出版地: 出版者, 出版年: 页码.",
  serial: "连续出版物名称[J]. 出版地: 出版者, 起止年, 卷(期).",
  "serial-extracted": "析出文献著者. 析出题名[J]. 连续出版物名, 出版年, 卷(期):页码.",
  ancient: "责任者. 古籍名[O]. 版本信息. 收藏机构或出版信息.",
  compilation: "编者. 汇编名[G]. 出版地: 出版者, 出版年.",
  "reference-tool": "责任者. 参考工具名[K]. 版本. 出版地: 出版者, 出版年.",
  "search-tool": "责任者. 检索工具名[W/OL]. 发布机构, 出版年[引用日期]. URL.",
  bulletin: "发布者. 公告题名[EB/OL]. 发布日期[引用日期]. URL.",
  regulation: "条例名称. 发布机关, 发布日期, 条例编号.",
  other: "著者. 文献题名[Z]. 出版地: 出版者, 出版年.",
};

const EXAMPLE_FIELDS = {
  author: "张明",
  title: "学术引用规范示例",
  year: "2024",
  month: "5",
  day: "20",
  publisher: "学术出版社",
  journal: "学术研究",
  containerTitle: "学术写作与研究方法",
  editor: "李华",
  volume: "12",
  issue: "3",
  pages: "25—36",
  edition: "第2版",
  url: "https://example.org/reference",
  accessed: "2025年3月8日",
  doi: "10.1234/example.2024.001",
  institution: "示例大学",
  city: "北京",
  organization: "示例研究院",
  reportNumber: "示例报告-2024-01",
  standardNumber: "GB/T 7714—2015",
  patentNumber: "CN 123456789 A",
  country: "中国",
  version: "2.0",
  archive: "国家档案馆",
  medium: "网络资源",
  caseName: "张某诉某公司案",
  court: "北京市第一中级人民法院",
  caseNumber: "(2024)京01民终123号",
  lawNumber: "主席令第1号",
  jurisdiction: "中华人民共和国",
  communicator: "李华",
  carrier: "OL",
  serialTitle: "学术研究",
  volumeRange: "12(1—4)",
};

const EMPTY_REFERENCE = {
  type: "book",
  author: "",
  title: "",
  year: "",
  month: "",
  day: "",
  publisher: "",
  journal: "",
  containerTitle: "",
  editor: "",
  volume: "",
  issue: "",
  pages: "",
  edition: "",
  url: "",
  accessed: "",
  doi: "",
  institution: "",
  city: "",
  organization: "",
  reportNumber: "",
  standardNumber: "",
  patentNumber: "",
  country: "",
  version: "",
  archive: "",
  medium: "",
  caseName: "",
  court: "",
  caseNumber: "",
  lawNumber: "",
  jurisdiction: "",
  communicator: "",
  carrier: "OL",
  databaseName: "",
  seriesTitle: "",
  serialTitle: "",
  volumeRange: "",
  catalogName: "",
  conferenceName: "",
};

const STORAGE_KEY = "cite-tool-references-v1";

function loadReferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("读取本地引用失败", error);
    return [];
  }
}

function splitAuthors(value) {
  return value
    .split(/\s*;\s*|\s+\band\b\s+/i)
    .map((author) => author.trim())
    .filter(Boolean);
}

function splitPersonName(author) {
  if (author.includes(",")) {
    const [surname, given = ""] = author.split(",").map((part) => part.trim());
    return { surname, given };
  }
  const parts = author.trim().split(/\s+/);
  if (parts.length === 1) return { surname: parts[0], given: "" };
  return { surname: parts.at(-1), given: parts.slice(0, -1).join(" ") };
}

function apaInitials(given) {
  return given
    .replace(/[.]/g, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}.`)
    .join("- ");
}

function apaPerson(author) {
  const { surname, given } = splitPersonName(author);
  if (/[\u3400-\u9fff]/.test(surname) && !given) return surname;
  if (!given) return surname;
  return `${surname}, ${apaInitials(given)}`;
}

function mlaPerson(author, first = false) {
  const { surname, given } = splitPersonName(author);
  if (/[\u3400-\u9fff]/.test(surname) && !given) return surname;
  if (!given) return surname;
  return first ? `${surname}, ${given}` : `${given} ${surname}`;
}

function authorsFor(style, value) {
  const authors = value
    .split(/\s*;\s*|\s+\band\b\s+/i)
    .map((author) => author.trim())
    .filter(Boolean);

  if (!authors.length) return "";
  if (style === "gbt") {
    if (authors.length <= 3) return authors.join(", ");
    return `${authors.slice(0, 3).join(", ")}, 等`;
  }
  if (style === "mla") {
    if (authors.length === 1) return mlaPerson(authors[0], true);
    if (authors.length === 2) return `${mlaPerson(authors[0], true)}, and ${mlaPerson(authors[1])}`;
    return `${mlaPerson(authors[0], true)}, et al.`;
  }
  if (style === "chicago") {
    if (authors.length === 1) return mlaPerson(authors[0], true);
    if (authors.length === 2) return `${mlaPerson(authors[0], true)}, and ${mlaPerson(authors[1])}`;
    if (authors.length <= 10) {
      return `${authors.slice(0, -1).map((author, index) => index === 0 ? mlaPerson(author, true) : mlaPerson(author)).join(", ")}, and ${mlaPerson(authors.at(-1))}`;
    }
    return `${mlaPerson(authors[0], true)}, ${authors.slice(1, 7).map((author) => mlaPerson(author)).join(", ")}, …, ${mlaPerson(authors.at(-1))}`;
  }
  if (style === "apa") {
    const formatted = authors.map(apaPerson);
    if (authors.length === 1) return formatted[0];
    if (authors.length === 2) return `${formatted[0]} & ${formatted[1]}`;
    if (authors.length <= 20) {
      return `${formatted.slice(0, -1).join(", ")}, & ${formatted.at(-1)}`;
    }
    return `${formatted.slice(0, 19).join(", ")}, … ${formatted.at(-1)}`;
  }
  return authors.join(", ");
}

function cleanDoi(value) {
  return value ? value.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, "") : "";
}

function normalizeUrl(value) {
  return value ? value.trim() : "";
}

function bibliographySortKey(reference) {
  const authors = splitAuthors(reference.author);
  return (authors[0] || reference.title || "")
    .trim()
    .toLocaleLowerCase("zh-CN");
}

function formattedCitation(reference, style) {
  const {
    type,
    author,
    title,
    year,
    month,
    day,
    publisher,
    journal,
    volume,
    issue,
    pages,
    edition,
    url,
    accessed,
    doi,
    institution,
    city,
    containerTitle,
    editor,
    organization,
    reportNumber,
    standardNumber,
    patentNumber,
    country,
    version,
    archive,
    medium,
    caseName,
    court,
    caseNumber,
    lawNumber,
    jurisdiction,
    communicator,
    carrier,
    databaseName,
    seriesTitle,
    serialTitle,
    volumeRange,
    catalogName,
    conferenceName,
  } = reference;
  const name = authorsFor(style, author);
  const cleanUrl = normalizeUrl(url);
  const doiUrl = cleanDoi(doi);
  const dateText = [year, month, day].filter(Boolean).join("-");
  const container = containerTitle || journal || "";
  const organizationText = organization || institution || publisher || "";
  const link = doiUrl ? `https://doi.org/${doiUrl}` : cleanUrl;
  const linkSuffix = link ? ` ${link}` : "";
  const date = [
    year && `${year}年`,
    month && `${month}月`,
    day && `${day}日`,
  ].filter(Boolean).join("");
  const apaDate = [year, month && day ? `${month}月 ${day}日` : month && `${month}月`]
    .filter(Boolean)
    .join(", ");
  const pageText = pages ? (style === "gbt" ? `: ${pages}` : `, ${pages}`) : "";
  const gbtTypeCode = {
    book: "M",
    "monograph-extracted": "A",
    chapter: "A",
    conference: "C",
    newspaper: "N",
    article: "J",
    serial: "J",
    "serial-extracted": "J",
    thesis: "D",
    standard: "S",
    report: "R",
    patent: "P",
    ancient: "O",
    compilation: "G",
    encyclopedia: "K",
    "reference-tool": "K",
    "search-tool": "W",
    dataset: "DB",
    software: "CP",
    bulletin: "EB",
    blog: "EB",
    social: "EB",
    press: "EB",
    website: "EB",
    legislation: "Z",
    regulation: "Z",
    government: "Z",
    other: "Z",
  }[type] || "Z";
  const carrierCode = carrier && ["OL", "CD", "MT", "DK"].includes(carrier) ? carrier : "OL";
  const gbtCarrierSuffix = ["website", "dataset", "software", "bulletin", "search-tool", "blog", "social", "press"].includes(type)
    ? `/${carrierCode}`
    : "";

  if (style === "apa") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. ${journal || "期刊名"}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `, ${pages}` : ""}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "chapter") {
      return `${authorText}(${year || "n.d."}). ${title || "章节标题"}。In ${editor ? `${editor} (Ed.)` : ""}, ${container || "图书名称"}${pages ? ` (pp. ${pages})` : ""}${edition ? ` (${edition} ed.)` : ""}. ${publisher || "出版商"}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "newspaper" || type === "magazine") {
      return `${authorText}(${dateText || "n.d."}). ${title || "标题"}. ${container || "刊物名称"}${pages ? `, ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}(${apaDate || "n.d."}). ${title || "标题"}. ${publisher ? `${publisher}. ` : ""}${cleanUrl}${accessed ? ` (检索于 ${accessed})` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"} [${edition || "学位论文"}${institution ? `, ${institution}` : ""}].${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "conference") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. In ${journal || "会议名称"}${pages ? ` (pp. ${pages})` : ""}.${publisher ? ` ${publisher}.` : ""}${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "report") {
      return `${authorText}(${year || "n.d."}). ${title || "报告标题"}${reportNumber ? ` (${reportNumber})` : ""}. ${organizationText || "机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "standard") {
      return `${authorText}(${year || "n.d."}). ${standardNumber || "标准编号"}: ${title || "标准名称"}. ${organizationText || "机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "patent") {
      return `${authorText}(${year || "n.d."}). ${title || "专利名称"}${patentNumber ? ` (Patent ${patentNumber})` : ""}.${link ? ` ${link}` : ""}`;
    }
    if (type === "dataset") {
      return `${authorText}(${year || "n.d."}). ${title || "数据集名称"}${version ? ` (Version ${version})` : ""} [Data set]. ${publisher || organizationText || "发布机构"}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "software") {
      return `${authorText}(${year || "n.d."}). ${title || "软件名称"}${version ? ` (Version ${version})` : ""} [Computer software]. ${publisher || organizationText || "开发机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "audiovisual") {
      return `${authorText}(${year || "n.d."}). ${title || "音视频名称"} [${medium || "Media"}]. ${organizationText || publisher || "发布机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "manuscript") {
      return `${authorText}(${year || "n.d."}). ${title || "手稿名称"} [${medium || "Manuscript"}]. ${archive || "档案馆"}${institution ? `, ${institution}` : ""}.${link ? ` ${link}` : ""}`;
    }
    if (type === "encyclopedia") {
      return `${authorText}(${year || "n.d."}). ${title || "条目标题"}. In ${editor ? `${editor} (Ed.)` : ""}, ${containerTitle || "辞书名称"}${edition ? ` (${edition})` : ""}${pages ? ` (pp. ${pages})` : ""}. ${publisher || organizationText || "出版商"}${link ? `. ${link}` : "."}`;
    }
    return `${authorText}(${year || "n.d."}). ${title || "标题"}${edition ? ` (${edition} ed.)` : ""}. ${publisher || "出版商"}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }

  if (style === "mla") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"}${volume ? `, vol. ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${year ? `, ${year}` : ""}${pages ? `, pp. ${pages}` : ""}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${publisher || "网站名称"}${date ? `, ${date}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}${title || "标题"}. ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}. ${edition || "学位论文"}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}. ${publisher || "出版商"}${year ? `, ${year}` : ""}${edition ? `, ${edition} ed.` : ""}.`;
  }

  if (style === "chicago") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"}${volume ? ` ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${year ? ` (${year})` : ""}${pages ? `: ${pages}` : ""}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${publisher || "网站名称"}${date ? `, ${date}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}"${title || "标题"}." ${edition || "学位论文"}, ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}${year ? `, ${year}` : ""}.`;
  }

  if (style === "harvard" || style === "turabian") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "magazine" || type === "newspaper") {
      return `${authorText}(${year || "n.d."}) '${title || "标题"}', ${container || "刊名"}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `, pp. ${pages}` : ""}.${link ? ` Available at: ${link}` : ""}${accessed ? ` (Accessed: ${accessed})` : ""}`;
    }
    if (type === "chapter") {
      return `${authorText}(${year || "n.d."}) '${title || "章节标题"}', in ${editor ? `${editor} (ed.)` : "编者未填写"}, ${container || "图书名称"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}${pages ? `, pp. ${pages}` : ""}.`;
    }
    if (type === "website") {
      return `${authorText}(${year || "n.d."}) '${title || "标题"}'. ${publisher || organizationText || "网站名称"}${dateText ? `, ${dateText}` : ""}.${link ? ` Available at: ${link}` : ""}${accessed ? ` (Accessed: ${accessed})` : ""}`;
    }
    if (type === "report") {
      return `${authorText}(${year || "n.d."}) ${title || "报告标题"}${reportNumber ? ` (${reportNumber})` : ""}. ${organizationText || "机构"}${link ? ` Available at: ${link}` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}(${year || "n.d."}) '${title || "标题"}'. ${edition || "学位论文"}, ${institution || publisher || "授予单位"}${link ? `. Available at: ${link}` : "."}`;
    }
    if (type === "conference") {
      return `${authorText}(${year || "n.d."}) '${title || "标题"}', ${container || "会议名称"}${pages ? `, pp. ${pages}` : ""}.${link ? ` Available at: ${link}` : ""}`;
    }
    if (type === "standard") {
      return `${authorText}(${year || "n.d."}) ${standardNumber || "标准编号"}: ${title || "标准名称"}. ${organizationText || "标准发布机构"}${link ? `. Available at: ${link}` : "."}`;
    }
    if (type === "patent") {
      return `${authorText}(${year || "n.d."}) ${title || "专利名称"}${patentNumber ? `, 专利号 ${patentNumber}` : ""}. ${country || "国家"}${link ? `. Available at: ${link}` : "."}`;
    }
    if (type === "dataset") {
      return `${authorText}(${year || "n.d."}) ${title || "数据集名称"}${version ? ` (版本 ${version})` : ""} [Dataset]. ${publisher || organizationText || "发布机构"}${doiUrl ? `. https://doi.org/${doiUrl}` : cleanUrl ? `. ${cleanUrl}` : "."}`;
    }
    if (type === "software") {
      return `${authorText}(${year || "n.d."}) ${title || "软件名称"}${version ? ` (版本 ${version})` : ""} [Computer software]. ${publisher || organizationText || "开发机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "audiovisual") {
      return `${authorText}(${year || "n.d."}) ${title || "音视频名称"}${medium ? ` [${medium}]` : ""}. ${publisher || organizationText || "发布机构"}${link ? `. ${link}` : "."}`;
    }
    if (type === "manuscript") {
      return `${authorText}(${year || "n.d."}) ${title || "手稿名称"} [Manuscript]. ${archive || "档案馆"}${institution ? `, ${institution}` : ""}.${link ? ` ${link}` : ""}`;
    }
    return `${authorText}(${year || "n.d."}) ${title || "标题"}${edition ? ` (${edition} ed.)` : ""}.${city ? ` ${city}:` : ""} ${publisher || organizationText || "出版商"}${link ? `. ${link}` : "."}`;
  }

  if (style === "vancouver") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article") {
      return `${authorText}${title || "标题"}. ${container || "期刊名"} ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.${doiUrl ? ` doi:${doiUrl}` : cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (type === "chapter") {
      return `${authorText}${title || "章节标题"}. In: ${editor ? `${editor}, editor. ` : ""}${container || "图书名称"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}; ${year || ""}${pages ? `. p. ${pages}` : "."}`;
    }
    if (type === "conference") {
      return `${authorText}${title || "标题"}. In: ${container || "会议名称"}${year ? `; ${year}` : ""}${city ? ` ${city}` : ""}.${publisher ? ` ${publisher};` : ""}${year ? ` ${year}` : ""}${pages ? `. p. ${pages}` : ""}.`;
    }
    if (type === "thesis") {
      return `${authorText}${title || "标题"} [${edition || "dissertation"}]. ${city ? `${city}: ` : ""}${institution || publisher || "授予单位"}; ${year || ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}${title || "标题"} [Internet]. ${organizationText || "网站名称"}; ${year || ""}${dateText ? ` [cited ${accessed || dateText}]` : ""}. Available from: ${cleanUrl || "链接未填写"}`;
    }
    if (type === "report") {
      return `${authorText}${title || "报告标题"}${reportNumber ? `. Report No.: ${reportNumber}` : ""}. ${city ? `${city}: ` : ""}${organizationText || "机构"}; ${year || ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (type === "standard") {
      return `${organizationText || "标准发布机构"} ${standardNumber || ""}. ${title || "标准名称"}. ${city ? `${city}: ` : ""}${organizationText || "机构"}; ${year || ""}.`;
    }
    if (type === "patent") {
      return `${authorText}${title || "专利名称"}${patentNumber ? `; patent ${patentNumber}` : ""}. ${country || ""}; ${year || ""}.`;
    }
    if (type === "dataset") {
      return `${authorText}${title || "数据集名称"} [dataset]${version ? `; version ${version}` : ""}. ${publisher || organizationText || "发布机构"}; ${year || ""}.${doiUrl ? ` doi:${doiUrl}` : cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (type === "software") {
      return `${authorText}${title || "软件名称"} [computer software]${version ? `. Version ${version}` : ""}. ${publisher || organizationText || "开发机构"}; ${year || ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (["audiovisual", "manuscript", "encyclopedia", "magazine", "newspaper"].includes(type)) {
      return `${authorText}${title || "标题"}${medium ? ` [${medium}]` : ""}. ${container || organizationText || publisher || "发布机构"}; ${year || ""}.${link ? ` Available from: ${link}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || organizationText || "出版商"}; ${year || ""}.`;
  }

  if (style === "ieee") {
    const authorText = name ? `${name}, ` : "";
    if (type === "article") {
      return `[1] ${authorText}"${title || "标题"}," ${container || "期刊名"}${volume ? `, vol. ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${pages ? `, pp. ${pages}` : ""}${year ? `, ${year}` : ""}.${doiUrl ? ` doi: ${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "conference") {
      return `[1] ${authorText}"${title || "标题"}," in ${container || "会议名称"}${pages ? `, pp. ${pages}` : ""}${year ? `, ${year}` : ""}.${doiUrl ? ` doi: ${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "chapter") {
      return `[1] ${authorText}"${title || "章节标题"}," in ${container || "图书名称"}${editor ? `, ${editor}, Ed.` : ""}.${city ? ` ${city}:` : ""} ${publisher || "出版商"}${year ? `, ${year}` : ""}${pages ? `, pp. ${pages}` : ""}.`;
    }
    if (type === "thesis") {
      return `[1] ${authorText}${title || "标题"}${edition ? `, ${edition}` : ", Ph.D. dissertation"}${institution ? `, ${institution}` : ""}${year ? `, ${year}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "report" || type === "standard") {
      return `[1] ${authorText}${type === "standard" ? `${standardNumber || ""} ` : ""}${title || "报告或标准标题"}${reportNumber ? `, Rep. ${reportNumber}` : ""}, ${organizationText || "机构"}${year ? `, ${year}` : ""}.${link ? ` ${link}` : ""}`;
    }
    if (type === "patent") {
      return `[1] ${authorText}${title || "专利名称"}${patentNumber ? `, ${country || ""} Patent ${patentNumber}` : ""}${year ? `, ${year}` : ""}.`;
    }
    if (["dataset", "software", "audiovisual", "website", "manuscript", "encyclopedia", "magazine", "newspaper"].includes(type)) {
      return `[1] ${authorText}${title || "标题"}${medium ? ` [${medium}]` : ""}${version ? `, ver. ${version}` : ""}.${publisher || organizationText ? ` ${publisher || organizationText}` : ""}${year ? `, ${year}` : ""}.${link ? ` ${link}` : ""}`;
    }
    return `[1] ${authorText}${title || "标题"}${edition ? `, ${edition} ed.` : ""}.${city ? ` ${city}:` : ""} ${publisher || "出版商"}${year ? `, ${year}` : ""}.`;
  }

  if (["ama", "cse", "acs"].includes(style)) {
    const authorText = name ? `${name}. ` : "";
    if (style === "ama") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"}. ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.${doiUrl ? ` doi:${doiUrl}` : ""}`;
      if (type === "chapter") return `${authorText}${title || "章节标题"}. In: ${editor ? `${editor}, ed. ` : ""}${container || "图书名称"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}; ${year || ""}${pages ? `:${pages}` : ""}.`;
      if (type === "website") return `${authorText}${title || "标题"}. ${publisher || organizationText || "网站名称"}. Published ${dateText || year || ""}. ${link ? `Accessed ${accessed || ""}. ${link}` : ""}`;
      if (type === "report") return `${authorText}${title || "报告标题"}${reportNumber ? `. ${reportNumber}` : ""}. ${organizationText || "机构"}; ${year || ""}.${link ? ` ${link}` : ""}`;
      if (type === "dataset") return `${authorText}${title || "数据集名称"}${version ? `. Version ${version}` : ""}. ${publisher || organizationText || "发布机构"}; ${year || ""}.${doiUrl ? ` doi:${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (style === "cse") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"}. ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.${doiUrl ? ` doi:${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
      if (type === "book" || type === "chapter") return `${authorText}${title || "书名或章节标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}; ${year || ""}${pages ? `. ${pages} p` : ""}.`;
      if (type === "report") return `${authorText}${title || "报告标题"}${reportNumber ? `. ${reportNumber}` : ""}. ${organizationText || "机构"}; ${year || ""}.${link ? ` ${link}` : ""}`;
    }
    if (style === "acs") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"} ${year || ""}, ${volume || ""}${issue ? ` (${issue})` : ""}${pages ? `, ${pages}` : ""}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
      if (type === "chapter") return `${authorText}${title || "章节标题"}. In ${container || "图书名称"}${editor ? `; ${editor}, Ed.` : ""}; ${publisher || "出版商"}: ${city || ""}, ${year || ""}${pages ? `; pp ${pages}` : ""}.`;
      if (type === "dataset") return `${authorText}${title || "数据集名称"}${version ? `, ${version}` : ""}. ${publisher || organizationText || "发布机构"}, ${year || ""}.${doiUrl ? ` https://doi.org/${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${publisher || organizationText || "出版商"}; ${year || ""}.${link ? ` ${link}` : ""}`;
  }

  if (["oscola", "mhra", "apsa", "bluebook", "aglc"].includes(style)) {
    const authorText = name ? `${name}. ` : "";
    if (style === "oscola" || style === "bluebook" || style === "aglc") {
      if (type === "legal" || type === "legislation") {
        if (style === "oscola") return `${title || caseName || "判例名称"}${caseNumber ? ` [${year || ""}] ${caseNumber}` : ""}${court ? ` (${court})` : ""}${pages ? ` [${pages}]` : ""}.`;
        if (style === "bluebook") return `${title || caseName || "Case Name"}${caseNumber ? `, ${caseNumber}` : ""}${pages ? ` (${court || "Court"} ${year || ""})` : ""}.`;
        return `${title || caseName || "判例名称"}${caseNumber ? ` (${caseNumber})` : ""}${court ? ` (${court})` : ""}${year ? ` [${year}]` : ""}${pages ? ` ${pages}` : ""}.`;
      }
      if (type === "legislation") return `${title || "法规名称"}${lawNumber ? ` (${lawNumber})` : ""}${jurisdiction ? ` (${jurisdiction})` : ""}${year ? ` ${year}` : ""}.`;
      if (type === "book") return `${authorText}${title || "书名"}${edition ? ` (${edition} edn` : ""}${edition ? `, ` : " ("}${year || "年份未填写"}${edition ? ")" : ")"}.`;
      if (type === "article") return `${authorText}'${title || "文章标题"}' (${year || "年份未填写"})${volume ? ` ${volume}` : ""}${issue ? `(${issue})` : ""}${journal ? ` ${journal}` : ""}${pages ? ` ${pages}` : ""}.`;
    }
    if (style === "mhra") {
      if (type === "book") return `${authorText}${title || "书名"}${edition ? `, ${edition} edn` : ""}. ${city ? `${city}: ` : ""}${publisher || "出版商"}${year ? `, ${year}` : ""}.`;
      if (type === "article") {
        return authorText + '"' + (title || "文章标题") + '," ' +
          (container || "期刊名") +
          (volume ? ", " + volume : "") +
          (issue ? "." + issue : "") +
          (year ? " (" + year + ")" : "") +
          (pages ? ", " + pages : "") +
          "." + linkSuffix;
      }
      if (type === "chapter") {
        return authorText + '"' + (title || "章节标题") + '," in ' +
          (container || "图书名称") +
          (editor ? ", ed. " + editor : "") +
          ". " + (city ? city + ": " : "") +
          (publisher || "出版商") +
          (year ? ", " + year : "") +
          (pages ? ", pp. " + pages : "") +
          ".";
      }
    }
    if (style === "apsa") {
      if (type === "article") {
        return authorText + (year || "n.d.") + '. "' + (title || "文章标题") + '." ' +
          (container || "期刊名") +
          (volume ? " " + volume : "") +
          (issue ? " (" + issue + ")" : "") +
          (pages ? ": " + pages : "") +
          "." + linkSuffix;
      }
      if (type === "book") return `${authorText}${year || "n.d."}. ${title || "书名"}${edition ? `. ${edition} ed.` : "."} ${city ? `${city}: ` : ""}${publisher || "出版商"}.`;
      if (type === "legal" || type === "legislation") return `${authorText}${title || caseName || "法律来源"}${year ? `. ${year}` : ""}${jurisdiction ? `. ${jurisdiction}` : ""}${caseNumber ? `, ${caseNumber}` : ""}.`;
    }
    return `${authorText}${title || "标题"}.${year ? ` ${year}` : ""}${container ? `. ${container}` : ""}${publisher ? `. ${publisher}` : ""}${link ? `. ${link}` : ""}`;
  }

  const gbtAuthor = name ? `${name}. ` : "";
  const gbtYear = year || "出版年不详";
  if (type === "article") {
    return `${gbtAuthor}${title || "标题"}[J]. ${journal || "期刊名"}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${doiUrl ? ` DOI: ${doiUrl}` : ""}`;
  }
  if (type === "serial") {
    return `${gbtAuthor}${title || "连续出版物名称"}[J]. ${publisher || "出版单位"}, ${gbtYear}${volumeRange ? `, ${volumeRange}` : ""}.${cleanUrl ? ` ${cleanUrl}${gbtCarrierSuffix}` : ""}`;
  }
  if (type === "serial-extracted") {
    return `${gbtAuthor}${title || "析出文献标题"}[J]. ${serialTitle || "连续出版物名称"}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${cleanUrl ? ` ${cleanUrl}${gbtCarrierSuffix}` : ""}`;
  }
  if (type === "monograph-extracted") {
    return `${gbtAuthor}${title || "析出文献标题"}[A]. ${editor ? `${editor}, 编. ` : ""}${containerTitle || "专著名称"}.${edition ? ` ${edition}版` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pageText}.${cleanUrl ? ` ${cleanUrl}${gbtCarrierSuffix}` : ""}`;
  }
  if (type === "thesis") {
    return `${gbtAuthor}${title || "标题"}[D]. ${city ? `${city}: ` : ""}${institution || publisher || "授予单位"}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "conference") {
    return `${gbtAuthor}${title || "标题"}[C]//${journal || "会议名称"}. ${city ? `${city}: ` : ""}${publisher || "出版者"}, ${gbtYear}${pageText}.${doiUrl ? ` DOI: ${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "chapter") {
    return `${gbtAuthor}${title || "章节标题"}[A]//${editor ? `${editor}, 编. ` : ""}${containerTitle || "图书名称"}. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pageText}.${link ? ` ${link}` : ""}`;
  }
  if (type === "newspaper") {
    return `${gbtAuthor}${title || "标题"}[N]. ${journal || "报纸名称"}, ${dateText || gbtYear}${pages ? `(${pages})` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "magazine") {
    return `${gbtAuthor}${title || "标题"}[J]. ${journal || "杂志名称"}, ${gbtYear}${issue ? `(${issue})` : ""}${pages ? `: ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "report") {
    return `${gbtAuthor}${title || "报告标题"}[R]. ${city ? `${city}: ` : ""}${organization || publisher || "机构"}, ${gbtYear}${reportNumber ? `. ${reportNumber}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "standard") {
    return `${gbtAuthor}${standardNumber || "标准编号"} ${title || "标准名称"}[S]. ${city ? `${city}: ` : ""}${organization || publisher || "标准发布机构"}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "patent") {
    return `${gbtAuthor}${title || "专利名称"}: ${country || "国家"}专利, ${patentNumber || "专利号"}[P]. ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "encyclopedia") {
    return `${gbtAuthor}${title || "条目标题"}[K]//${editor ? `${editor}, 编. ` : ""}${containerTitle || "辞书名称"}. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pages ? `. ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "audiovisual") {
    return `${gbtAuthor}${title || "音视频名称"}[Z]. ${organization || publisher || "发布机构"}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "manuscript") {
    return `${gbtAuthor}${title || "手稿名称"}[G]. ${archive || "档案馆"}${institution ? `, ${institution}` : ""}${city ? `, ${city}` : ""}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "ancient") {
    return `${gbtAuthor}${title || "古籍名称"}[O]. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${edition ? `. ${edition}版` : ""}.`;
  }
  if (type === "compilation") {
    return `${gbtAuthor}${title || "汇编名称"}[G]. ${editor ? `${editor}, 编. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版单位"}, ${gbtYear}${volumeRange ? `. ${volumeRange}` : ""}.${cleanUrl ? ` ${cleanUrl}${gbtCarrierSuffix}` : ""}`;
  }
  if (type === "reference-tool") {
    return `${gbtAuthor}${title || "参考工具名称"}[K]. ${city ? `${city}: ` : ""}${publisher || "出版单位"}, ${gbtYear}${edition ? `. ${edition}版` : ""}.${cleanUrl ? ` ${cleanUrl}${gbtCarrierSuffix}` : ""}`;
  }
  if (type === "search-tool") {
    return `${gbtAuthor}${title || "检索工具名称"}[W${gbtCarrierSuffix}]. ${publisher || "发布单位"}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "bulletin") {
    return `${gbtAuthor}${title || "电子公告"}[EB${gbtCarrierSuffix}]. ${publisher || "发布单位"}${dateText ? `, ${dateText}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "dataset") {
    return `${gbtAuthor}${title || "数据集名称"}[DB${gbtCarrierSuffix}]. ${publisher || organization || "发布机构"}, ${gbtYear}${version ? `. ${version}` : ""}.${doiUrl ? ` DOI: ${doiUrl}` : cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "software") {
    return `${gbtAuthor}${title || "软件名称"}${version ? ` ${version}` : ""}[CP${gbtCarrierSuffix}]. ${publisher || organization || "开发机构"}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "website") {
    return `${gbtAuthor}${title || "标题"}[EB${gbtCarrierSuffix}]. ${publisher ? `${publisher}, ` : ""}${gbtYear}${accessed ? ` [${accessed}]` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "legislation" || type === "regulation") {
    return `${gbtAuthor}${title || caseName || "条例名称"}[Z]. ${jurisdiction || court || "发布机关"}${lawNumber ? `, ${lawNumber}` : ""}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "government") {
    return `${gbtAuthor}${title || "政府文件"}[Z]. ${organization || court || "政府机构"}${reportNumber ? `, ${reportNumber}` : ""}, ${gbtYear}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (type === "legal") {
    return `${gbtAuthor}${title || caseName || "判例名称"}[Z]. ${court || jurisdiction || "审判机关"}${caseNumber ? `, ${caseNumber}` : ""}, ${gbtYear}${pages ? `. ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  if (["blog", "social", "press", "interview", "lecture", "audiovisual", "email", "map", "artwork", "image"].includes(type)) {
    return `${gbtAuthor}${title || "文献标题"}[${gbtTypeCode}${gbtCarrierSuffix}]. ${publisher || organization || "发布单位"}, ${gbtYear}${accessed ? ` [${accessed}]` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
  }
  return `${gbtAuthor}${title || "标题"}[${gbtTypeCode}${gbtCarrierSuffix}]. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${edition ? `. ${edition}版` : ""}.`;
}

function Icon({ name, size = 18 }) {
  const paths = {
    book: <><path d="M5 4.5h11.5A1.5 1.5 0 0 1 18 6v13H6.5A1.5 1.5 0 0 1 5 17.5z" /><path d="M5 16h13M8 8h7M8 11h7" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2zM19 15l1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    quote: <><path d="M9 11H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4v7Zm0 0c0 4-1.5 6-4 8M21 11h-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4v7Zm0 0c0 4-1.5 6-4 8" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", required = false }) {
  return (
    <label className="field">
      <span>{label}{required && <span className="required"> *</span>}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function App() {
  const [references, setReferences] = useState(loadReferences);
  const [style, setStyle] = useState("apa");
  const [form, setForm] = useState(EMPTY_REFERENCE);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(references));
  }, [references]);

  const sourceType = TYPES.find((type) => type.id === form.type);
  const preview = useMemo(() => formattedCitation(form, style), [form, style]);
  const sourceGuideFormat = GB_T_FORMATS[form.type];
  const sourceGuideExample = formattedCitation(
    { ...EXAMPLE_FIELDS, title: `${sourceType?.name || "文献"}示例`, type: form.type },
    "gbt",
  );
  const filteredReferences = references.filter((reference) =>
    `${reference.title} ${reference.author}`.toLowerCase().includes(query.toLowerCase()),
  );
  const styleName = STYLES.find((item) => item.id === style)?.name;
  const isReady = Boolean(form.title.trim());

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function addReference(event) {
    event.preventDefault();
    if (!isReady) return;
    setReferences((current) => [
      ...current,
      { ...form, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
    ]);
    setForm(EMPTY_REFERENCE);
  }

  async function copyText(text, id) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1800);
    } catch (error) {
      console.error("复制引用失败", error);
    }
  }

  const allCitations = references
    .slice()
    .sort((left, right) => {
      const leftKey = bibliographySortKey(left);
      const rightKey = bibliographySortKey(right);
      const comparison = leftKey.localeCompare(rightKey, "zh-CN");
      if (comparison !== 0) return comparison;
      return (left.title || "").localeCompare(right.title || "", "zh-CN");
    })
    .map((reference) => formattedCitation(reference, style))
    .join("\n\n");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="引文首页">
          <span className="brand-mark"><Icon name="book" size={20} /></span>
          <span className="brand-name">引文<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">工作区</div>
        <button className="nav-item active" type="button">
          <Icon name="quote" size={18} />
          <span>引用生成器</span>
          <span className="nav-count">{references.length}</span>
        </button>
        <div className="sidebar-bottom">
          <div className="privacy-card">
            <span className="privacy-icon"><Icon name="sparkle" size={17} /></span>
            <div>
              <strong>只保存在你的设备</strong>
              <p>你的引用不会上传到任何服务器。</p>
            </div>
          </div>
          <div className="sidebar-caption">简洁 · 专注 · 有据可引</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>工作区</span><span className="crumb-slash">/</span><strong>引用生成器</strong></div>
          <div className="topbar-right">
            <span className="local-badge"><span className="status-dot" />本地工作区</span>
            <span className="avatar">引</span>
          </div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" />写作工具 · 01</div>
              <h1>让每一份参考，都恰到好处。</h1>
              <p className="page-subtitle">整理来源信息，一键生成规范引用。你的研究资料，只属于你。</p>
            </div>
            <div className="heading-decoration" aria-hidden="true">
              <span className="decoration-ring ring-one" />
              <span className="decoration-ring ring-two" />
              <span className="decoration-spark">✳</span>
            </div>
          </section>

          <section className="style-section" aria-label="引用格式">
            <div className="section-topline">
              <div>
                <h2>选择引用格式</h2>
                <p>切换格式，预览将即时更新</p>
              </div>
              <span className="format-hint"><span className="hint-dot" />符合常见学术规范</span>
            </div>
            <div className="style-grid">
              {STYLES.map((item) => (
                <button
                  type="button"
                  className={`style-card ${style === item.id ? "selected" : ""}`}
                  key={item.id}
                  onClick={() => setStyle(item.id)}
                  aria-pressed={style === item.id}
                >
                  <span className={`style-icon ${item.color}`}>
                    {item.id === "apa" ? "A" : item.id === "mla" ? "M" : item.id === "chicago" ? "C" : item.id === "harvard" ? "H" : item.id === "vancouver" ? "V" : item.id === "ieee" ? "I" : item.id === "turabian" ? "T" : item.id === "ama" ? "AM" : item.id === "cse" ? "CS" : item.id === "acs" ? "AC" : item.id === "oscola" ? "O" : item.id === "mhra" ? "MH" : item.id === "apsa" ? "AP" : item.id === "bluebook" ? "B" : item.id === "aglc" ? "AG" : "中"}
                  </span>
                  <span className="style-copy"><strong>{item.name}</strong><small>{item.detail}</small></span>
                  <span className="style-radio"><span /></span>
                </button>
              ))}
            </div>
          </section>

          <div className="workspace-grid">
            <section className="panel editor-panel">
              <div className="panel-heading">
                <div className="panel-title">
                  <span className="panel-step">01</span>
                  <div><h2>添加来源</h2><p>填写文献信息，生成对应格式</p></div>
                </div>
                <span className="optional-label">支持实时预览</span>
              </div>

              <form onSubmit={addReference}>
                <div className="form-section-label"><span>来源类型</span><span className="form-section-line" /></div>
                <div className="source-type-list">
                  {TYPES.map((type) => (
                    <button
                      type="button"
                      key={type.id}
                      className={`source-type ${form.type === type.id ? "selected" : ""}`}
                      onClick={() => updateField("type", type.id)}
                      aria-pressed={form.type === type.id}
                    >
                      <span className="source-type-icon">{type.icon}</span>
                      <span>{type.name}</span>
                    </button>
                  ))}
                </div>

                <section className="citation-guide" aria-label={`${sourceType?.name}引用格式和示例`}>
                  <div className="citation-guide-heading">
                    <strong>{sourceType?.name} · 引用格式与示例</strong>
                    <span>GB/T 7714—2015</span>
                  </div>
                  <div className="citation-guide-row">
                    <span>著录格式</span>
                    <p>{sourceGuideFormat}</p>
                  </div>
                  <div className="citation-guide-row">
                    <span>引用示例</span>
                    <p>{sourceGuideExample}</p>
                  </div>
                </section>

                <div className="form-section-label details-label"><span>文献信息</span><span className="form-section-line" /></div>
                <div className="field-grid">
                  <Field label="作者" value={form.author} onChange={(value) => updateField("author", value)} placeholder="如：张三; 李四" />
                  <Field label="出版年份" value={form.year} onChange={(value) => updateField("year", value)} placeholder="如：2024" />
                  <div className="field-grid-full">
                    <Field label="标题" value={form.title} onChange={(value) => updateField("title", value)} placeholder="输入书名、文章名或网页标题" required />
                  </div>
                  {form.type === "book" && <>
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="如：商务印书馆" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：2" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：北京" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "article" && <>
                    <Field label="期刊名称" value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="期刊名称" />
                    <Field label="卷号 / 期号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                    <Field label="期号" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24–38" />
                    <Field label="DOI（选填）" value={form.doi} onChange={(value) => updateField("doi", value)} placeholder="10.xxxx/xxxxx" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "chapter" && <>
                    <Field label="图书名称" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录章节的图书名称" />
                    <Field label="编者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="如：张三; 李四" />
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：2" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：120–128" />
                    <Field label="DOI（选填）" value={form.doi} onChange={(value) => updateField("doi", value)} placeholder="10.xxxx/xxxxx" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "website" && <>
                    <Field label="网站名称" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="网站或组织名称" />
                    <Field label="发布日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月份 / 日期" />
                    <div className="field-grid-full">
                      <Field label="网页链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://example.com/article" />
                    </div>
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {(form.type === "newspaper" || form.type === "magazine") && <>
                    <Field label={form.type === "newspaper" ? "报纸名称" : "杂志名称"} value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="刊物名称" />
                    <Field label="出版月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="如：3" />
                    <Field label="出版日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="如：8" />
                    <Field label="版次 / 页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：A4 或 12–16" />
                    <Field label="期号（选填）" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "thesis" && <>
                    <Field label="授予单位" value={form.institution} onChange={(value) => updateField("institution", value)} placeholder="大学或研究机构" />
                    <Field label="论文类型" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="硕士学位论文" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：上海" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "conference" && <>
                    <Field label="会议名称" value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="会议或论文集名称" />
                    <Field label="出版者" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社或组织" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：北京" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：120–128" />
                    <div className="field-grid-full">
                      <Field label="DOI 或链接（选填）" value={form.doi || form.url} onChange={(value) => updateField(value.startsWith("http") ? "url" : "doi", value)} placeholder="10.xxxx/xxxxx 或 https://" />
                    </div>
                  </>}
                  {form.type === "report" && <>
                    <Field label="机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="发布机构" />
                    <Field label="报告编号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="如：No. 24-18" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "standard" && <>
                    <Field label="标准编号" value={form.standardNumber} onChange={(value) => updateField("standardNumber", value)} placeholder="如：GB/T 7714—2015" />
                    <Field label="发布机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="标准发布机构" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "patent" && <>
                    <Field label="专利号" value={form.patentNumber} onChange={(value) => updateField("patentNumber", value)} placeholder="如：US 10,123,456 B2" />
                    <Field label="国家 / 地区" value={form.country} onChange={(value) => updateField("country", value)} placeholder="如：美国" />
                    <Field label="专利权人 / 机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "dataset" && <>
                    <Field label="发布机构" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="机构或平台名称" />
                    <Field label="版本" value={form.version} onChange={(value) => updateField("version", value)} placeholder="如：v2.1" />
                    <Field label="DOI（选填）" value={form.doi} onChange={(value) => updateField("doi", value)} placeholder="10.xxxx/xxxxx" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {form.type === "software" && <>
                    <Field label="开发机构 / 出版商" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="机构名称" />
                    <Field label="版本" value={form.version} onChange={(value) => updateField("version", value)} placeholder="如：4.3.0" />
                    <Field label="软件平台" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="如：Windows / macOS" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "encyclopedia" && <>
                    <Field label="辞书 / 手册名称" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录条目的辞书名称" />
                    <Field label="编者 / 出版者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者或出版者" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：第 3 版" />
                    <Field label="页码 / 条目" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码或条目名称" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "audiovisual" && <>
                    <Field label="媒体形式" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="电影、播客、视频、音乐等" />
                    <Field label="制作 / 发布机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    <Field label="出版商" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发行商" />
                    <Field label="时长（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：90 分钟" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "manuscript" && <>
                    <Field label="档案馆 / 收藏机构" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="档案馆名称" />
                    <Field label="馆藏号 / 档案号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="馆藏编号" />
                    <Field label="收藏地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="收藏地" />
                    <Field label="手稿类型" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="信件、日记、档案等" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {(form.type === "blog" || form.type === "social" || form.type === "press" || form.type === "interview" || form.type === "lecture") && <>
                    <Field label="发布平台 / 机构" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="平台、机构或主持人" />
                    <Field label="发布日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月份或完整日期" />
                    <Field label="发布地点（选填）" value={form.city} onChange={(value) => updateField("city", value)} placeholder="发布地点" />
                    <Field label="链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {(form.type === "map" || form.type === "artwork" || form.type === "image") && <>
                    <Field label="制作 / 出版机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构、博物馆或摄影者" />
                    <Field label="出版地 / 收藏地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地或收藏地" />
                    <Field label="媒介形式" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="如：油画、照片、地图、数字图像" />
                    <Field label="馆藏单位（选填）" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="博物馆或档案馆" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "email" && <>
                    <Field label="通信对象 / 收件人" value={form.communicator} onChange={(value) => updateField("communicator", value)} placeholder="收件人姓名" />
                    <Field label="通信方式" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="电子邮件" />
                    <Field label="通讯日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="完整日期" />
                    <Field label="机构 / 所属单位（选填）" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                  </>}
                  {(form.type === "legal" || form.type === "legislation") && <>
                    <Field label={form.type === "legal" ? "判例名称" : "法规名称"} value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="名称或案名" />
                    <Field label="法院 / 发布机关" value={form.court} onChange={(value) => updateField("court", value)} placeholder="法院、机关或机构" />
                    <Field label="案号 / 法规编号" value={form.caseNumber} onChange={(value) => updateField("caseNumber", value)} placeholder="案号或编号" />
                    <Field label="管辖区" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家、州或地区" />
                    <Field label="卷号 / 页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="卷号或页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "government" && <>
                    <Field label="政府机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    <Field label="文件编号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="编号或序号" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["monograph-extracted", "chapter"].includes(form.type) && <>
                    <Field label="专著 / 论文集名称" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录文献的专著或论文集" />
                    <Field label="编者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24—38" />
                  </>}
                  {form.type === "serial" && <>
                    <Field label="出版单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版单位" />
                    <Field label="卷期范围" value={form.volumeRange} onChange={(value) => updateField("volumeRange", value)} placeholder="如：2023—2024 年第 1—6 期" />
                    <Field label="ISSN（选填）" value={form.standardNumber} onChange={(value) => updateField("standardNumber", value)} placeholder="ISSN" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "serial-extracted" && <>
                    <Field label="连续出版物名称" value={form.serialTitle} onChange={(value) => updateField("serialTitle", value)} placeholder="期刊或连续出版物名称" />
                    <Field label="卷号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                    <Field label="期号" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24—38" />
                    <Field label="DOI（选填）" value={form.doi} onChange={(value) => updateField("doi", value)} placeholder="10.xxxx/xxxxx" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["ancient", "compilation", "reference-tool", "search-tool"].includes(form.type) && <>
                    <Field label="编者 / 责任者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者、译者或责任者" />
                    <Field label="出版单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社或发布单位" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：第 2 版" />
                    <Field label="卷期范围（选填）" value={form.volumeRange} onChange={(value) => updateField("volumeRange", value)} placeholder="卷、册或版本范围" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "bulletin" && <>
                    <Field label="发布单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发布单位或平台" />
                    <Field label="发布日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="完整日期" />
                    <Field label="公告编号（选填）" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="公告编号" />
                    <Field label="链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {form.type === "regulation" && <>
                    <Field label="条例名称" value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="条例全称" />
                    <Field label="发布机关" value={form.court} onChange={(value) => updateField("court", value)} placeholder="发布机关" />
                    <Field label="条例编号" value={form.lawNumber} onChange={(value) => updateField("lawNumber", value)} placeholder="编号" />
                    <Field label="施行日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="完整日期" />
                    <Field label="管辖区" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家或地区" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["website", "dataset", "software", "bulletin", "search-tool"].includes(form.type) && (
                    <label className="field">
                      <span>电子资源载体</span>
                      <select value={form.carrier} onChange={(event) => updateField("carrier", event.target.value)}>
                        <option value="OL">OL（互联网）</option>
                        <option value="CD">CD（光盘）</option>
                        <option value="MT">MT（磁带）</option>
                        <option value="DK">DK（磁盘）</option>
                      </select>
                    </label>
                  )}
                </div>

                <div className="preview-box">
                  <div className="preview-box-heading"><span className="preview-live"><span />实时预览</span><span>{styleName} · {sourceType?.name}</span></div>
                  <p>{preview}</p>
                </div>
                <button className="add-button" type="submit" disabled={!isReady}>
                  <Icon name="plus" size={17} />
                  <span>添加到引用列表</span>
                  <span className="button-shortcut">↵</span>
                </button>
              </form>
            </section>

            <section className="panel bibliography-panel">
              <div className="panel-heading bibliography-heading">
                <div className="panel-title">
                  <span className="panel-step">02</span>
                  <div><h2>引用列表</h2><p>{references.length} 条参考文献</p></div>
                </div>
                {references.length > 0 && (
                  <button className="copy-all-button" type="button" onClick={() => copyText(allCitations, "all")}>
                    <Icon name={copied === "all" ? "check" : "copy"} size={15} />
                    {copied === "all" ? "已复制" : "复制全部"}
                  </button>
                )}
              </div>

              {references.length > 0 && (
                <label className="search-field">
                  <Icon name="search" size={16} />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索标题或作者" />
                  {query && <button type="button" onClick={() => setQuery("")} aria-label="清除搜索">×</button>}
                </label>
              )}

              {filteredReferences.length > 0 ? (
                <div className="reference-list">
                  {filteredReferences.map((reference, index) => {
                    const citation = formattedCitation(reference, style);
                    return (
                      <article className="reference-item" key={reference.id}>
                        <div className="reference-item-top">
                          <span className="reference-number">{String(index + 1).padStart(2, "0")}</span>
                          <span className="reference-type">{TYPES.find((type) => type.id === reference.type)?.name}</span>
                          <div className="reference-actions">
                            <button type="button" onClick={() => copyText(citation, reference.id)} aria-label="复制引用">
                              <Icon name={copied === reference.id ? "check" : "copy"} size={15} />
                            </button>
                            <button type="button" onClick={() => setReferences((current) => current.filter((item) => item.id !== reference.id))} aria-label="删除引用">
                              <Icon name="trash" size={15} />
                            </button>
                          </div>
                        </div>
                        <h3>{reference.title}</h3>
                        <p className="reference-meta">{[reference.author, reference.year].filter(Boolean).join(" · ") || "作者与年份未填写"}</p>
                        <p className="reference-citation">{citation}</p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-illustration">
                    <span className="paper paper-back" /><span className="paper paper-front"><i /><i /><i /></span>
                    <span className="empty-star">✳</span>
                  </div>
                  <h3>{query ? "没有找到匹配的引用" : "你的引用列表还是空的"}</h3>
                  <p>{query ? "试试其他标题或作者关键词。" : "填写左侧文献信息，添加第一条参考文献。"}</p>
                  {!query && <span className="empty-tip">从一本书、一篇文章或一个网页开始 <Icon name="arrow" size={14} /></span>}
                </div>
              )}
              <div className="list-footer">
                <span><span className="footer-dot" />自动保存在此设备</span>
                <span>格式：{styleName}</span>
              </div>
            </section>
          </div>

          <footer className="page-footer"><span>好好写作，从规范引用开始。</span><span>引文 · Citation maker</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
