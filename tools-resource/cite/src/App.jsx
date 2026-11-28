import { useEffect, useMemo, useState } from "react";

const STYLES = [
  { id: "apa", name: "APA", detail: "第 7 版", color: "lavender" },
  { id: "mla", name: "MLA", detail: "第 9 版", color: "peach" },
  { id: "chicago", name: "Chicago", detail: "第 17 版", color: "blue" },
  { id: "gbt", name: "GB/T 7714", detail: "2015", color: "mint" },
];

const TYPES = [
  { id: "book", name: "书籍", icon: "▤" },
  { id: "article", name: "期刊文章", icon: "▥" },
  { id: "website", name: "网页", icon: "↗" },
  { id: "thesis", name: "学位论文", icon: "⌂" },
  { id: "conference", name: "会议论文", icon: "▦" },
];

const EMPTY_REFERENCE = {
  type: "book",
  author: "",
  title: "",
  year: "",
  month: "",
  day: "",
  publisher: "",
  journal: "",
  volume: "",
  issue: "",
  pages: "",
  edition: "",
  url: "",
  accessed: "",
  doi: "",
  institution: "",
  city: "",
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

function authorsFor(style, value) {
  const authors = value
    .split(/\s*;\s*|\s+\band\b\s+/i)
    .map((author) => author.trim())
    .filter(Boolean);

  if (!authors.length) return "";
  if (style === "gbt") return authors.join(", ");
  if (style === "mla") {
    return authors.length > 1
      ? `${authors[0]}, and ${authors.slice(1).join(", ")}`
      : authors[0];
  }
  if (style === "chicago") {
    return authors.length > 1
      ? `${authors.slice(0, -1).join(", ")}, and ${authors.at(-1)}`
      : authors[0];
  }
  return authors.join(", ");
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
  } = reference;
  const name = authorsFor(style, author);
  const date = [
    year && `${year}年`,
    month && `${month}月`,
    day && `${day}日`,
  ].filter(Boolean).join("");
  const apaDate = [year, month && day ? `${month}月 ${day}日` : month && `${month}月`]
    .filter(Boolean)
    .join(", ");
  const pageText = pages ? (style === "gbt" ? `: ${pages}` : `, ${pages}`) : "";

  if (style === "apa") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. ${journal || "期刊名"}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${doi ? ` https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}` : url ? ` ${url}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}(${apaDate || "n.d."}). ${title || "标题"}. ${publisher ? `${publisher}. ` : ""}${url}`;
    }
    if (type === "thesis") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"} [${edition || "学位论文"}${institution ? `, ${institution}` : ""}].${url ? ` ${url}` : ""}`;
    }
    if (type === "conference") {
      return `${authorText}(${year || "n.d."}). ${title || "标题"}. In ${journal || "会议名称"}${pages ? ` (pp. ${pages})` : ""}.${publisher ? ` ${publisher}.` : ""}${doi ? ` https://doi.org/${doi}` : url ? ` ${url}` : ""}`;
    }
    return `${authorText}(${year || "n.d."}). ${title || "标题"}${edition ? ` (${edition} ed.)` : ""}. ${publisher || "出版商"}.${url ? ` ${url}` : ""}`;
  }

  if (style === "mla") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"}${volume ? `, vol. ${volume}` : ""}${issue ? `, no. ${issue}` : ""}${year ? `, ${year}` : ""}${pages ? `, pp. ${pages}` : ""}.${doi ? ` ${doi}` : url ? ` ${url}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${publisher || "网站名称"}${date ? `, ${date}` : ""}.${url ? ` ${url}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}${title || "标题"}. ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}. ${edition || "学位论文"}.${url ? ` ${url}` : ""}`;
    }
    return `${authorText}${title || "标题"}. ${publisher || "出版商"}${year ? `, ${year}` : ""}${edition ? `, ${edition} ed.` : ""}.`;
  }

  if (style === "chicago") {
    const authorText = name ? `${name}. ` : "";
    if (type === "article" || type === "conference") {
      return `${authorText}"${title || "标题"}." ${journal || "期刊或会议名称"} ${volume || ""}${issue ? `, no. ${issue}` : ""}${year ? ` (${year})` : ""}${pages ? `: ${pages}` : ""}.${doi ? ` ${doi}` : url ? ` ${url}` : ""}`;
    }
    if (type === "website") {
      return `${authorText}"${title || "标题"}." ${publisher || "网站名称"}${date ? `, ${date}` : ""}.${url ? ` ${url}` : ""}${accessed ? ` Accessed ${accessed}.` : ""}`;
    }
    if (type === "thesis") {
      return `${authorText}"${title || "标题"}." ${edition || "学位论文"}, ${institution || publisher || "授予单位"}${year ? `, ${year}` : ""}.${url ? ` ${url}` : ""}`;
    }
    return `${authorText}${title || "标题"}.${edition ? ` ${edition} ed.` : ""} ${city ? `${city}: ` : ""}${publisher || "出版商"}${year ? `, ${year}` : ""}.`;
  }

  const gbtAuthor = name ? `${name}. ` : "";
  const gbtYear = year || "出版年不详";
  if (type === "article") {
    return `${gbtAuthor}${title || "标题"}[J]. ${journal || "期刊名"}, ${gbtYear}${volume ? `, ${volume}` : ""}${issue ? `(${issue})` : ""}${pageText}.${doi ? ` DOI: ${doi}` : ""}`;
  }
  if (type === "website") {
    return `${gbtAuthor}${title || "标题"}[EB/OL]. ${publisher ? `${publisher}, ` : ""}${gbtYear}${accessed ? ` [${accessed}]` : ""}.${url ? ` ${url}` : ""}`;
  }
  if (type === "thesis") {
    return `${gbtAuthor}${title || "标题"}[D]. ${city ? `${city}: ` : ""}${institution || publisher || "授予单位"}, ${gbtYear}.${url ? ` ${url}` : ""}`;
  }
  if (type === "conference") {
    return `${gbtAuthor}${title || "标题"}[C]//${journal || "会议名称"}. ${city ? `${city}: ` : ""}${publisher || "出版者"}, ${gbtYear}${pageText}.`;
  }
  return `${gbtAuthor}${title || "标题"}[M]. ${city ? `${city}: ` : ""}${publisher || "出版商"}, ${gbtYear}${edition ? `. ${edition}版` : ""}.`;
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

  const preview = useMemo(() => formattedCitation(form, style), [form, style]);
  const filteredReferences = references.filter((reference) =>
    `${reference.title} ${reference.author}`.toLowerCase().includes(query.toLowerCase()),
  );
  const sourceType = TYPES.find((type) => type.id === form.type);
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
                  <span className={`style-icon ${item.color}`}>{item.id === "apa" ? "A" : item.id === "mla" ? "M" : item.id === "chicago" ? "C" : "中"}</span>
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
                  {form.type === "website" && <>
                    <Field label="网站名称" value={form.publisher} onChange={(value) => updateField("publisher", value)} placeholder="网站或组织名称" />
                    <Field label="发布日期" value={form.month} onChange={(value) => updateField("month", value)} placeholder="月份 / 日期" />
                    <div className="field-grid-full">
                      <Field label="网页链接" value={form.url} onChange={(value) => updateField("url", value)} placeholder="https://example.com/article" />
                    </div>
                    <Field label="访问日期（选填）" value={form.accessed} onChange={(value) => updateField("accessed", value)} placeholder="如：2025年3月8日" />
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
