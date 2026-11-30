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
  { id: "gbt", name: "GB/T 7714", detail: "2025", color: "mint" },
];

const TYPES = [
  { id: "book", name: "书籍", code: "M" },
  { id: "musical-score", name: "乐谱", code: "M" },
  { id: "article", name: "期刊文章", code: "J" },
  { id: "book-review", name: "书评", code: "J" },
  { id: "chapter", name: "图书章节", code: "M" },
  { id: "website", name: "网页", code: "EB" },
  { id: "newspaper", name: "报纸文章", code: "N" },
  { id: "magazine", name: "杂志文章", code: "J" },
  { id: "thesis", name: "学位论文", code: "D" },
  { id: "conference", name: "会议论文", code: "C" },
  { id: "report", name: "技术报告", code: "R" },
  { id: "pamphlet", name: "小册子", code: "Z" },
  { id: "standard", name: "标准", code: "S" },
  { id: "patent", name: "专利", code: "P" },
  { id: "preprint", name: "预印本", code: "PP" },
  { id: "dataset", name: "数据集", code: "DS" },
  { id: "software", name: "软件", code: "CP" },
  { id: "encyclopedia", name: "百科 / 手册", code: "K" },
  { id: "encyclopedia-article", name: "百科全书条目", code: "K" },
  { id: "dictionary-entry", name: "词典条目", code: "K" },
  { id: "audiovisual", name: "音视频", code: "Z" },
  { id: "audio-recording", name: "录音资料", code: "Z" },
  { id: "film", name: "电影", code: "Z" },
  { id: "podcast", name: "播客", code: "Z" },
  { id: "radio-broadcast", name: "广播节目", code: "Z" },
  { id: "tv-broadcast", name: "电视节目", code: "Z" },
  { id: "video-recording", name: "视频录像", code: "Z" },
  { id: "manuscript", name: "手稿 / 档案", code: "A" },
  { id: "document", name: "文档", code: "Z" },
  { id: "blog", name: "博客文章", code: "EB" },
  { id: "social", name: "社交媒体", code: "EB" },
  { id: "forum-post", name: "论坛帖子", code: "EB" },
  { id: "press", name: "新闻发布会 / 通稿", code: "EB" },
  { id: "interview", name: "访谈", code: "Z" },
  { id: "lecture", name: "讲座 / 课堂材料", code: "Z" },
  { id: "presentation", name: "会议报告 / 演示", code: "Z" },
  { id: "map", name: "地图", code: "CM" },
  { id: "artwork", name: "艺术作品", code: "Z" },
  { id: "image", name: "图片 / 图表", code: "Z" },
  { id: "figure", name: "学术插图", code: "Z" },
  { id: "email", name: "电子邮件", code: "Z" },
  { id: "letter", name: "信件", code: "Z" },
  { id: "instant-message", name: "即时消息", code: "Z" },
  { id: "legal", name: "判例 / 法律案例", code: "Z" },
  { id: "legislation", name: "法规 / 法令", code: "Z" },
  { id: "statute", name: "成文法", code: "Z" },
  { id: "treaty", name: "国际条约", code: "Z" },
  { id: "bill", name: "法案", code: "Z" },
  { id: "hearing", name: "听证记录", code: "Z" },
  { id: "government", name: "政府文件", code: "Z" },
  { id: "monograph-extracted", name: "专著析出文献", code: "M" },
  { id: "serial", name: "连续出版物", code: "J" },
  { id: "serial-extracted", name: "连续出版物析出文献", code: "J" },
  { id: "ancient", name: "古籍", code: "O" },
  { id: "compilation", name: "汇编", code: "G" },
  { id: "reference-tool", name: "参考工具", code: "K" },
  { id: "search-tool", name: "检索工具", code: "W" },
  { id: "bulletin", name: "电子公告", code: "EB" },
  { id: "regulation", name: "条例", code: "Z" },
  { id: "other", name: "其他文献", code: "Z" },
];

const GB_T_TYPE_CODES = Object.fromEntries(TYPES.map(({ id, code }) => [id, code]));

const SOURCE_TYPE_ALIASES = {
  "book-review": "article",
  figure: "image",
  "musical-score": "book",
  pamphlet: "report",
  treaty: "legislation",
  "audio-recording": "audiovisual",
  film: "audiovisual",
  podcast: "audiovisual",
  "radio-broadcast": "audiovisual",
  "tv-broadcast": "audiovisual",
  "video-recording": "audiovisual",
  "dictionary-entry": "encyclopedia",
  "encyclopedia-article": "encyclopedia",
  "forum-post": "social",
  hearing: "government",
  "instant-message": "email",
  letter: "email",
  preprint: "report",
  presentation: "lecture",
  bill: "legislation",
  statute: "legislation",
  document: "government",
  regulation: "legislation",
};

const GB_T_FORMATS = {
  book: "主要责任者. 题名: 其他题名信息[M/OL]. 译者, 译. 版次. 出版地: 出版者, 出版年: 引文页码. 获取和访问路径.",
  "musical-score": "作曲者. 乐谱题名[M/OL]. 乐谱类型/形式. 版次. 出版地: 出版者, 出版年: 引文页码. 获取和访问路径.",
  article: "主要责任者. 题名[J/OL]. 刊名, 出版年, 卷(期):页码. 获取和访问路径.",
  "book-review": "书评作者. 书评题名[J/OL]. 刊名, 出版年, 卷(期):页码. 获取和访问路径.",
  chapter: "析出文献作者. 析出题名[M/OL]//图书作者或编者. 图书名. 出版地: 出版者, 出版年: 页码. 获取和访问路径.",
  website: "主要责任者. 网页题名[EB/OL]. (创建/发布或修改日期)[引用日期]. 获取和访问路径.",
  newspaper: "主要责任者. 篇名[N/OL]. 报纸名, 出版日期(版次或页码). 获取和访问路径.",
  magazine: "主要责任者. 篇名[J/OL]. 刊名, 出版年, 卷(期):页码. 获取和访问路径.",
  thesis: "主要责任者. 题名[D/OL]. 出版地: 学位授予单位, 出版年: 页码. 获取和访问路径.",
  conference: "析出文献作者. 论文题名[C/OL]//正式出版论文集名. 出版地: 出版者, 出版年: 页码. 未正式结集的会议论文写作“会议名称, 日期: 页码”.",
  report: "主要责任者. 报告题名[R/OL]. 报告编号. 出版地: 发布机构, 出版年: 页码. 获取和访问路径.",
  pamphlet: "主要责任者. 小册子题名[Z/OL]. 出版地: 出版者, 出版年. 获取和访问路径.",
  standard: "标准编号 标准名称[S/OL]. 获取和访问路径.",
  patent: "专利权人或发明人. 专利题名: 专利号[P/OL]. 公告日期: 页码. 获取和访问路径.",
  preprint: "主要责任者. 预印本题名[PP/OL]. 版本. 平台或仓储(发布日期)[引用日期]. 获取和访问路径.",
  dataset: "主要责任者. 数据集名称[DS/OL]. 版本. 数据提供者或仓储(发布日期)[引用日期]. 获取和访问路径.",
  software: "主要责任者. 软件名称: 版本[CP/OL]. 发布机构(发布日期)[引用日期]. 获取和访问路径.",
  encyclopedia: "条目著者. 条目名[K]（纸质）或[K/载体]（电子）//编者. 工具书名. 版次. 出版地: 出版者, 出版年: 卷/页/条目. URL及引用日期（如有）.",
  "dictionary-entry": "条目著者. 词条名[K]（纸质）或[K/载体]（电子）//编者. 词典名. 版次. 出版地: 出版者, 出版年: 卷/页/条目. URL及引用日期（如有）.",
  "encyclopedia-article": "条目著者. 条目名[K]（纸质）或[K/载体]（电子）//编者. 百科全书名. 版次. 出版地: 出版者, 出版年: 卷/页/条目. URL及引用日期（如有）.",
  audiovisual: "责任者（作者/导演/表演者/主持人等）. 题名[Z/载体]. 格式/媒介, 节目名, 集数, 时长, 类型. 制作地: 制作者/发行商/电视台/唱片公司, 出版年[引用日期]. URL（如有）.",
  "audio-recording": "作曲者/表演者. 录音题名[Z/载体]. 录制格式, 时长, 唱片公司. 出版年[引用日期]. URL（如有）.",
  film: "导演. 影片名[Z/载体]. 影片类型, 时长. 制作地: 制片室/发行商, 出版年[引用日期]. URL（如有）.",
  podcast: "播客主持人. 单集题名[Z/载体]. 播客节目名, 集数, 时长. 发布机构, 发布日期[引用日期]. URL.",
  "radio-broadcast": "主持人/记者. 节目题名[Z/载体]. 广播节目名, 集数, 播出网络, 播出日期[引用日期]. URL（如有）.",
  "tv-broadcast": "导演/主持人. 节目题名[Z/载体]. 电视节目名, 集数, 播出网络, 播出日期[引用日期]. URL（如有）.",
  "video-recording": "导演/创作者. 视频题名[Z/载体]. 视频格式, 时长, 类型. 制作地: 制作机构/发行商, 发布日期[引用日期]. URL（如有）.",
  manuscript: "责任者. 档案题名[A/OL]. 手稿类型, 全宗/系列. 收藏机构, 收藏地, 日期. 档案内位置、索书号、馆藏目录. 获取和访问路径.",
  document: "责任者/发布机构. 文件题名[Z/载体]. 文件类型, 系列/编号. 出版地: 发布机构, 发布日期, 页码. URL及引用日期（如有）.",
  blog: "著者. 博文题名[EB/载体]. 帖文类型. 博客/网站名, 发布日期[引用日期]. URL.",
  social: "作者/账号. 帖文内容[EB/载体]. 帖文类型. 平台名, 发布日期[引用日期]. URL.",
  "forum-post": "作者. 帖文题名[EB/OL]. 帖文类型. 论坛/列表名称, 发布日期[引用日期]. URL.",
  press: "发布机构. 新闻通稿题名[EB/载体]. 发布编号, 发布日期[引用日期]. URL.",
  interview: "受访者. 访谈题名[Z/载体]. 采访者, 发布机构/媒介, 访谈日期. URL及引用日期（如有）.",
  lecture: "讲者. 讲座题名[Z/载体]. 主办机构, 活动名称, 日期, 地点. URL及引用日期（如有）.",
  presentation: "报告人. 演示题名[Z/载体]. 演示类型. 会议/活动名称, 日期, 地点, 主办机构. URL及引用日期（如有）.",
  map: "制图者. 地图题名[CM/OL]. 比例尺. 地图系列/版次. 出版地: 出版者, 出版年. 获取和访问路径.",
  artwork: "创作者. 作品名[Z/载体]. 创作日期, 作品类型, 媒介/尺寸, 馆藏号, 收藏机构, 收藏地. URL及引用日期（如有）.",
  image: "创作者. 图片题名[Z/载体]. 图像类型, 来源/载体, 发布机构, 出版年[引用日期]. 图号、尺寸. URL.",
  figure: "创作者. 图/插图题名[Z/载体]. 图号, 图像类型, 所在出版物/网站, 发布机构, 出版年[引用日期]. 尺寸/格式. URL.",
  email: "发件人. 邮件主题[Z/OL]. 收件人, 发送日期, 通信方式/所属单位（如有）.",
  letter: "发件人. 信件题名[Z]（非电子）或[Z/载体]（电子）. 收件人, 信件类型, 日期. 档案馆/收藏机构, 档案号及位置. URL（如有）.",
  "instant-message": "发送者. 消息主题[Z/OL]. 收件人, 即时通信平台, 发送日期[引用日期]. URL（如有）.",
  legal: "案件名称[Z]（纸质）或[Z/载体]（电子）. 判例汇编 卷号, 起始页 (法院, 裁判日期), 案号. URL及引用日期（如有）.",
  legislation: "法规名称[Z/载体]. 管辖区: 立法机关, 公布/通过日期, 法案号/公法号, 法典名/卷/编号/页码, 施行日期, 条款, 立法届次、历史记录. URL及引用日期（如有）.",
  bill: "法案名称[Z/载体]. 管辖区: 立法机关, 提案日期, 法案编号, 委员会/会期, 条款及文件编号. URL及引用日期（如有）.",
  government: "发布机构. 文件题名[Z/载体]. 系列/编号. 出版地: 发布机构, 发布日期, 页码. URL及引用日期（如有）.",
  hearing: "听证/委员会. 记录题名[Z/载体]. 委员会, 文件编号, 立法机关/会期, 日期, 页码. URL及引用日期（如有）.",
  "monograph-extracted": "析出文献作者. 析出题名[M/OL]//专著作者或编者. 专著名. 出版地: 出版者, 出版年: 页码. 获取和访问路径.",
  serial: "连续出版物名[J/载体]. 出版地: 出版者, 起止年, 卷(期). ISSN/URL及引用日期（如有）.",
  "serial-extracted": "析出文献著者. 析出题名[J]（纸质）或[J/载体]（电子）. 连续出版物名, 出版年, 卷(期):页码. URL及引用日期（在线资源）.",
  ancient: "责任者. 古籍名[O/载体]. 校注者. 版本/收藏信息, 出版地: 出版者, 出版年, 卷册/页码. URL及引用日期（如有）.",
  compilation: "编者. 汇编名[G]（纸质）或[G/载体]（电子）. 出版地: 出版者, 出版年. 卷册、URL及引用日期（如有）.",
  "reference-tool": "责任者. 参考工具名[K]（纸质）或[K/载体]（电子）. 版本. 出版地: 出版者, 出版年. 卷册、条目/页码. URL及引用日期（如有）.",
  "search-tool": "责任者. 检索工具名[W/载体]. 数据库/平台. 发布机构, 出版年[引用日期]. URL.",
  bulletin: "发布者. 公告题名[EB/载体]. 公告编号, 发布日期[引用日期]. URL.",
  regulation: "条例名称[Z/载体]. 管辖区: 发布机关, 公布/通过日期, 条例编号, 施行日期, 条款. URL及引用日期（如有）.",
  statute: "法律名称[Z/载体]. 管辖区: 立法机关, 公布/通过日期, 法律编号, 施行日期, 条款. URL及引用日期（如有）.",
  treaty: "条约名称[Z/载体]. 缔约方, 签署日期, 生效日期, 条约编号/汇编, 发布机构. URL及引用日期（如有）.",
  other: "著者. 文献题名[Z/载体]. 媒介说明. 出版地: 出版者, 出版年. 系列/编号、页码、URL及引用日期（如有）.",
};

const EXAMPLE_FIELDS = {
  author: "张明",
  title: "学术引用规范示例",
  shortTitle: "引用规范示例",
  year: "2024",
  language: "zh-CN",
  month: "5",
  day: "20",
  publicationDate: "2024-05-20",
  persistentIdentifier: "",
  publisher: "学术出版社",
  websiteTitle: "示例研究网站",
  journal: "学术研究",
  containerTitle: "学术写作与研究方法",
  editor: "李华",
  reviewedAuthor: "王敏",
  reviewedTitle: "学术写作与研究方法",
  composer: "周宁",
  volume: "12",
  issue: "3",
  pages: "25—36",
  edition: "第2版",
  url: "https://example.org/reference",
  accessed: "2025-03-08",
  institution: "示例大学",
  city: "北京",
  organization: "示例研究院",
  reportNumber: "示例报告-2024-01",
  standardNumber: "GB/T 7714—2025",
  patentNumber: "CN 123456789 A",
  patentReferences: "CN 987654321 A",
  country: "中国",
  version: "2.0",
  archive: "国家档案馆",
  medium: "网络资源",
  translator: "王敏",
  series: "学术研究丛书",
  seriesEditor: "赵宁",
  seriesNumber: "第5册",
  volumeCount: "3卷",
  totalPages: "320页",
  journalAbbreviation: "学术研",
  isbn: "978-7-0000-0000-0",
  issn: "1000-0000",
  applicationDate: "2023-06-01",
  grantDate: "2024-03-15",
  effectiveDate: "2024-07-01",
  legalReporter: "示例判例汇编",
  docketNumber: "案号-2024-001",
  releaseNumber: "2024-05",
  repository: "国家科学数据中心",
  dataProvider: "示例数据团队",
  reportType: "研究报告",
  presentationType: "主题报告",
  creatorRole: "导演",
  recordingFormat: "数字视频",
  runningTime: "90分钟",
  programTitle: "学术研究访谈",
  episodeNumber: "第3集",
  network: "示例网络",
  label: "学术音像出版社",
  distributor: "示例发行公司",
  studio: "示例制作室",
  genre: "纪录片",
  manuscriptType: "未刊手稿",
  locInArchive: "第2箱，第3件",
  callNumber: "档案号-2024-01",
  libraryCatalog: "国家图书馆目录",
  websiteType: "机构网站",
  postType: "研究动态",
  forumTitle: "学术研究论坛",
  mapType: "专题地图",
  imageType: "数据可视化图",
  softwareSystem: "Windows / macOS",
  programmingLanguage: "Python",
  issuingAuthority: "国家知识产权局",
  applicationNumber: "CN202410000001.2",
  priorityNumbers: "PCT/CN2024/000001",
  legalStatus: "已授权",
  enactedDate: "2024-06-01",
  treatyDate: "1992-06-05",
  treatyParties: "中国及其他缔约方",
  history: "一审后上诉",
  billNumber: "议案第10号",
  publicLawNumber: "公法118-01",
  codeTitle: "中华人民共和国法规汇编",
  codeVolume: "12",
  codeNumber: "第5号",
  codePages: "25—36",
  legislativeBody: "全国人民代表大会",
  legislativeSession: "第十四届",
  committee: "法律委员会",
  documentNumber: "听证记录-2024-01",
  platform: "示例学术平台",
  accountName: "示例研究账号",
  interviewer: "王敏",
  interviewee: "李华",
  host: "示例大学",
  eventName: "学术研究年会",
  venue: "北京大学",
  scale: "1:100000",
  dimensions: "30 cm × 40 cm",
  catalogNumber: "藏品号-2024-01",
  figureNumber: "1",
  collection: "近现代史档案全宗",
  recipient: "王敏",
  section: "第3条",
  accessMode: "在线",
  caseName: "张某诉某公司案",
  court: "北京市第一中级人民法院",
  caseNumber: "(2024)京01民终123号",
  lawNumber: "主席令第1号",
  jurisdiction: "中华人民共和国",
  communicator: "李华",
  carrier: "OL",
  serialTitle: "学术研究",
  volumeRange: "12(1—4)",
  abstract: "",
  rights: "",
  extra: "",
  additionalCreators: "",
};

const EXAMPLE_FIELDS_BY_TYPE = {
  audiovisual: { medium: "视频录像", series: "示例节目系列" },
  "book-review": {
    reviewedAuthor: "李华",
    reviewedTitle: "学术写作与研究方法",
  },
  "audio-recording": {
    medium: "录音资料",
    creatorRole: "表演者",
    composer: "周宁",
    recordingFormat: "CD",
    studio: "",
    distributor: "",
    network: "",
  },
  film: {
    medium: "电影",
    creatorRole: "导演",
    genre: "纪录片",
    label: "",
    network: "",
  },
  podcast: {
    medium: "播客",
    creatorRole: "播客主持人",
    programTitle: "学术研究播客",
    studio: "",
    distributor: "",
    label: "",
    network: "",
  },
  "radio-broadcast": {
    medium: "广播节目",
    creatorRole: "主持人",
    programTitle: "学术之声",
    studio: "",
    distributor: "",
    label: "",
  },
  "tv-broadcast": {
    medium: "电视节目",
    creatorRole: "主持人",
    programTitle: "学术观察",
    studio: "",
    distributor: "",
    label: "",
  },
  "video-recording": {
    medium: "视频录像",
    creatorRole: "导演",
    label: "",
    network: "",
  },
  "musical-score": {
    medium: "钢琴谱",
    carrier: "none",
    composer: "",
    translator: "",
    series: "",
    seriesEditor: "",
    seriesNumber: "",
    volumeCount: "",
    totalPages: "",
    accessed: "",
    url: "",
  },
  pamphlet: {
    reportType: "小册子",
    reportNumber: "",
    series: "",
    repository: "",
    organization: "",
    publisher: "示例公益组织",
  },
  conference: {
    journal: "学术研究年会论文集",
    conferenceName: "学术研究年会",
    publisher: "示例大学出版社",
  },
  figure: {
    imageType: "学术插图",
    figureNumber: "2",
    medium: "数字图像",
    journal: "",
    websiteTitle: "",
    containerTitle: "",
    organization: "示例研究院",
    publisher: "",
  },
  treaty: {
    caseName: "国际条约示例",
    treatyParties: "中国及其他缔约方",
    treatyDate: "1992-06-05",
    effectiveDate: "1993-12-29",
    legalReporter: "联合国条约汇编",
    publisher: "联合国",
    jurisdiction: "",
    lawNumber: "",
    carrier: "none",
    url: "",
    accessed: "",
    persistentIdentifier: "",
  },
  "dictionary-entry": { containerTitle: "现代汉语词典", editor: "词典编纂委员会" },
  "encyclopedia-article": { containerTitle: "中国大百科全书", editor: "百科全书编委会" },
  "forum-post": { postType: "论坛帖子", forumTitle: "学术研究论坛" },
  hearing: { committee: "法律委员会", documentNumber: "听证记录-2024-01" },
  document: { organization: "示例发布机构" },
  "instant-message": { medium: "即时消息", platform: "示例即时通信平台" },
  letter: { medium: "私人信件" },
  preprint: {
    reportType: "预印本",
    repository: "arXiv",
    series: "",
    city: "",
    organization: "",
    publisher: "",
    reportNumber: "",
    pages: "",
    publicationDate: "2024-05-20",
    accessed: "2025-03-08",
    url: "https://example.org/preprint",
    version: "v2",
  },
  presentation: { presentationType: "会议报告", eventName: "学术研究年会" },
  artwork: { medium: "油画" },
  image: { medium: "数字图像" },
  manuscript: {
    reportNumber: "档案号-2024-01",
    collection: "近现代史档案全宗",
    archive: "国家档案馆",
  },
  map: {
    series: "中华人民共和国地图系列",
    edition: "2024年版",
    publisher: "中国地图出版社",
  },
  blog: { websiteType: "个人博客", websiteTitle: "学术研究博客" },
  legislation: {
    billNumber: "",
    publicLawNumber: "",
    codeTitle: "",
    codeVolume: "",
    codeNumber: "",
    codePages: "",
    legislativeSession: "",
    committee: "",
    documentNumber: "",
  },
  regulation: {
    billNumber: "",
    publicLawNumber: "",
    codeTitle: "",
    codeVolume: "",
    codeNumber: "",
    codePages: "",
    legislativeSession: "",
    committee: "",
    documentNumber: "",
  },
  bill: {
    billNumber: "议案第10号",
    lawNumber: "",
    publicLawNumber: "",
    codeTitle: "",
    codeVolume: "",
    codeNumber: "",
    codePages: "",
    effectiveDate: "",
    enactedDate: "",
    committee: "",
    documentNumber: "",
  },
  statute: {
    lawNumber: "法律第10号",
    billNumber: "",
    publicLawNumber: "",
    codeTitle: "",
    codeVolume: "",
    codeNumber: "",
    codePages: "",
    committee: "",
    documentNumber: "",
  },
  newspaper: { section: "要闻版" },
  website: { websiteTitle: "示例研究网站" },
};

const EMPTY_REFERENCE = {
  type: "book",
  author: "",
  title: "",
  shortTitle: "",
  year: "",
  language: "",
  month: "",
  day: "",
  publicationDate: "",
  publisher: "",
  websiteTitle: "",
  journal: "",
  containerTitle: "",
  editor: "",
  reviewedAuthor: "",
  reviewedTitle: "",
  composer: "",
  volume: "",
  issue: "",
  pages: "",
  edition: "",
  url: "",
  accessed: "",
  persistentIdentifier: "",
  institution: "",
  city: "",
  organization: "",
  reportNumber: "",
  standardNumber: "",
  patentNumber: "",
  patentReferences: "",
  country: "",
  version: "",
  archive: "",
  medium: "",
  translator: "",
  series: "",
  seriesEditor: "",
  seriesNumber: "",
  volumeCount: "",
  totalPages: "",
  journalAbbreviation: "",
  isbn: "",
  issn: "",
  applicationDate: "",
  grantDate: "",
  enactedDate: "",
  effectiveDate: "",
  history: "",
  legalReporter: "",
  docketNumber: "",
  releaseNumber: "",
  repository: "",
  dataProvider: "",
  reportType: "",
  presentationType: "",
  creatorRole: "",
  recordingFormat: "",
  runningTime: "",
  programTitle: "",
  episodeNumber: "",
  network: "",
  label: "",
  distributor: "",
  studio: "",
  genre: "",
  manuscriptType: "",
  locInArchive: "",
  callNumber: "",
  libraryCatalog: "",
  websiteType: "",
  postType: "",
  forumTitle: "",
  mapType: "",
  imageType: "",
  softwareSystem: "",
  programmingLanguage: "",
  issuingAuthority: "",
  applicationNumber: "",
  priorityNumbers: "",
  legalStatus: "",
  billNumber: "",
  publicLawNumber: "",
  codeTitle: "",
  codeVolume: "",
  codeNumber: "",
  codePages: "",
  legislativeBody: "",
  legislativeSession: "",
  committee: "",
  documentNumber: "",
  platform: "",
  accountName: "",
  interviewer: "",
  interviewee: "",
  host: "",
  eventName: "",
  venue: "",
  scale: "",
  dimensions: "",
  catalogNumber: "",
  figureNumber: "",
  collection: "",
  recipient: "",
  section: "",
  accessMode: "",
  caseName: "",
  court: "",
  caseNumber: "",
  lawNumber: "",
  jurisdiction: "",
  communicator: "",
  carrier: "",
  databaseName: "",
  seriesTitle: "",
  serialTitle: "",
  volumeRange: "",
  catalogName: "",
  conferenceName: "",
  treatyParties: "",
  treatyDate: "",
  abstract: "",
  rights: "",
  extra: "",
  additionalCreators: "",
};

const FORMAT_FIELD_LABELS = {
  author: "作者/责任者",
  title: "题名",
  shortTitle: "短标题",
  year: "出版年",
  language: "语言",
  month: "月",
  day: "日",
  publicationDate: "发布日期",
  publisher: "出版者",
  websiteTitle: "网站/博客名称",
  journal: "刊名",
  containerTitle: "来源题名",
  editor: "编者",
  reviewedAuthor: "被评作品作者",
  reviewedTitle: "被评作品题名",
  composer: "作曲者",
  volume: "卷号",
  issue: "期号",
  pages: "页码",
  edition: "版次/学位类型",
  url: "URL",
  accessed: "引用日期",
  persistentIdentifier: "永久标识符（CSTR/URN）",
  institution: "授予单位",
  city: "出版地",
  organization: "发布机构",
  reportNumber: "报告编号",
  standardNumber: "标准编号",
  patentNumber: "专利号",
  patentReferences: "相关专利",
  country: "国家/地区",
  version: "版本",
  archive: "收藏机构",
  medium: "媒介",
  translator: "译者",
  series: "丛书/系列",
  seriesEditor: "丛书编者",
  seriesNumber: "丛书编号",
  volumeCount: "卷数",
  totalPages: "总页数",
  journalAbbreviation: "刊名缩写",
  isbn: "ISBN",
  issn: "ISSN",
  applicationDate: "申请日期",
  grantDate: "授权日期",
  enactedDate: "通过日期",
  effectiveDate: "实施日期",
  history: "历史/程序记录",
  legalReporter: "判例汇编",
  docketNumber: "案号",
  releaseNumber: "发布编号",
  repository: "数据库/仓储",
  dataProvider: "数据提供者",
  reportType: "报告类型",
  presentationType: "论文形式",
  creatorRole: "责任者角色",
  recordingFormat: "录制格式",
  runningTime: "时长",
  programTitle: "节目名称",
  episodeNumber: "集数",
  network: "播出网络",
  label: "唱片公司/厂牌",
  distributor: "发行商",
  studio: "制作室",
  genre: "节目类型/体裁",
  manuscriptType: "手稿类型",
  locInArchive: "档案内位置",
  callNumber: "索书号",
  libraryCatalog: "馆藏目录",
  websiteType: "网站类型",
  postType: "帖子类型",
  forumTitle: "论坛/列表名称",
  mapType: "地图类型",
  imageType: "图像类型",
  softwareSystem: "适用系统",
  programmingLanguage: "编程语言",
  issuingAuthority: "授权机关",
  applicationNumber: "申请号",
  priorityNumbers: "优先权号",
  legalStatus: "法律状态",
  billNumber: "法案编号",
  publicLawNumber: "公法编号",
  codeTitle: "法典名称",
  codeVolume: "法典卷号",
  codeNumber: "法典编号",
  codePages: "法典页码",
  legislativeBody: "立法机关",
  legislativeSession: "立法会期",
  committee: "委员会",
  documentNumber: "文件编号",
  recipient: "收件人",
  section: "版面/条款",
  caseName: "案件名称",
  court: "法院/发布机关",
  caseNumber: "案件编号",
  lawNumber: "法规编号",
  jurisdiction: "管辖区",
  communicator: "通信人",
  databaseName: "数据库名称",
  seriesTitle: "系列题名",
  serialTitle: "连续出版物名称",
  volumeRange: "卷期范围",
  catalogName: "目录名称",
  conferenceName: "会议名称",
  treatyParties: "缔约方",
  treatyDate: "签署/缔结日期",
  abstract: "摘要",
  rights: "版权/许可",
  extra: "其他信息",
  additionalCreators: "其他创作者角色",
};

const FORMAT_TEMPLATE_FIELDS = Object.fromEntries(
  Object.keys(EMPTY_REFERENCE)
    .filter((key) => key !== "type")
    .map((key) => [
      key,
      key === "carrier"
        ? "OL"
        : `〔${FORMAT_FIELD_LABELS[key] || key}〕`,
    ]),
);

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
    const continuation = authors.some((author) => /[\u3400-\u9fff]/.test(author)) ? "等" : "et al.";
    return `${authors.slice(0, 3).join(", ")}, ${continuation}`;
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

function normalizeUrl(value) {
  return value ? value.trim() : "";
}

function formatGbtDate(value) {
  const date = value?.trim();
  if (!date) return "";
  const parts = date.match(/^(\d{4})[-/.年](\d{1,2})(?:[-/.月](\d{1,2})日?)?$/);
  if (!parts) return date;
  return [parts[1], parts[2].padStart(2, "0"), parts[3]?.padStart(2, "0")]
    .filter(Boolean)
    .join("-");
}

function bibliographySortKey(reference) {
  const authors = splitAuthors(reference.author);
  return (authors[0] || reference.title || reference.caseName || "")
    .trim()
    .toLocaleLowerCase("zh-CN");
}

function formattedCitation(reference, style) {
  const {
    type: selectedSourceType,
    author,
    title: sourceTitle,
    year,
    month,
    day,
    publicationDate,
    persistentIdentifier,
    publisher,
    websiteTitle,
    journal,
    volume,
    issue,
    pages,
    edition,
    url,
    accessed,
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
    reviewedAuthor,
    reviewedTitle,
    composer,
    treatyParties,
    treatyDate,
    translator,
    series,
    seriesEditor,
    seriesNumber,
    volumeCount,
    totalPages,
    journalAbbreviation,
    isbn,
    issn,
    applicationDate,
    grantDate,
    enactedDate,
    effectiveDate,
    legalReporter,
    docketNumber,
    releaseNumber,
    repository,
    dataProvider,
    reportType,
    presentationType,
    creatorRole,
    recordingFormat,
    runningTime,
    programTitle,
    episodeNumber,
    network,
    label,
    distributor,
    studio,
    genre,
    manuscriptType,
    locInArchive,
    callNumber,
    libraryCatalog,
    websiteType,
    postType,
    forumTitle,
    mapType,
    imageType,
    softwareSystem,
    programmingLanguage,
    issuingAuthority,
    applicationNumber,
    priorityNumbers,
    legalStatus,
    billNumber,
    publicLawNumber,
    codeTitle,
    codeVolume,
    codeNumber,
    codePages,
    legislativeBody,
    legislativeSession,
    committee,
    documentNumber,
    platform,
    accountName,
    interviewer,
    interviewee,
    host,
    eventName,
    venue,
    scale,
    dimensions,
    catalogNumber,
    figureNumber,
    collection,
    recipient,
    section,
    accessMode,
  } = reference;
  const title = selectedSourceType === "book-review" && (reviewedTitle || reviewedAuthor)
    ? `${sourceTitle || "书评题名"}（评介《${reviewedTitle || "原作"}》${reviewedAuthor ? `，${reviewedAuthor} 著` : ""}）`
    : selectedSourceType === "treaty"
      ? `${caseName || sourceTitle || "条约名称"}${treatyParties ? `（缔约方：${treatyParties}）` : ""}${treatyDate ? `（签署日期：${treatyDate}）` : ""}`
      : selectedSourceType === "musical-score"
        ? `${sourceTitle || "乐谱题名"}${medium ? `（${medium}）` : ""}`
        : selectedSourceType === "audio-recording" && composer
          ? `${sourceTitle || "录音题名"}（作曲者：${composer}）`
        : selectedSourceType === "pamphlet"
          ? sourceTitle || "小册子题名"
          : sourceTitle;
  const type = SOURCE_TYPE_ALIASES[selectedSourceType] || selectedSourceType;
  const name = authorsFor(style, author);
  const cleanUrl = normalizeUrl(url);
  const dateText = [year, month, day].filter(Boolean).join("-");
  const gbtDateText = formatGbtDate(dateText) || year || "出版年不详";
  const gbtPublicationDate = formatGbtDate(publicationDate) || formatGbtDate(dateText);
  const legislationDetails = [
    billNumber && `法案号 ${billNumber}`,
    publicLawNumber && `公法号 ${publicLawNumber}`,
    codeTitle,
    codeVolume && `卷 ${codeVolume}`,
    codeNumber && `编号 ${codeNumber}`,
    codePages && `页 ${codePages}`,
    legislativeBody,
    legislativeSession && `立法会期 ${legislativeSession}`,
    committee,
    documentNumber && `文件号 ${documentNumber}`,
  ].filter(Boolean).join("；");
  const container = containerTitle || journal || "";
  const organizationText = organization || institution || publisher || "";
  const websiteName = websiteTitle || publisher || organizationText;
  const link = cleanUrl;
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
  const gbtTypeCode = GB_T_TYPE_CODES[type] || "Z";
  const carrierCode = carrier === "none"
    ? ""
    : carrier && ["OL", "CD", "MT", "DK"].includes(carrier)
      ? carrier
      : cleanUrl
        ? "OL"
        : "";
  const gbtElectronicCarrierCode = carrierCode || "OL";
  const gbtCarrierSuffix = carrierCode ? `/${carrierCode}` : "";
  const gbtAccessDate = accessed ? `[${formatGbtDate(accessed)}]` : "";
  const gbtResourceSuffix = [
    gbtAccessDate,
    cleanUrl,
    persistentIdentifier?.trim(),
  ].filter(Boolean).join(" ");
  const gbtResourceTail = gbtResourceSuffix ? ` ${gbtResourceSuffix}` : "";

  if (selectedSourceType === "treaty") {
    const treatyName = caseName || sourceTitle || "条约名称";
    const treatyDateValue = treatyDate || year || "日期不详";
    const treatySource = legalReporter || publisher || organization || author || "条约文本来源";
    const treatyUrl = link ? ` ${link}` : "";
    if (style === "gbt") {
      return `${treatyName}[Z${gbtCarrierSuffix}]. ${jurisdiction ? `${jurisdiction}: ` : ""}${treatyParties ? `缔约方 ${treatyParties}, ` : ""}${formatGbtDate(treatyDateValue)}${effectiveDate ? ` (生效日期 ${formatGbtDate(effectiveDate)})` : ""}${lawNumber ? `. ${lawNumber}` : ""}. ${treatySource}.${gbtResourceTail}`;
    }
    if (["oscola", "bluebook", "aglc"].includes(style)) {
      return `${treatyName}${treatyParties ? ` (${treatyParties})` : ""}${lawNumber ? `, ${lawNumber}` : ""}${treatyDate ? ` (${treatyDate})` : ""}${effectiveDate ? ` (生效 ${effectiveDate})` : ""}. ${treatySource}.${treatyUrl}`;
    }
    if (style === "apa") {
      return `${treatyName}. (${treatyDateValue}).${treatyParties ? ` Treaty between ${treatyParties}.` : ""} ${treatySource}.${treatyUrl}`;
    }
    if (style === "mla" || style === "chicago" || style === "mhra") {
      return `${treatyName}. ${treatyParties ? `Treaty between ${treatyParties}, ` : ""}signed ${treatyDateValue}${effectiveDate ? `, effective ${effectiveDate}` : ""}. ${treatySource}.${treatyUrl}`;
    }
    if (style === "harvard" || style === "turabian" || style === "apsa") {
      return `${treatyName} (${treatyDateValue})${treatyParties ? `, between ${treatyParties}` : ""}${effectiveDate ? `, effective ${effectiveDate}` : ""}. ${treatySource}.${treatyUrl}`;
    }
    if (style === "vancouver" || style === "ama" || style === "cse" || style === "acs") {
      return `${treatyName}. Treaty${treatyParties ? ` between ${treatyParties}` : ""}; ${treatyDateValue}${effectiveDate ? ` (effective ${effectiveDate})` : ""}. ${treatySource}.${treatyUrl}`;
    }
    return `[1] ${treatyName}${treatyParties ? `, between ${treatyParties}` : ""}, ${treatyDateValue}. ${treatySource}.${treatyUrl}`;
  }

  if (style === "apa") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. ${journal || "期刊名"}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `, ${pages}` : ""}${cleanUrl ? ` ${cleanUrl}` : "."}`;
    }
    if (type === "chapter") {
      return `${authorText}(${year || "n.d."}). ${title || "章节标题"}。In ${editor ? `${editor} (Ed.)` : ""}, ${container || "图书名称"}${pages ? ` (pp. ${pages})` : ""}${edition ? ` (${edition} ed.)` : ""}. ${publisher || "出版商"}${cleanUrl ? ` ${cleanUrl}` : "."}`;
    }
    if (type === "newspaper" || type === "magazine") {
      return `${authorText}(${dateText || "n.d."}). ${title || "标题"}. ${container || "刊物名称"}${pages ? `, ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}(${apaDate || "n.d."}). ${title || "标题"}. ${websiteName ? `${websiteName}. ` : ""}${cleanUrl}${accessed ? ` (检索于 ${accessed})` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"} [${edition || "学位论文"}${institution ? `, ${institution}` : ""}].${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "conference") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. In ${journal || "会议名称"}${pages ? ` (pp. ${pages})` : ""}.${publisher ? ` ${publisher}.` : ""}${cleanUrl ? ` ${cleanUrl}` : ""}`;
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
      return `${authorText}(${year || "n.d."}). ${title || "数据集名称"}${version ? ` (Version ${version})` : ""} [Data set]. ${publisher || organizationText || "发布机构"}${cleanUrl ? ` ${cleanUrl}` : "."}`;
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
    return `${authorText}(${year || "n.d."}). ${title || "标题"}${edition ? ` (${edition} ed.)` : ""}. ${publisher || "出版商"}.${link ? ` ${link}` : ""}`;
  }

  if (style === "mla") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"}${volume ? `, vol. ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${year ? `, ${year}` : ""}${pages ? `, pp. ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${websiteName || "网站名称"}${date ? `, ${date}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}${title || "标题"}. ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}. ${edition || "学位论文"}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}. ${publisher || "出版商"}${year ? `, ${year}` : ""}${edition ? `, ${edition} ed.` : ""}.${link ? ` ${link}` : ""}`;
  }

  if (style === "chicago") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"}${volume ? ` ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${year ? ` (${year})` : ""}${pages ? `: ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${websiteName || "网站名称"}${date ? `, ${date}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}"${title || "标题"}." ${edition || "学位论文"}, ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}${year ? `, ${year}` : ""}.${link ? ` ${link}` : ""}`;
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
      return `${authorText}(${year || "n.d."}) '${title || "标题"}'. ${websiteName || "网站名称"}${dateText ? `, ${dateText}` : ""}.${link ? ` Available at: ${link}` : ""}${accessed ? ` (Accessed: ${accessed})` : ""}`;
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
      return `${authorText}(${year || "n.d."}) ${title || "数据集名称"}${version ? ` (版本 ${version})` : ""} [Dataset]. ${publisher || organizationText || "发布机构"}${cleanUrl ? `. ${cleanUrl}` : "."}`;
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
      return `${authorText}${title || "标题"}. ${container || "期刊名"} ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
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
      return `${authorText}${title || "标题"} [Internet]. ${websiteName || "网站名称"}; ${year || ""}${dateText ? ` [cited ${accessed || dateText}]` : ""}. Available from: ${cleanUrl || "链接未填写"}`;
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
      return `${authorText}${title || "数据集名称"} [dataset]${version ? `; version ${version}` : ""}. ${publisher || organizationText || "发布机构"}; ${year || ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (type === "software") {
      return `${authorText}${title || "软件名称"} [computer software]${version ? `. Version ${version}` : ""}. ${publisher || organizationText || "开发机构"}; ${year || ""}.${cleanUrl ? ` Available from: ${cleanUrl}` : ""}`;
    }
    if (["audiovisual", "manuscript", "encyclopedia", "magazine", "newspaper"].includes(type)) {
      return `${authorText}${title || "标题"}${medium ? ` [${medium}]` : ""}. ${container || organizationText || publisher || "发布机构"}; ${year || ""}.${link ? ` Available from: ${link}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || organizationText || "出版商"}; ${year || ""}.${link ? ` Available from: ${link}` : ""}`;
  }

  if (style === "ieee") {
    const authorText = name ? `${name}, ` : "";
    if (type === "article") {
      return `[1] ${authorText}"${title || "标题"}," ${container || "期刊名"}${volume ? `, vol. ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${pages ? `, pp. ${pages}` : ""}${year ? `, ${year}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (type === "conference") {
      return `[1] ${authorText}"${title || "标题"}," in ${container || "会议名称"}${pages ? `, pp. ${pages}` : ""}${year ? `, ${year}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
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
    return `[1] ${authorText}${title || "标题"}${edition ? `, ${edition} ed.` : ""}.${city ? ` ${city}:` : ""} ${publisher || "出版商"}${year ? `, ${year}` : ""}.${link ? ` ${link}` : ""}`;
  }

  if (["ama", "cse", "acs"].includes(style)) {
    const authorText = name ? `${name}. ` : "";
    if (style === "ama") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"}. ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.`;
      if (type === "chapter") return `${authorText}${title || "章节标题"}. In: ${editor ? `${editor}, ed. ` : ""}${container || "图书名称"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}; ${year || ""}${pages ? `:${pages}` : ""}.`;
      if (type === "website") return `${authorText}${title || "标题"}. ${websiteName || "网站名称"}. Published ${dateText || year || ""}. ${link ? `Accessed ${accessed || ""}. ${link}` : ""}`;
      if (type === "report") return `${authorText}${title || "报告标题"}${reportNumber ? `. ${reportNumber}` : ""}. ${organizationText || "机构"}; ${year || ""}.${link ? ` ${link}` : ""}`;
      if (type === "dataset") return `${authorText}${title || "数据集名称"}${version ? `. Version ${version}` : ""}. ${publisher || organizationText || "发布机构"}; ${year || ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    if (style === "cse") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"}. ${year || ""}${volume ? `;${volume}` : ""}${issue ? `(${issue})` : ""}${pages ? `:${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
      if (type === "book" || type === "chapter") return `${authorText}${title || "书名或章节标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}; ${year || ""}${pages ? `. ${pages} p` : ""}.`;
      if (type === "report") return `${authorText}${title || "报告标题"}${reportNumber ? `. ${reportNumber}` : ""}. ${organizationText || "机构"}; ${year || ""}.${link ? ` ${link}` : ""}`;
    }
    if (style === "acs") {
      if (type === "article") return `${authorText}${title || "标题"}. ${container || "期刊名"} ${year || ""}, ${volume || ""}${issue ? ` (${issue})` : ""}${pages ? `, ${pages}` : ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
      if (type === "chapter") return `${authorText}${title || "章节标题"}. In ${container || "图书名称"}${editor ? `; ${editor}, Ed.` : ""}; ${publisher || "出版商"}: ${city || ""}, ${year || ""}${pages ? `; pp ${pages}` : ""}.`;
      if (type === "dataset") return `${authorText}${title || "数据集名称"}${version ? `, ${version}` : ""}. ${publisher || organizationText || "发布机构"}, ${year || ""}.${cleanUrl ? ` ${cleanUrl}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${publisher || organizationText || "出版商"}; ${year || ""}.${link ? ` ${link}` : ""}`;
  }

  if (["oscola", "mhra", "apsa", "bluebook", "aglc"].includes(style)) {
    const authorText = name ? `${name}. ` : "";
    if (style === "oscola" || style === "bluebook" || style === "aglc") {
      if (type === "legal") {
        if (style === "oscola") return `${caseName || title || "判例名称"}${caseNumber ? ` [${year || ""}] ${caseNumber}` : ""}${court ? ` (${court})` : ""}${pages ? ` [${pages}]` : ""}.`;
        if (style === "bluebook") return `${caseName || title || "Case Name"}${caseNumber ? `, ${caseNumber}` : ""}${pages ? ` (${court || "Court"} ${year || ""})` : ""}.`;
        return `${caseName || title || "判例名称"}${caseNumber ? ` (${caseNumber})` : ""}${court ? ` (${court})` : ""}${year ? ` [${year}]` : ""}${pages ? ` ${pages}` : ""}.`;
      }
      if (type === "legislation") return `${caseName || title || "法规名称"}${lawNumber ? ` (${lawNumber})` : ""}${jurisdiction ? ` (${jurisdiction})` : ""}${enactedDate || year ? ` ${enactedDate || year}` : ""}.`;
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
      if (type === "legal" || type === "legislation") return `${authorText}${caseName || title || "法律来源"}${enactedDate || year ? `. ${enactedDate || year}` : ""}${jurisdiction ? `. ${jurisdiction}` : ""}${caseNumber ? `, ${caseNumber}` : ""}.`;
    }
    return `${authorText}${title || "标题"}.${year ? ` ${year}` : ""}${container ? `. ${container}` : ""}${publisher ? `. ${publisher}` : ""}${link ? `. ${link}` : ""}`;
  }

  const gbtAuthor = name ? `${name}. ` : "";
  const mediaAuthor = name ? `${name}${creatorRole ? `（${creatorRole}）` : ""}. ` : "";
  const gbtYear = year || "出版年不详";
  const gbtEdition = edition ? (edition.endsWith("版") ? edition : `${edition}版`) : "";
  if (type === "book") {
    return `${gbtAuthor}${title || "书名"}[M${gbtCarrierSuffix}]. ${translator ? `${translator}, 译. ` : ""}${gbtEdition ? `${gbtEdition}. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版者"}, ${gbtYear}${pages ? `: ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "article") {
    const journalName = journal || journalAbbreviation || "期刊名";
    return `${gbtAuthor}${title || "标题"}[J${gbtCarrierSuffix}]. ${journalName}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${gbtResourceTail}`;
  }
  if (type === "serial") {
    return `${gbtAuthor}${title || "连续出版物名称"}[J${gbtCarrierSuffix}]. ${city ? `${city}: ` : ""}${publisher || "出版单位"}, ${volumeRange || gbtYear}.${gbtResourceTail}`;
  }
  if (type === "serial-extracted") {
    return `${gbtAuthor}${title || "析出文献标题"}[J${gbtCarrierSuffix}]. ${serialTitle || "连续出版物名称"}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${gbtResourceTail}`;
  }
  if (type === "monograph-extracted") {
    return `${gbtAuthor}${title || "析出文献标题"}[M${gbtCarrierSuffix}]//${editor ? `${editor}, 编. ` : ""}${containerTitle || "专著名称"}${gbtEdition ? `. ${gbtEdition}` : ""}. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pageText}.${gbtResourceTail}`;
  }
  if (type === "thesis") {
    return `${gbtAuthor}${title || "标题"}[D${gbtCarrierSuffix}]. ${city ? `${city}: ` : ""}${institution || publisher || "授予单位"}, ${gbtYear}${pages ? `: ${pages}` : ""}.${repository ? ` ${repository}.` : ""}${gbtResourceTail}`;
  }
  if (type === "conference") {
    const proceedingsTitle = journal || containerTitle;
    const meetingTitle = conferenceName || venue || proceedingsTitle || "会议名称";
    const sourceDetails = proceedingsTitle
      ? `${proceedingsTitle}. ${city ? `${city}: ` : ""}${publisher || "出版者"}, ${gbtYear}${pageText}`
      : `${meetingTitle}, ${gbtDateText}${pages ? `: ${pages}` : ""}`;
    return `${gbtAuthor}${title || "标题"}[C${gbtCarrierSuffix}]//${sourceDetails}.${gbtResourceTail}`;
  }
  if (type === "chapter") {
    return `${gbtAuthor}${title || "章节标题"}[M${gbtCarrierSuffix}]//${editor ? `${editor}, 编. ` : ""}${containerTitle || "图书名称"}${gbtEdition ? `. ${gbtEdition}` : ""}. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pageText}.${gbtResourceTail}`;
  }
  if (type === "newspaper") {
    return `${gbtAuthor}${title || "标题"}[N${gbtCarrierSuffix}]. ${journal || "报纸名称"}, ${gbtDateText}${section ? `(${section})` : pages ? `(${pages})` : ""}.${gbtResourceTail}`;
  }
  if (type === "magazine") {
    const journalName = journal || journalAbbreviation || "杂志名称";
    return `${gbtAuthor}${title || "标题"}[J${gbtCarrierSuffix}]. ${journalName}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${gbtResourceTail}`;
  }
  if (type === "report") {
    if (selectedSourceType === "preprint") {
      return `${gbtAuthor}${title || "预印本题名"}[PP/${gbtElectronicCarrierCode}]. ${version ? `${version}. ` : ""}${repository || organization || "预印本平台"}${gbtPublicationDate ? `(${gbtPublicationDate})` : ""}${gbtAccessDate}.${cleanUrl ? ` ${cleanUrl}` : ""}${persistentIdentifier ? ` ${persistentIdentifier.trim()}` : ""}`;
    }
    const reportDetails = [reportNumber, pages].filter(Boolean).join(". ");
    const reportCode = selectedSourceType === "pamphlet" ? "Z" : "R";
    const reportTypeText = selectedSourceType === "pamphlet" && ["小册子", "pamphlet"].includes((reportType || "").toLowerCase())
      ? ""
      : reportType;
    return `${gbtAuthor}${title || "报告标题"}[${reportCode}${gbtCarrierSuffix}]. ${reportTypeText ? `${reportTypeText}. ` : ""}${reportNumber ? `${reportNumber}. ` : ""}${city ? `${city}: ` : ""}${organization || repository || publisher || "机构"}, ${gbtYear}${pages ? `: ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "standard") {
    return `${standardNumber || "标准编号"} ${title || "标准名称"}[S${gbtCarrierSuffix}].${gbtResourceTail}`;
  }
  if (type === "patent") {
    const patentDate = formatGbtDate(grantDate || gbtPublicationDate || dateText);
    return `${gbtAuthor || (organization ? `${organization}. ` : "")}${title || "专利名称"}: ${patentNumber || "专利号"}[P${gbtCarrierSuffix}]. ${patentDate || gbtYear}${pages ? `: ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "encyclopedia") {
    return `${gbtAuthor}${title || "条目标题"}[K${gbtCarrierSuffix}]//${editor ? `${editor}, 编. ` : ""}${containerTitle || "辞书名称"}${gbtEdition ? `. ${gbtEdition}` : ""}. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${pages ? `: ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "audiovisual") {
    const recordingDetails = [
      recordingFormat && `格式 ${recordingFormat}`,
      programTitle && `节目 ${programTitle}`,
      episodeNumber && `集 ${episodeNumber}`,
      runningTime && `时长 ${runningTime}`,
      genre,
    ].filter(Boolean).join(", ");
    const mediaSources = [studio, distributor, label, network, publisher || organization].filter(Boolean).join("；");
    return `${mediaAuthor}${title || "音视频题名"}[Z${gbtCarrierSuffix}]. ${medium || "音视频资源"}${recordingDetails ? `, ${recordingDetails}` : ""}${series ? `, ${series}` : ""}. ${city ? `${city}: ` : ""}${mediaSources || "制作机构"}, ${gbtYear}.${gbtResourceTail}`;
  }
  if (type === "manuscript") {
    const archiveLocations = [locInArchive, callNumber && `索书号 ${callNumber}`, libraryCatalog && `目录 ${libraryCatalog}`].filter(Boolean).join("；");
    return `${gbtAuthor}${title || "手稿名称"}[A${gbtCarrierSuffix}]. ${manuscriptType ? `${manuscriptType}. ` : ""}${collection ? `${collection}, ` : ""}${archive || "档案馆"}${city ? `, ${city}` : ""}, ${gbtDateText}${reportNumber ? `. 档案号 ${reportNumber}` : ""}${archiveLocations ? `. ${archiveLocations}` : ""}.${gbtResourceTail}`;
  }
  if (type === "ancient") {
    return `${gbtAuthor}${title || "古籍名称"}[O${gbtCarrierSuffix}]. ${editor ? `${editor}, 校注. ` : ""}${edition ? `${edition}. ` : ""}${archive ? `${archive}藏. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版者"}, ${gbtYear}${pages ? `. ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "compilation") {
    return `${gbtAuthor}${title || "汇编名称"}[G${gbtCarrierSuffix}]. ${editor ? `${editor}, 编. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版单位"}, ${gbtYear}${volumeRange ? `. ${volumeRange}` : ""}.${gbtResourceTail}`;
  }
  if (type === "reference-tool") {
    return `${gbtAuthor}${title || "参考工具名称"}[K${gbtCarrierSuffix}]. ${editor ? `${editor}, 编. ` : ""}${edition ? `${edition}. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版单位"}, ${gbtYear}${volumeRange ? `. ${volumeRange}` : ""}${pages ? `: ${pages}` : ""}.${gbtResourceTail}`;
  }
  if (type === "search-tool") {
    return `${gbtAuthor}${title || "检索工具名称"}[W/${gbtElectronicCarrierCode}]. ${databaseName ? `${databaseName}. ` : ""}${platform || publisher || "发布单位"}, ${gbtYear}.${gbtResourceTail}`;
  }
  if (type === "bulletin") {
    return `${gbtAuthor}${title || "电子公告"}[EB/${gbtElectronicCarrierCode}]. ${publisher || "发布单位"}${releaseNumber || reportNumber ? `, ${releaseNumber || reportNumber}` : ""}${gbtPublicationDate ? `(${gbtPublicationDate})` : `, ${gbtYear}`}.${gbtResourceTail}`;
  }
  if (type === "dataset") {
    return `${gbtAuthor}${title || "数据集名称"}[DS/${gbtElectronicCarrierCode}]. ${version ? `${version}. ` : ""}${dataProvider ? `${dataProvider}. ` : ""}${repository || publisher || organization || "数据仓储"}${gbtPublicationDate ? `(${gbtPublicationDate})` : ""}${gbtAccessDate}.${cleanUrl ? ` ${cleanUrl}` : ""}${persistentIdentifier ? ` ${persistentIdentifier.trim()}` : ""}`;
  }
  if (type === "software") {
    return `${gbtAuthor}${title || "软件名称"}: ${version || "版本未注明"}[CP/${gbtElectronicCarrierCode}]. ${publisher || organization || "开发机构"}${gbtPublicationDate ? `(${gbtPublicationDate})` : ""}${gbtAccessDate}.${cleanUrl ? ` ${cleanUrl}` : ""}${persistentIdentifier ? ` ${persistentIdentifier.trim()}` : ""}`;
  }
  if (type === "website") {
    return `${gbtAuthor}${title || "标题"}[EB/${gbtElectronicCarrierCode}]. ${gbtPublicationDate ? `(${gbtPublicationDate})` : ""}${gbtAccessDate}.${cleanUrl ? ` ${cleanUrl}` : ""}${persistentIdentifier ? ` ${persistentIdentifier.trim()}` : ""}`;
  }
  if (type === "legislation" || type === "regulation") {
    return `${caseName || title || "法规名称"}[Z${gbtCarrierSuffix}]. ${jurisdiction ? `${jurisdiction}: ` : ""}${legislativeBody || court || organization || "发布机关"}${lawNumber ? `, ${lawNumber}` : ""}, ${formatGbtDate(enactedDate || dateText) || gbtYear}${effectiveDate ? ` (施行日期 ${formatGbtDate(effectiveDate)})` : ""}${section ? `, ${section}` : ""}${legislationDetails ? `. ${legislationDetails}` : ""}.${gbtResourceTail}`;
  }
  if (type === "government") {
    const issuer = selectedSourceType === "hearing"
      ? committee || organization || court || "听证委员会"
      : organization || court || "政府机构";
    const sourceDetails = selectedSourceType === "hearing"
      ? [documentNumber, legislativeBody, legislativeSession, pages].filter(Boolean).join(". ")
      : [reportNumber, documentNumber, committee, pages].filter(Boolean).join(". ");
    return `${issuer}. ${title || "政府文件"}[Z${gbtCarrierSuffix}]. ${series ? `${series}. ` : ""}${city ? `${city}: ` : ""}${publisher || organization || "发布机构"}, ${gbtDateText}${sourceDetails ? `. ${sourceDetails}` : ""}.${gbtResourceTail}`;
  }
  if (type === "legal") {
    return `${caseName || title || "判例名称"}[Z${gbtCarrierSuffix}]. ${legalReporter || "判例汇编"}${volume ? ` ${volume}` : ""}${pages ? `, ${pages}` : ""} (${court || "审判法院"}, ${gbtDateText})${docketNumber ? `, ${docketNumber}` : caseNumber ? `, ${caseNumber}` : ""}.${gbtResourceTail}`;
  }
  if (type === "blog" || type === "social" || type === "press") {
    const itemTitle = type === "social" && accountName ? `${accountName}: ${title || "帖子内容"}` : title || "文献标题";
    const itemType = ["blog", "social"].includes(type) ? postType : "";
    const siteType = type === "blog" ? websiteType : "";
    const sourcePlatform = selectedSourceType === "forum-post"
      ? forumTitle || platform
      : selectedSourceType === "blog"
        ? websiteTitle || platform
        : platform;
    return `${gbtAuthor}${itemTitle}[EB/${gbtElectronicCarrierCode}]. ${itemType ? `${itemType}. ` : ""}${siteType ? `${siteType}. ` : ""}${sourcePlatform || publisher || organization || "发布平台"}${releaseNumber ? `, ${releaseNumber}` : ""}${gbtPublicationDate ? `(${gbtPublicationDate})` : `, ${gbtDateText}`}${gbtResourceTail}`;
  }
  if (type === "interview") {
    return `${interviewee || author || "受访者"}. ${title || "访谈题名"}[Z${gbtCarrierSuffix}]. ${interviewer ? `采访者 ${interviewer}, ` : ""}${publisher || organization || "访谈发布方"}, ${gbtDateText}${medium ? ` (${medium})` : ""}.${gbtResourceTail}`;
  }
  if (type === "lecture") {
    return `${author || "讲者"}. ${title || "讲座题名"}[Z${gbtCarrierSuffix}]${presentationType ? `（${presentationType}）` : ""}. ${host || organization || publisher || "主办机构"}, ${gbtDateText}${eventName ? `, ${eventName}` : ""}${venue || city ? `, ${venue || city}` : ""}.${gbtResourceTail}`;
  }
  if (type === "map") {
    return `${author || "制图者"}. ${title || "地图题名"}[CM${gbtCarrierSuffix}]. ${scale ? `${scale}. ` : ""}${series ? `${series}. ` : ""}${edition ? `${edition}. ` : ""}${city ? `${city}: ` : ""}${publisher || organization || "出版者"}, ${gbtYear}.${gbtResourceTail}`;
  }
  if (type === "artwork") {
    return (author || "创作者") + ". " + (title || "作品名") + "[Z" + gbtCarrierSuffix + "]. " +
      (dateText || gbtYear) +
      (imageType ? ", " + imageType : "") +
      (medium ? ", " + medium : "") +
      (dimensions ? ", " + dimensions : "") +
      (catalogNumber ? ", " + catalogNumber : "") +
      ", " + (archive || organization || "收藏机构") +
      (city ? ", " + city : "") +
      (gbtResourceTail ? `.${gbtResourceTail}` : ".");
  }
  if (type === "image") {
    return (author || "创作者") + ". " + (title || "图片题名") + "[Z" + gbtCarrierSuffix + "]. " +
      (imageType ? imageType + ", " : "") +
      (medium ? medium + ", " : "") +
      (containerTitle ? containerTitle + ", " : "") +
      (publisher || organization || "发布机构") + ", " + (dateText || gbtYear) +
      (figureNumber ? `, 图 ${figureNumber}` : "") +
      (dimensions ? `, ${dimensions}` : "") +
      (gbtResourceTail ? `.${gbtResourceTail}` : ".");
  }
  if (selectedSourceType === "letter") {
    const archiveInfo = [locInArchive, callNumber && `索书号 ${callNumber}`, libraryCatalog].filter(Boolean).join("；");
    return `${author || "发件人"}. ${title || "信件题名"}[Z${gbtCarrierSuffix}]. 收件人: ${recipient || communicator || "收件人"}, ${gbtDateText}${medium ? ` (${medium})` : ""}${archive ? `. ${archive}` : ""}${reportNumber ? `, 档案号 ${reportNumber}` : ""}${archiveInfo ? `. ${archiveInfo}` : ""}.${gbtResourceTail}`;
  }
  if (selectedSourceType === "instant-message") {
    return `${author || "发送者"}. ${title || "消息主题"}[Z/${gbtElectronicCarrierCode}]. 收件人: ${recipient || communicator || "收件人"}, ${platform || medium || "即时通信平台"}, ${gbtDateText}.${gbtResourceTail}`;
  }
  if (type === "email") {
    return `${author || "发件人"}. ${title || "邮件主题"}[Z/OL]. 收件人: ${recipient || communicator || "收件人"}, ${gbtDateText}${medium ? ` (${medium})` : ""}${organization ? `, ${organization}` : ""}.${gbtResourceTail}`;
  }
  return `${gbtAuthor}${title || "标题"}[${gbtTypeCode}${gbtCarrierSuffix}]. ${medium ? `${medium}. ` : ""}${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${gbtEdition ? `. ${gbtEdition}` : ""}${pages ? `: ${pages}` : ""}${series ? `. ${series}` : ""}.${gbtResourceTail}`;
}

function Icon({ name, size = 18 }) {
  const paths = {
    book: <><path d="M5 4.5h11.5A1.5 1.5 0 0 1 18 6v13H6.5A1.5 1.5 0 0 1 5 17.5z" /><path d="M5 16h13M8 8h7M8 11h7" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4 4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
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

function TextAreaField({ label, value, onChange, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function App() {
  const [references, setReferences] = useState(loadReferences);
  const [style, setStyle] = useState("apa");
  const [form, setForm] = useState(EMPTY_REFERENCE);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [editingId, setEditingId] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(references));
  }, [references]);

  const sourceType = TYPES.find((type) => type.id === form.type);
  const hasSpecificTitle = ["legal", "legislation", "bill", "statute", "regulation", "treaty"].includes(form.type);
  const creatorLabel = {
    patent: "发明人",
    "book-review": "书评作者",
    "musical-score": "作曲者",
    "audio-recording": "表演者",
    film: "导演",
    podcast: "播客主持人",
    "radio-broadcast": "导演 / 主持人",
    "tv-broadcast": "导演 / 主持人",
    "video-recording": "导演 / 创作者",
    artwork: "艺术家 / 创作者",
    map: "制图者",
    software: "程序员",
    presentation: "报告人",
    "dictionary-entry": "词条著者",
    "encyclopedia-article": "条目著者",
    email: "发件人",
    letter: "发件人",
    "instant-message": "发送者",
    bill: "提案人 / 发起人",
    statute: "立法发起人",
    treaty: "签署 / 发布机构",
  }[form.type] || "作者 / 责任者";
  const titleLabel = {
    email: "邮件主题",
    letter: "信件主题",
    "instant-message": "消息主题",
    "book-review": "书评题名",
    "musical-score": "乐谱题名",
    figure: "插图题名",
  }[form.type] || (hasSpecificTitle ? "通用标题（可留空）" : "标题");
  const selectedStyle = STYLES.find((item) => item.id === style);
  const styleName = selectedStyle?.name || "引用格式";
  const styleDetail = selectedStyle?.detail;
  const preview = useMemo(() => formattedCitation(form, style), [form, style]);
  const sourceGuideFormat = style === "gbt"
    ? GB_T_FORMATS[form.type]
    : formattedCitation({ ...FORMAT_TEMPLATE_FIELDS, type: form.type }, style);
  const sourceExampleTitle = `${sourceType?.name || "文献"}示例`;
  const sourceGuideExample = formattedCitation(
    {
      ...EXAMPLE_FIELDS,
      ...(EXAMPLE_FIELDS_BY_TYPE[form.type] || {}),
      title: sourceExampleTitle,
      caseName: hasSpecificTitle ? sourceExampleTitle : EXAMPLE_FIELDS.caseName,
      type: form.type,
    },
    style,
  );
  const filteredReferences = references.filter((reference) =>
    `${reference.title} ${reference.caseName} ${reference.author}`.toLowerCase().includes(query.toLowerCase()),
  );
  const isReady = Boolean(form.title.trim() || (hasSpecificTitle && form.caseName.trim()));

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function saveReference(event) {
    event.preventDefault();
    if (!isReady) return;
    if (editingId) {
      setReferences((current) => current.map((reference) =>
        reference.id === editingId ? { ...form, id: editingId } : reference,
      ));
      setEditingId("");
      setQuery("");
    } else {
      setReferences((current) => [
        ...current,
        { ...form, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` },
      ]);
    }
    setForm(EMPTY_REFERENCE);
  }

  function startEditingReference(reference) {
    const original = references.find((item) => item.id === editingId);
    const hasUnsavedChanges = Object.keys(EMPTY_REFERENCE).some((key) =>
      form[key] !== (editingId ? original?.[key] ?? EMPTY_REFERENCE[key] : EMPTY_REFERENCE[key]),
    );
    if (hasUnsavedChanges && !window.confirm("当前表单有未保存的更改，继续将丢弃这些更改。是否继续？")) return;

    const { id, ...fields } = reference;
    setForm({ ...EMPTY_REFERENCE, ...fields });
    setEditingId(id);
    document.querySelector(".editor-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function cancelEditing() {
    setEditingId("");
    setForm(EMPTY_REFERENCE);
  }

  function deleteReference(id) {
    setReferences((current) => current.filter((reference) => reference.id !== id));
    if (editingId === id) cancelEditing();
  }

  function deleteAllReferences() {
    if (!window.confirm(`确定删除全部 ${references.length} 条引用吗？此操作无法撤销。`)) return;
    setReferences([]);
    setQuery("");
    if (editingId) cancelEditing();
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
      <main className="main-content">
        <header className="topbar">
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
                  <div>
                    <h2>{editingId ? "编辑来源" : "添加来源"}</h2>
                    <p>{editingId ? "修改文献信息后保存更新" : "填写文献信息，生成对应格式"}</p>
                  </div>
                </div>
                <span className="optional-label">支持实时预览</span>
              </div>

              <form onSubmit={saveReference}>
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
                      <span className="source-type-icon" aria-hidden="true">[{type.code}]</span>
                      <span>{type.name}</span>
                    </button>
                  ))}
                </div>

                <section className="citation-guide" aria-label={`${sourceType?.name}引用格式和示例`}>
                  <div className="citation-guide-heading">
                    <strong>{sourceType?.name} · 引用格式与示例</strong>
                    <span>{styleName}{styleDetail ? ` · ${styleDetail}` : ""}</span>
                  </div>
                  <div className="citation-guide-row">
                    <span>格式结构 · {styleName}</span>
                    <p>{sourceGuideFormat}</p>
                  </div>
                  <div className="citation-guide-row">
                    <span>引用示例 · {styleName}</span>
                    <p>{sourceGuideExample}</p>
                  </div>
                </section>

                <div className="form-section-label details-label"><span>文献信息</span><span className="form-section-line" /></div>
                <div className="field-grid">
                  <Field
                    label={creatorLabel}
                    value={form.author}
                    onChange={(value) => updateField("author", value)}
                    placeholder={style === "gbt" ? "按文献原文种习惯著录，如：张三; Einstein A" : "如：张三; 李四"}
                  />
                  <Field label="出版年份" value={form.year} onChange={(value) => updateField("year", value)} placeholder="如：2024" />
                  <div className="field-grid-full">
                    <Field label={titleLabel} value={form.title} onChange={(value) => updateField("title", value)} placeholder="输入书名、文章名或网页标题" required={!hasSpecificTitle} />
                  </div>
                  <Field label="短标题（选填）" value={form.shortTitle} onChange={(value) => updateField("shortTitle", value)} placeholder="用于缩写引用的标题" />
                  <Field label="语言（选填）" value={form.language} onChange={(value) => updateField("language", value)} placeholder="如：zh-CN、en-US" />
                  {["book", "musical-score"].includes(form.type) && <>
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="如：商务印书馆" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：2" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：北京" />
                    <Field label="译者（选填）" value={form.translator} onChange={(value) => updateField("translator", value)} placeholder="译者姓名" />
                    <Field label="丛书名（选填）" value={form.series} onChange={(value) => updateField("series", value)} placeholder="丛书名称" />
                    <Field label="丛书编者（选填）" value={form.seriesEditor} onChange={(value) => updateField("seriesEditor", value)} placeholder="丛书主编" />
                    <Field label="丛书编号（选填）" value={form.seriesNumber} onChange={(value) => updateField("seriesNumber", value)} placeholder="如：第 5 册" />
                    <Field label="卷数（选填）" value={form.volumeCount} onChange={(value) => updateField("volumeCount", value)} placeholder="如：3 卷" />
                    <Field label="总页数（选填）" value={form.totalPages} onChange={(value) => updateField("totalPages", value)} placeholder="如：320 页" />
                    <Field label="引文页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：29 或 29–35" />
                    <Field label="ISBN（选填）" value={form.isbn} onChange={(value) => updateField("isbn", value)} placeholder="ISBN" />
                    {form.type === "musical-score" && <Field label="乐谱类型 / 形式（选填）" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="总谱、钢琴谱、声乐谱等" />}
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["article", "book-review"].includes(form.type) && <>
                    <Field label="期刊名称" value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="期刊名称" />
                    {form.type === "book-review" && <>
                      <Field label="被评作品作者" value={form.reviewedAuthor} onChange={(value) => updateField("reviewedAuthor", value)} placeholder="原作品作者" />
                      <Field label="被评作品题名" value={form.reviewedTitle} onChange={(value) => updateField("reviewedTitle", value)} placeholder="书籍或作品名称" />
                    </>}
                    <Field label="期刊缩写（选填）" value={form.journalAbbreviation} onChange={(value) => updateField("journalAbbreviation", value)} placeholder="规范刊名缩写" />
                    <Field label="卷号 / 期号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                    <Field label="期号" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24–38" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "chapter" && <>
                    <Field label="图书名称" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录章节的图书名称" />
                    <Field label="编者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="如：张三; 李四" />
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：2" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：120–128" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "website" && <>
                    <Field label="网站 / 所属出版物名称" value={form.websiteTitle} onChange={(value) => updateField("websiteTitle", value)} placeholder="网站、机构或出版物名称" />
                    <Field label="发布机构（选填）" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版者或负责机构" />
                    <Field label="网站类型（选填）" value={form.websiteType} onChange={(value) => updateField("websiteType", value)} placeholder="机构网站、个人网站等" />
                    <Field label="发布月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="如：5" />
                    <Field label="发布日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="如：20" />
                    <div className="field-grid-full">
                      <Field label="网页链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://example.com/article" />
                    </div>
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {(form.type === "newspaper" || form.type === "magazine") && <>
                    <Field label={form.type === "newspaper" ? "报纸名称" : "杂志名称"} value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="刊物名称" />
                    <Field label="出版月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="如：3" />
                    <Field label="出版日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="如：8" />
                    {form.type === "newspaper" && <Field label="版面 / 栏目（选填）" value={form.section} onChange={(value) => updateField("section", value)} placeholder="如：要闻版、A版" />}
                    <Field label={form.type === "newspaper" ? "版次 / 页码" : "页码"} value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：A4 或 12–16" />
                    {form.type === "magazine" && <>
                      <Field label="卷号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                      <Field label="期号" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                      <Field label="刊名缩写（选填）" value={form.journalAbbreviation} onChange={(value) => updateField("journalAbbreviation", value)} placeholder="规范刊名缩写" />
                    </>}
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "thesis" && <>
                    <Field label="授予单位" value={form.institution} onChange={(value) => updateField("institution", value)} placeholder="大学或研究机构" />
                    <Field label="学位类型" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="博士 / 硕士学位论文" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：上海" />
                    <Field label="论文库 / 仓储（选填）" value={form.repository} onChange={(value) => updateField("repository", value)} placeholder="学位论文数据库或机构仓储" />
                    <Field label="授予日期（选填）" value={form.effectiveDate} onChange={(value) => updateField("effectiveDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "conference" && <>
                    <Field label="会议录名称" value={form.journal} onChange={(value) => updateField("journal", value)} placeholder="论文集或会议录名称" />
                    <Field label="会议名称（选填）" value={form.conferenceName} onChange={(value) => updateField("conferenceName", value)} placeholder="会议正式名称" />
                    <Field label="论文形式（选填）" value={form.presentationType} onChange={(value) => updateField("presentationType", value)} placeholder="如：主题报告、海报" />
                    <Field label="会议地点（选填）" value={form.venue} onChange={(value) => updateField("venue", value)} placeholder="城市、会场" />
                    <Field label="出版者" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社或组织" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="如：北京" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：120–128" />
                    <div className="field-grid-full">
                      <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    </div>
                  </>}
                  {["report", "preprint", "pamphlet"].includes(form.type) && <>
                    <Field label="机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="发布机构" />
                    <Field label={form.type === "preprint" ? "预印本类型 / 状态" : form.type === "pamphlet" ? "出版物类型" : "报告类型（选填）"} value={form.reportType} onChange={(value) => updateField("reportType", value)} placeholder="如：技术报告、预印本、工作论文、小册子" />
                    <Field label="报告编号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="如：No. 24-18" />
                    <Field label="系列 / 项目（选填）" value={form.series} onChange={(value) => updateField("series", value)} placeholder="报告系列或项目名称" />
                    {form.type === "preprint" && <>
                      <Field label="预印本平台 / 仓储" value={form.repository} onChange={(value) => updateField("repository", value)} placeholder="如：arXiv、机构仓储" />
                      <Field label="版本（选填）" value={form.version} onChange={(value) => updateField("version", value)} placeholder="如：v2" />
                      <Field label="发布日期（选填）" value={form.publicationDate} onChange={(value) => updateField("publicationDate", value)} type="date" />
                    </>}
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "standard" && <>
                    <Field label="标准编号" value={form.standardNumber} onChange={(value) => updateField("standardNumber", value)} placeholder="如：GB/T 7714—2025" />
                    <Field label="发布机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="标准发布机构" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="发布日期" value={form.publicationDate} onChange={(value) => updateField("publicationDate", value)} type="date" />
                    <Field label="实施日期（选填）" value={form.effectiveDate} onChange={(value) => updateField("effectiveDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "patent" && <>
                    <Field label="专利号" value={form.patentNumber} onChange={(value) => updateField("patentNumber", value)} placeholder="如：US 10,123,456 B2" />
                    <Field label="国家 / 地区" value={form.country} onChange={(value) => updateField("country", value)} placeholder="如：美国" />
                    <Field label="专利权人" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="专利权人或申请机构" />
                    <Field label="授权机关（选填）" value={form.issuingAuthority} onChange={(value) => updateField("issuingAuthority", value)} placeholder="专利局或授权机构" />
                    <Field label="申请号（选填）" value={form.applicationNumber} onChange={(value) => updateField("applicationNumber", value)} placeholder="专利申请编号" />
                    <Field label="优先权号（选填）" value={form.priorityNumbers} onChange={(value) => updateField("priorityNumbers", value)} placeholder="优先权申请编号" />
                    <Field label="法律状态（选填）" value={form.legalStatus} onChange={(value) => updateField("legalStatus", value)} placeholder="申请中、已授权、失效等" />
                    <Field label="相关专利（选填）" value={form.patentReferences} onChange={(value) => updateField("patentReferences", value)} placeholder="相关专利号或引用关系，仅作资料记录" />
                    <Field label="申请日" value={form.applicationDate} onChange={(value) => updateField("applicationDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="授权 / 公告日" value={form.grantDate} onChange={(value) => updateField("grantDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "dataset" && <>
                    <Field label="数据仓储" value={form.repository} onChange={(value) => updateField("repository", value)} placeholder="仓储平台或机构" />
                    <Field label="数据提供者（选填）" value={form.dataProvider} onChange={(value) => updateField("dataProvider", value)} placeholder="数据集作者 / 团队" />
                    <Field label="发布机构（选填）" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发布机构" />
                    <Field label="版本" value={form.version} onChange={(value) => updateField("version", value)} placeholder="如：v2.1" />
                    <Field label="发布日期（选填）" value={form.publicationDate} onChange={(value) => updateField("publicationDate", value)} type="date" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {form.type === "software" && <>
                    <Field label="开发机构 / 出版商" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="机构名称" />
                    <Field label="版本" value={form.version} onChange={(value) => updateField("version", value)} placeholder="如：4.3.0" />
                    <Field label="开发者 / 维护团队（选填）" value={form.dataProvider} onChange={(value) => updateField("dataProvider", value)} placeholder="开发者或维护团队" />
                    <Field label="适用系统（选填）" value={form.softwareSystem} onChange={(value) => updateField("softwareSystem", value)} placeholder="如：Windows / macOS" />
                    <Field label="编程语言（选填）" value={form.programmingLanguage} onChange={(value) => updateField("programmingLanguage", value)} placeholder="如：Python" />
                    <Field label="发布日期（选填）" value={form.publicationDate} onChange={(value) => updateField("publicationDate", value)} type="date" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["encyclopedia", "encyclopedia-article", "dictionary-entry"].includes(form.type) && <>
                    <Field label={form.type === "dictionary-entry" ? "词典名称" : "百科 / 手册名称"} value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录条目的工具书名称" />
                    <Field label="编者 / 出版者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者或出版者" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：第 3 版" />
                    <Field label="卷号 / 页码 / 条目" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：第 2 卷，词条或页码" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="ISBN（选填）" value={form.isbn} onChange={(value) => updateField("isbn", value)} placeholder="ISBN" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["audiovisual", "audio-recording", "film", "podcast", "radio-broadcast", "tv-broadcast", "video-recording"].includes(form.type) && <>
                    <Field label="责任者角色（选填）" value={form.creatorRole} onChange={(value) => updateField("creatorRole", value)} placeholder="导演、表演者、作曲者、主持人等" />
                    {form.type === "audio-recording" && <Field label="作曲者（选填）" value={form.composer} onChange={(value) => updateField("composer", value)} placeholder="音乐或录音作品作曲者" />}
                    <Field label="媒体类别 / 类型" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="电影、播客、视频、音乐、广播等" />
                    <Field label="文件格式（选填）" value={form.recordingFormat} onChange={(value) => updateField("recordingFormat", value)} placeholder="DVD、CD、MP3、MP4 等" />
                    <Field label="节目 / 系列名称（选填）" value={form.programTitle} onChange={(value) => updateField("programTitle", value)} placeholder="节目、播客或电视系列名称" />
                    <Field label="系列 / 季（选填）" value={form.series} onChange={(value) => updateField("series", value)} placeholder="系列名称或季数" />
                    <Field label="集数（选填）" value={form.episodeNumber} onChange={(value) => updateField("episodeNumber", value)} placeholder="如：第 3 集" />
                    <Field label="时长（选填）" value={form.runningTime} onChange={(value) => updateField("runningTime", value)} placeholder="如：90 分钟" />
                    <Field label="节目类型 / 体裁（选填）" value={form.genre} onChange={(value) => updateField("genre", value)} placeholder="如：纪录片、新闻" />
                    <Field label="制作 / 发布机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    <Field label="制作室（选填）" value={form.studio} onChange={(value) => updateField("studio", value)} placeholder="影视制作室" />
                    <Field label="发行商 / 电视台（选填）" value={form.distributor} onChange={(value) => updateField("distributor", value)} placeholder="发行机构或电视台" />
                    <Field label="唱片公司 / 厂牌（选填）" value={form.label} onChange={(value) => updateField("label", value)} placeholder="音像出版机构" />
                    <Field label="播出网络（选填）" value={form.network} onChange={(value) => updateField("network", value)} placeholder="广播或电视网络" />
                    <Field label="制作地（选填）" value={form.city} onChange={(value) => updateField("city", value)} placeholder="制作地" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "manuscript" && <>
                    <Field label="档案馆 / 收藏机构" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="档案馆名称" />
                    <Field label="全宗 / 档案系列（选填）" value={form.collection} onChange={(value) => updateField("collection", value)} placeholder="全宗名称或系列号" />
                    <Field label="手稿类型 / 状态" value={form.manuscriptType} onChange={(value) => updateField("manuscriptType", value)} placeholder="未刊手稿、工作论文等" />
                    <Field label="馆藏号 / 档案号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="馆藏编号" />
                    <Field label="档案内位置（选填）" value={form.locInArchive} onChange={(value) => updateField("locInArchive", value)} placeholder="如：第 2 箱，第 3 件" />
                    <Field label="索书号（选填）" value={form.callNumber} onChange={(value) => updateField("callNumber", value)} placeholder="档案或馆藏索书号" />
                    <Field label="馆藏目录（选填）" value={form.libraryCatalog} onChange={(value) => updateField("libraryCatalog", value)} placeholder="目录或数据库名称" />
                    <Field label="收藏地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="收藏地" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "blog" && <>
                    <Field label="博客 / 网站名称" value={form.websiteTitle} onChange={(value) => updateField("websiteTitle", value)} placeholder="博客或所属网站名称" />
                    <Field label="平台（选填）" value={form.platform} onChange={(value) => updateField("platform", value)} placeholder="博客托管平台" />
                    <Field label="网站类型（选填）" value={form.websiteType} onChange={(value) => updateField("websiteType", value)} placeholder="个人博客、机构网站等" />
                    <Field label="文章 / 帖文类型（选填）" value={form.postType} onChange={(value) => updateField("postType", value)} placeholder="博客文章、评论等" />
                    <Field label="发布日期（月/日）" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="发布日期（日）" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="引用日期" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["social", "forum-post"].includes(form.type) && <>
                    <Field label="社交平台" value={form.platform} onChange={(value) => updateField("platform", value)} placeholder="如：微博、X、公众号" />
                    {form.type === "forum-post" && <Field label="论坛 / 列表名称" value={form.forumTitle} onChange={(value) => updateField("forumTitle", value)} placeholder="论坛、邮件列表名称" />}
                    <Field label="账号 / 用户名" value={form.accountName} onChange={(value) => updateField("accountName", value)} placeholder="@账号名称" />
                    <Field label="帖子类型（选填）" value={form.postType} onChange={(value) => updateField("postType", value)} placeholder="帖子、评论、视频动态等" />
                    <Field label="发布月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="发布日" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="引用日期" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "press" && <>
                    <Field label="发布机构" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="政府部门、机构或企业" />
                    <Field label="通稿编号（选填）" value={form.releaseNumber} onChange={(value) => updateField("releaseNumber", value)} placeholder="新闻稿编号" />
                    <Field label="发布日期（月/日）" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="发布日期（日）" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="引用日期" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "interview" && <>
                    <Field label="受访者" value={form.interviewee} onChange={(value) => updateField("interviewee", value)} placeholder="受访者姓名" />
                    <Field label="采访者" value={form.interviewer} onChange={(value) => updateField("interviewer", value)} placeholder="采访者姓名" />
                    <Field label="采访媒介 / 记录形式（选填）" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="录音、录像、文字稿等" />
                    <Field label="媒介 / 发布方" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版物、节目或机构" />
                    <Field label="访谈日期（月/日）" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="访谈日期（日）" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["lecture", "presentation"].includes(form.type) && <>
                    <Field label="讲者" value={form.author} onChange={(value) => updateField("author", value)} placeholder="讲者姓名" />
                    {form.type === "presentation" && <Field label="报告 / 演示类型" value={form.presentationType} onChange={(value) => updateField("presentationType", value)} placeholder="主题报告、海报等" />}
                    <Field label="主办机构" value={form.host} onChange={(value) => updateField("host", value)} placeholder="主办机构" />
                    <Field label="活动 / 系列名称" value={form.eventName} onChange={(value) => updateField("eventName", value)} placeholder="讲座系列或活动" />
                    <Field label="讲座月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="讲座日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="地点" value={form.venue} onChange={(value) => updateField("venue", value)} placeholder="城市、会场" />
                    <Field label="录像链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "map" && <>
                    <Field label="制图者" value={form.author} onChange={(value) => updateField("author", value)} placeholder="制图者或机构" />
                    <Field label="地图类型（选填）" value={form.mapType} onChange={(value) => updateField("mapType", value)} placeholder="地形图、行政区划图等" />
                    <Field label="出版者" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="地图出版者" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="比例尺" value={form.scale} onChange={(value) => updateField("scale", value)} placeholder="如：1:100000" />
                    <Field label="系列 / 版次（选填）" value={form.series} onChange={(value) => updateField("series", value)} placeholder="地图系列或版次" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "artwork" && <>
                    <Field label="创作者" value={form.author} onChange={(value) => updateField("author", value)} placeholder="艺术家姓名" />
                    <Field label="作品类型（选填）" value={form.imageType} onChange={(value) => updateField("imageType", value)} placeholder="油画、雕塑、科学图表等" />
                    <Field label="作品媒介 / 技法" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="油画、雕塑、摄影等" />
                    <Field label="尺寸（选填）" value={form.dimensions} onChange={(value) => updateField("dimensions", value)} placeholder="高 × 宽" />
                    <Field label="收藏机构" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="博物馆或收藏机构" />
                    <Field label="馆藏号（选填）" value={form.catalogNumber} onChange={(value) => updateField("catalogNumber", value)} placeholder="作品编号" />
                    <Field label="收藏地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="城市" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["image", "figure"].includes(form.type) && <>
                    <Field label="创作者 / 摄影者" value={form.author} onChange={(value) => updateField("author", value)} placeholder="作者或摄影者" />
                    <Field label="图像类型（选填）" value={form.imageType} onChange={(value) => updateField("imageType", value)} placeholder="照片、图表、插图等" />
                    <Field label="媒介 / 格式（选填）" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="数字图像、摄影等" />
                    <Field label="尺寸（选填）" value={form.dimensions} onChange={(value) => updateField("dimensions", value)} placeholder="高 × 宽或分辨率" />
                    <Field label="来源出版物 / 网站" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="图片所在出版物或网站" />
                    <Field label="图号（选填）" value={form.figureNumber} onChange={(value) => updateField("figureNumber", value)} placeholder="如：图 3" />
                    <Field label="发布机构" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发布机构" />
                    <Field label="引用日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["email", "letter", "instant-message"].includes(form.type) && <>
                    <Field label={form.type === "letter" ? "寄件人" : form.type === "instant-message" ? "发送者" : "发件人"} value={form.author} onChange={(value) => updateField("author", value)} placeholder="姓名或机构" />
                    <Field label="收件人" value={form.recipient} onChange={(value) => updateField("recipient", value)} placeholder="收件人姓名" />
                    <Field label={form.type === "letter" ? "信件类型" : form.type === "instant-message" ? "消息平台 / 类型" : "通信方式"} value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="电子邮件、私人信件或即时消息" />
                    {form.type === "instant-message" && <Field label="即时通信平台" value={form.platform} onChange={(value) => updateField("platform", value)} placeholder="如：短信、即时通信软件" />}
                    <Field label="发送月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="发送日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="机构 / 所属单位（选填）" value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    {form.type === "letter" && <>
                      <Field label="档案馆 / 收藏机构（选填）" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="档案馆或收藏机构" />
                      <Field label="档案号 / 索书号（选填）" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="馆藏编号" />
                      <Field label="档案内位置（选填）" value={form.locInArchive} onChange={(value) => updateField("locInArchive", value)} placeholder="如：第 2 箱，第 3 件" />
                    </>}
                    {form.type !== "email" && <Field label="记录链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />}
                  </>}
                  {form.type === "legal" && <>
                    <Field label="案件名称" value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="原告诉被告" required />
                    <Field label="审理法院" value={form.court} onChange={(value) => updateField("court", value)} placeholder="法院全称" />
                    <Field label="判例汇编 / 法律报告" value={form.legalReporter} onChange={(value) => updateField("legalReporter", value)} placeholder="判例汇编或数据库" />
                    <Field label="卷号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                    <Field label="起始页 / 引用页" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="案号 / docket" value={form.docketNumber} onChange={(value) => updateField("docketNumber", value)} placeholder="案件编号" />
                    <Field label="裁判月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="裁判日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="案件历史 / 相关资源（选填）" value={form.history} onChange={(value) => updateField("history", value)} placeholder="程序进展或相关裁判，仅作资料记录" />
                    <Field label="管辖区（选填）" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家、州或地区" />
                    <Field label="判决链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["legislation", "bill", "statute"].includes(form.type) && <>
                    <Field label={form.type === "bill" ? "法案名称" : form.type === "statute" ? "法律名称" : "法规名称"} value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="法律、法令或提案全称" required />
                    <Field label="管辖区" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家、州或地区" />
                    <Field label="发布机关" value={form.court} onChange={(value) => updateField("court", value)} placeholder="立法或发布机关" />
                    <Field label="法规编号" value={form.lawNumber} onChange={(value) => updateField("lawNumber", value)} placeholder="法令编号" />
                    <Field label="法案编号（选填）" value={form.billNumber} onChange={(value) => updateField("billNumber", value)} placeholder="提案或法案编号" />
                    <Field label="公法编号（选填）" value={form.publicLawNumber} onChange={(value) => updateField("publicLawNumber", value)} placeholder="正式公法编号" />
                    <Field label="法典名称（选填）" value={form.codeTitle} onChange={(value) => updateField("codeTitle", value)} placeholder="收录法典名称" />
                    <Field label="法典卷号（选填）" value={form.codeVolume} onChange={(value) => updateField("codeVolume", value)} placeholder="卷号" />
                    <Field label="法典编号（选填）" value={form.codeNumber} onChange={(value) => updateField("codeNumber", value)} placeholder="法典中的编号" />
                    <Field label="法典页码（选填）" value={form.codePages} onChange={(value) => updateField("codePages", value)} placeholder="页码" />
                    <Field label="立法机关（选填）" value={form.legislativeBody} onChange={(value) => updateField("legislativeBody", value)} placeholder="议会、人大等" />
                    <Field label="立法届次 / 会期（选填）" value={form.legislativeSession} onChange={(value) => updateField("legislativeSession", value)} placeholder="届次或会议会期" />
                    <Field label="条 / 款（选填）" value={form.section} onChange={(value) => updateField("section", value)} placeholder="如：第3条第2款" />
                    <Field label="公布月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="公布日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    {form.type !== "bill" && <Field label="通过日期（选填）" value={form.enactedDate} onChange={(value) => updateField("enactedDate", value)} placeholder="YYYY-MM-DD" />}
                    <Field label="施行日期（选填）" value={form.effectiveDate} onChange={(value) => updateField("effectiveDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="官方链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "treaty" && <>
                    <Field label="条约名称" value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="条约正式名称" required />
                    <Field label="缔约方" value={form.treatyParties} onChange={(value) => updateField("treatyParties", value)} placeholder="国家或国际组织" required />
                    <Field label="管辖区 / 国际组织" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家、地区或组织" />
                    <Field label="签署 / 缔结日期" value={form.treatyDate} onChange={(value) => updateField("treatyDate", value)} type="date" />
                    <Field label="生效日期（选填）" value={form.effectiveDate} onChange={(value) => updateField("effectiveDate", value)} type="date" />
                    <Field label="条约编号（选填）" value={form.lawNumber} onChange={(value) => updateField("lawNumber", value)} placeholder="条约编号或文号" />
                    <Field label="条约汇编 / 官方来源" value={form.legalReporter} onChange={(value) => updateField("legalReporter", value)} placeholder="条约集、官方公报或数据库" />
                    <Field label="发布机构（选填）" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发布机构" />
                    <Field label="官方链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {["government", "hearing", "document"].includes(form.type) && <>
                    <Field label={form.type === "hearing" ? "听证 / 委员会" : form.type === "document" ? "责任机构 / 发布者" : "政府机构"} value={form.organization} onChange={(value) => updateField("organization", value)} placeholder="机构名称" />
                    {form.type === "government" && <Field label="系列 / 文件编号" value={form.series} onChange={(value) => updateField("series", value)} placeholder="系列名称" />}
                    <Field label="文件编号" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="编号或序号" />
                    <Field label="公文 / 听证记录编号（选填）" value={form.documentNumber} onChange={(value) => updateField("documentNumber", value)} placeholder="政府文件或听证记录编号" />
                    <Field label="委员会 / 主办部门（选填）" value={form.committee} onChange={(value) => updateField("committee", value)} placeholder="委员会或负责部门" />
                    {form.type === "hearing" && <>
                      <Field label="立法机关（选填）" value={form.legislativeBody} onChange={(value) => updateField("legislativeBody", value)} placeholder="议会或人大" />
                      <Field label="会期（选填）" value={form.legislativeSession} onChange={(value) => updateField("legislativeSession", value)} placeholder="届次或会期" />
                    </>}
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="发布日期（月/日）" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="发布日期（日）" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "other" && <>
                    <Field label="文献媒介 / 载体" value={form.medium} onChange={(value) => updateField("medium", value)} placeholder="说明纸质、数字或其他媒介" />
                    <Field label="出版 / 发布单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版者或发布单位" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="系列 / 编号（选填）" value={form.series} onChange={(value) => updateField("series", value)} placeholder="系列名称或编号" />
                    <Field label="页码（选填）" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="页码" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "monograph-extracted" && <>
                    <Field label="专著 / 论文集名称" value={form.containerTitle} onChange={(value) => updateField("containerTitle", value)} placeholder="收录文献的专著或论文集" />
                    <Field label="编者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="出版社" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24—38" />
                  </>}
                  {form.type === "serial" && <>
                    <Field label="出版单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版单位" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="卷期范围" value={form.volumeRange} onChange={(value) => updateField("volumeRange", value)} placeholder="如：2023—2024 年第 1—6 期" />
                    <Field label="ISSN（选填）" value={form.issn} onChange={(value) => updateField("issn", value)} placeholder="ISSN" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "serial-extracted" && <>
                    <Field label="连续出版物名称" value={form.serialTitle} onChange={(value) => updateField("serialTitle", value)} placeholder="期刊或连续出版物名称" />
                    <Field label="卷号" value={form.volume} onChange={(value) => updateField("volume", value)} placeholder="卷号" />
                    <Field label="期号" value={form.issue} onChange={(value) => updateField("issue", value)} placeholder="期号" />
                    <Field label="页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="如：24—38" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "ancient" && <>
                    <Field label="校注 / 整理者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="校注、整理或译者" />
                    <Field label="版本 / 刻本" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="版本、刻本或影印本信息" />
                    <Field label="收藏机构" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="馆藏单位" />
                    <Field label="卷册 / 页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="卷、册或页码" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="出版者" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版者" />
                    <Field label="数字版本链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "compilation" && <>
                    <Field label="编者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="汇编编者" />
                    <Field label="卷册范围" value={form.volumeRange} onChange={(value) => updateField("volumeRange", value)} placeholder="如：第1—3卷" />
                    <Field label="出版单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版社或发布单位" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "reference-tool" && <>
                    <Field label="编者 / 责任者" value={form.editor} onChange={(value) => updateField("editor", value)} placeholder="编者或责任者" />
                    <Field label="版次" value={form.edition} onChange={(value) => updateField("edition", value)} placeholder="如：第 3 版" />
                    <Field label="卷号 / 条目 / 页码" value={form.pages} onChange={(value) => updateField("pages", value)} placeholder="卷册、词条或页码" />
                    <Field label="出版地" value={form.city} onChange={(value) => updateField("city", value)} placeholder="出版地" />
                    <Field label="出版单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="出版单位" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "search-tool" && <>
                    <Field label="数据库 / 检索平台" value={form.databaseName} onChange={(value) => updateField("databaseName", value)} placeholder="如：ScienceDirect" />
                    <Field label="平台 / 数据提供者" value={form.platform} onChange={(value) => updateField("platform", value)} placeholder="如：Elsevier" />
                    <Field label="出版 / 更新年份" value={form.year} onChange={(value) => updateField("year", value)} placeholder="年份" />
                    <Field label="检索日期" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                    <Field label="检索链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {form.type === "bulletin" && <>
                    <Field label="发布单位" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="发布单位或平台" />
                    <Field label="发布日期" value={form.publicationDate} onChange={(value) => updateField("publicationDate", value)} type="date" />
                    <Field label="公告编号（选填）" value={form.reportNumber} onChange={(value) => updateField("reportNumber", value)} placeholder="公告编号" />
                    <Field label="链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
                  </>}
                  {form.type === "regulation" && <>
                    <Field label="条例名称" value={form.caseName} onChange={(value) => updateField("caseName", value)} placeholder="条例全称" required />
                    <Field label="发布机关" value={form.court} onChange={(value) => updateField("court", value)} placeholder="发布机关" />
                    <Field label="条例编号" value={form.lawNumber} onChange={(value) => updateField("lawNumber", value)} placeholder="编号" />
                    <Field label="管辖区" value={form.jurisdiction} onChange={(value) => updateField("jurisdiction", value)} placeholder="国家或地区" />
                    <Field label="公布月份" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月" />
                    <Field label="公布日期" value={form.day} onChange={(value) => updateField("day", value)} placeholder="日" />
                    <Field label="通过日期（选填）" value={form.enactedDate} onChange={(value) => updateField("enactedDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="施行日期" value={form.effectiveDate} onChange={(value) => updateField("effectiveDate", value)} placeholder="YYYY-MM-DD" />
                    <Field label="条 / 款（选填）" value={form.section} onChange={(value) => updateField("section", value)} placeholder="如：第3条第2款" />
                    <Field label="链接（选填）" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://" />
                  </>}
                  {!["website", "dataset", "blog", "social", "press", "search-tool", "bulletin", "image", "figure", "email"].includes(form.type) && (
                    <Field label="引用日期（在线来源，选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="YYYY-MM-DD" />
                  )}
                  {!["email", "legal"].includes(form.type) && (
                    <label className="field">
                      <span>电子资源载体</span>
                      <select value={form.carrier} onChange={(event) => updateField("carrier", event.target.value)}>
                        <option value="">自动（按链接判断）</option>
                        <option value="none">无（纸质/非电子）</option>
                        <option value="OL">OL（互联网）</option>
                        <option value="CD">CD（光盘）</option>
                        <option value="MT">MT（磁带）</option>
                        <option value="DK">DK（磁盘）</option>
                      </select>
                    </label>
                  )}
                  {style === "gbt" && (
                    <Field
                      label="永久标识符（CSTR / URN，选填）"
                      value={form.persistentIdentifier}
                      onChange={(value) => updateField("persistentIdentifier", value)}
                      placeholder="如：CSTR:12345 或 URN:..."
                    />
                  )}
                </div>

                <details className="metadata-details">
                  <summary>附加元数据（部分字段不参与引用）</summary>
                  <div className="field-grid">
                    {!["manuscript", "letter", "artwork"].includes(form.type) && <Field label="档案 / 仓储（选填）" value={form.archive} onChange={(value) => updateField("archive", value)} placeholder="档案馆、机构仓储或来源数据库" />}
                    {!["manuscript", "letter"].includes(form.type) && <Field label="档案位置（选填）" value={form.locInArchive} onChange={(value) => updateField("locInArchive", value)} placeholder="箱、文件夹或馆藏位置" />}
                    {form.type !== "manuscript" && <Field label="索书号（选填）" value={form.callNumber} onChange={(value) => updateField("callNumber", value)} placeholder="馆藏索书号" />}
                    {form.type !== "manuscript" && <Field label="馆藏目录 / 数据库（选填）" value={form.libraryCatalog} onChange={(value) => updateField("libraryCatalog", value)} placeholder="导入来源或馆藏目录" />}
                    <div className="field-grid-full">
                      <TextAreaField label="摘要" value={form.abstract} onChange={(value) => updateField("abstract", value)} placeholder="记录文献摘要或内容说明" />
                    </div>
                    <Field label="版权 / 使用许可" value={form.rights} onChange={(value) => updateField("rights", value)} placeholder="如：CC BY 4.0" />
                    <div className="field-grid-full">
                      <TextAreaField label="其他创作者角色（选填）" value={form.additionalCreators} onChange={(value) => updateField("additionalCreators", value)} placeholder="如：制片人：姓名；编剧：姓名；嘉宾：姓名" />
                    </div>
                    <div className="field-grid-full">
                      <TextAreaField label="其他字段" value={form.extra} onChange={(value) => updateField("extra", value)} placeholder="记录未包含在上述字段中的 Zotero 元数据" />
                    </div>
                  </div>
                  <p className="metadata-note">这些字段会随来源保存；未被当前来源类型与引用格式使用的字段不会自动写入引文。</p>
                </details>

                <div className="preview-box">
                  <div className="preview-box-heading"><span className="preview-live"><span />实时预览</span><span>{styleName} · {sourceType?.name}</span></div>
                  <p>{preview}</p>
                </div>
                <div className="form-actions">
                  <button className="add-button" type="submit" disabled={!isReady}>
                    <Icon name={editingId ? "check" : "plus"} size={17} />
                    <span>{editingId ? "保存修改" : "添加到引用列表"}</span>
                    {!editingId && <span className="button-shortcut">↵</span>}
                  </button>
                  {editingId && (
                    <button className="cancel-edit-button" type="button" onClick={cancelEditing}>
                      取消编辑
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="panel bibliography-panel">
              <div className="panel-heading bibliography-heading">
                <div className="panel-title">
                  <span className="panel-step">02</span>
                  <div><h2>引用列表</h2><p>{references.length} 条参考文献</p></div>
                </div>
                {references.length > 0 && (
                  <div className="list-header-actions">
                    <button className="copy-all-button" type="button" onClick={() => copyText(allCitations, "all")}>
                      <Icon name={copied === "all" ? "check" : "copy"} size={15} />
                      {copied === "all" ? "已复制" : "复制全部"}
                    </button>
                    <button className="copy-all-button clear-all-button" type="button" onClick={deleteAllReferences}>
                      <Icon name="trash" size={15} />
                      清空列表
                    </button>
                  </div>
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
                    const referenceSource = TYPES.find((type) => type.id === reference.type)?.name || "其他文献";
                    return (
                      <article className="reference-item" key={reference.id}>
                        <div className="reference-item-top">
                          <span className="reference-number">{String(index + 1).padStart(2, "0")}</span>
                          <span className="reference-style" aria-label={`引用格式：${styleName}`}>{styleName}</span>
                          <span className="reference-type" aria-label={`引用来源：${referenceSource}`}>{referenceSource}</span>
                          <div className="reference-actions">
                            <button type="button" onClick={() => copyText(citation, reference.id)} aria-label="复制引用">
                              <Icon name={copied === reference.id ? "check" : "copy"} size={15} />
                            </button>
                            <button type="button" onClick={() => startEditingReference(reference)} aria-label={`编辑引用：${reference.title || reference.caseName || "未命名文献"}`} title="编辑引用">
                              <Icon name="edit" size={15} />
                            </button>
                            <button type="button" onClick={() => deleteReference(reference.id)} aria-label="删除引用" title="删除引用">
                              <Icon name="trash" size={15} />
                            </button>
                          </div>
                        </div>
                        <h3>{reference.title || reference.caseName}</h3>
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
