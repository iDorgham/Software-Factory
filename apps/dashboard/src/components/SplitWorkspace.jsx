import { useState } from 'react';

export function SplitWorkspace({ Icon, TaskStatus, t, isArabic, task, tabs, setTabs, activeTab, setActiveTab, maximized, setMaximized, open, onClose, document, onDocumentChange, splitWidth, setSplitWidth, setResizingSplit }) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const surfaces = [
    { id: 'files', label: t.filesSurface, icon: 'files' },
    { id: 'pull-request', label: t.pullRequestSurface, icon: 'github' },
    { id: 'reviews', label: t.reviewsSurface, icon: 'approvals' },
    { id: 'comments', label: t.commentsSurface, icon: 'chat' },
  ];
  const files = ['README.md', 'SPEC.md', 'PLAN.md', 'ACCEPTANCE.md', 'src/', 'docs/'];
  function openTab(id) {
    setTabs((current) => current.includes(id) ? current : [...current, id]);
    setActiveTab(id);
    setPickerOpen(false);
  }
  function closeTab(id) {
    const next = tabs.filter((tab) => tab !== id);
    setTabs(next);
    if (activeTab === id) setActiveTab(next.length ? next[Math.max(0, tabs.indexOf(id) - 1)] : null);
    if (next.length === 0) setMaximized(false);
  }
  function handleSplitResizeKey(event) {
    const step = event.shiftKey ? 32 : 12;
    if (event.key === 'ArrowLeft') setSplitWidth((width) => Math.min(640, width + step));
    else if (event.key === 'ArrowRight') setSplitWidth((width) => Math.max(180, width - step));
    else if (event.key === 'Home') setSplitWidth(180);
    else if (event.key === 'End') setSplitWidth(640);
    else return;
    event.preventDefault();
  }
  return <aside className={`split-workspace split-rail ${maximized ? 'is-maximized' : ''} ${tabs.length === 0 ? 'is-empty' : ''}`} data-open={open} aria-hidden={!open} inert={!open} aria-label={t.splitTitle}>
    <button type="button" className="split-resize-handle" role="separator" aria-orientation="vertical" aria-label={isArabic ? 'تغيير عرض اللوحة' : 'Resize workspace panel'} aria-valuemin={180} aria-valuemax={640} aria-valuenow={Math.round(splitWidth)} tabIndex={0}
      onKeyDown={handleSplitResizeKey}
      onPointerDown={(event) => { if (event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); setResizingSplit(true); event.preventDefault(); }}
      onPointerMove={(event) => { if (event.buttons !== 1 || !event.currentTarget.hasPointerCapture(event.pointerId)) return; const shell = event.currentTarget.closest('.app-shell'); if (shell) setSplitWidth(Math.max(180, Math.min(640, shell.getBoundingClientRect().right - event.clientX))); }}
      onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setResizingSplit(false); }}
      onPointerCancel={() => setResizingSplit(false)} />
    <header className={`split-toolbar ${tabs.length === 0 ? 'is-empty' : ''}`}>
      <div className="split-add-wrap"><button className="split-tool-button" aria-label={t.addTab} title={t.addTab} aria-expanded={pickerOpen} onClick={() => setPickerOpen(!pickerOpen)}><Icon name="plus" size={18} /></button>
        {pickerOpen && <div className="split-tab-picker">{surfaces.map((surface) => <button key={surface.id} onClick={() => openTab(surface.id)}><Icon name={surface.icon} size={15} />{surface.label}</button>)}</div>}
      </div>
      {tabs.length > 0 && <div className="split-tabs" role="group" aria-label={t.splitTitle}>
        {tabs.map((id) => {
          const surface = surfaces.find((item) => item.id === id);
          return <button type="button" key={id} aria-pressed={activeTab === id} className={`split-tab ${activeTab === id ? 'is-active' : ''}`} onClick={() => setActiveTab(id)}><Icon name={surface?.icon || 'files'} size={14} /><span>{surface?.label || id}</span></button>;
        })}
      </div>}
      <div className="split-toolbar-actions">
        {tabs.length > 0 && <button type="button" className="split-tool-button" aria-label={t.close} title={t.close} onClick={() => activeTab && closeTab(activeTab)}><Icon name="closePane" size={18} /></button>}
        {tabs.length > 0 && <button className="split-tool-button" aria-label={maximized ? t.restorePane : t.maximize} title={maximized ? t.restorePane : t.maximize} onClick={() => setMaximized(!maximized)}><Icon name={maximized ? 'restore' : 'expand'} size={18} /></button>}
        <button className="split-tool-button" aria-label={t.closeSplit} title={t.closeSplit} onClick={onClose}><Icon name="closePane" size={18} /></button>
      </div>
    </header>
    {tabs.length === 0 && <div className="split-rail-empty" title={t.splitRailEmptyHint} aria-label={t.splitRailEmptyHint}><Icon name="split" size={20} /></div>}
    {activeTab === 'files' && <div className="split-files-view">
      <nav className="split-file-tree" aria-label={t.filesSurface}><div className="split-view-label">{t.repoName}</div><small className="split-tree-note">{t.repositoryUnavailable}</small>{files.map((file) => <button key={file} type="button" disabled title={t.repositoryUnavailable}><Icon name={file.endsWith('/') ? 'files' : 'markdown'} size={14} /><span><bdi dir="ltr">{file}</bdi></span></button>)}</nav>
      <div className="split-file-preview"><div className="split-content-heading"><span className="eyebrow">{t.sample}</span><h2>{t.markdownTitle}</h2></div><MarkdownReader Icon={Icon} document={document} onDocumentChange={onDocumentChange} isArabic={isArabic} t={t} /></div>
    </div>}
    {activeTab === 'pull-request' && <div className="split-surface-content"><div className="split-content-heading"><span className="eyebrow">{t.sample}</span><h2>{task.id} · {isArabic ? task.titleAr : task.title}</h2></div><div className="detail-pair"><span>{t.prLink}</span><strong><bdi dir="ltr">{task.pr}</bdi></strong></div><div className="detail-pair"><span>{t.currentRevision}</span><strong>{task.sha ? <bdi dir="ltr">{task.sha}</bdi> : t.unknown}</strong></div><div className="split-status-card"><TaskStatus status={task.status} approval={task.approval} t={t} /><p>{isArabic ? task.evidenceAr : task.evidence}</p></div><p className="split-connection-note">{t.repositoryUnavailable}</p></div>}
    {activeTab === 'reviews' && <div className="split-surface-content"><div className="split-content-heading"><span className="eyebrow">{t.sample}</span><h2>{t.reviewsSurface} · {task.id}</h2></div><div className="split-review-list">{(task.criteria || []).map((criterion) => <div key={criterion.en} className={`split-review-item split-review-item--${criterion.state}`}><Icon name={criterion.state === 'pass' ? 'check' : 'clock'} size={16} /><span>{isArabic ? criterion.ar : criterion.en}</span></div>)}</div>{!task.criteria && <p>{t.noReviewEvidence}</p>}<p className="split-connection-note">{t.repositoryUnavailable}</p></div>}
    {activeTab === 'comments' && <div className="split-empty-state split-comments-empty"><span className="split-empty-icon"><Icon name="chat" size={24} /></span><strong>{t.unavailableTitle}</strong><p>{t.noComments}</p></div>}
  </aside>;
}

function renderInlineMarkdown(text) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function MarkdownContent({ text }) {
  const blocks = [];
  let paragraph = [];
  let list = [];
  let code = [];
  let inCode = false;
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(<p key={`p-${blocks.length}`}>{renderInlineMarkdown(paragraph.join(' '))}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (list.length) blocks.push(<ul key={`ul-${blocks.length}`}>{list.map((item, index) => <li key={index}>{renderInlineMarkdown(item)}</li>)}</ul>);
    list = [];
  };
  text.split(/\r?\n/).forEach((line) => {
    if (line.trim().startsWith('```')) {
      if (inCode) blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join('\n')}</code></pre>);
      flushParagraph(); flushList(); code = []; inCode = !inCode; return;
    }
    if (inCode) { code.push(line); return; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const bullet = line.match(/^\s*[-*+]\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const Heading = `h${heading[1].length}`;
      blocks.push(<Heading key={`h-${blocks.length}`}>{renderInlineMarkdown(heading[2])}</Heading>);
    } else if (bullet) {
      flushParagraph(); list.push(bullet[1]);
    } else if (!line.trim()) {
      flushParagraph(); flushList();
    } else if (/^\s*>\s?/.test(line)) {
      flushParagraph(); flushList(); blocks.push(<blockquote key={`q-${blocks.length}`}>{renderInlineMarkdown(line.replace(/^\s*>\s?/, ''))}</blockquote>);
    } else {
      flushList(); paragraph.push(line.trim());
    }
  });
  flushParagraph(); flushList();
  if (inCode && code.length) blocks.push(<pre key={`code-${blocks.length}`}><code>{code.join('\n')}</code></pre>);
  return <div className="markdown-document">{blocks}</div>;
}

function MarkdownReader({ Icon, document, onDocumentChange, isArabic, t }) {
  async function readFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    onDocumentChange({ name: file.name, text: await file.text() });
    event.target.value = '';
  }
  return <section className="markdown-reader">
    {document && <header className="markdown-reader-header"><div><span className="eyebrow">{t.markdownTitle}</span><strong>{document.name}</strong></div>
      <div className="markdown-reader-actions">
        <button type="button" className="markdown-clear" onClick={() => onDocumentChange(null)}>{t.clearMarkdown}</button>
        <label className="markdown-open"><Icon name="markdown" size={15} />{t.changeMarkdown}<input type="file" accept=".md,.markdown,text/markdown,text/plain" onChange={readFile} /></label>
      </div>
    </header>}
    {document ? <div className="markdown-scroll" dir={isArabic ? 'rtl' : 'auto'}><MarkdownContent text={document.text} /></div> : <div className="markdown-empty"><span className="markdown-empty-icon"><Icon name="markdown" size={24} /></span><strong>{t.markdownEmpty}</strong><small>{t.markdownLocalOnly}</small><label className="markdown-open markdown-open--empty"><Icon name="markdown" size={15} />{t.chooseMarkdown}<input type="file" accept=".md,.markdown,text/markdown,text/plain" onChange={readFile} /></label></div>}
  </section>;
}
