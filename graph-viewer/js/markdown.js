/**
 * Obsidian-compatible Markdown renderer with clickable [[Wikilinks]],
 * callouts (> [!info], [!tip], [!warning], [!note]), tables, task lists,
 * fenced code blocks with copy button, and inline tags.
 */

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const CALLOUT_META = {
  info: { cls: 'callout-info', icon: 'ℹ' },
  tip: { cls: 'callout-tip', icon: '✦' },
  warning: { cls: 'callout-warning', icon: '⚠' },
  note: { cls: 'callout-note', icon: '✎' },
};

export function renderMarkdown(markdown, resolveWikilink) {
  const codeBlocks = [];
  let src = markdown.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: lang || 'text', code: code.replace(/\n$/, '') });
    return `\n@@CODEBLOCK_${idx}@@\n`;
  });

  const renderInline = (text) => {
    const inlineCodes = [];
    let out = text.replace(/`([^`\n]+)`/g, (_, code) => {
      const idx = inlineCodes.length;
      inlineCodes.push(`<code>${escapeHtml(code)}</code>`);
      return `@@INLINECODE_${idx}@@`;
    });

    out = escapeHtml(out);

    // Embedded images ![[image.webp]] or ![[image.png|Alt]]
    out = out.replace(/!\[\[([^\[\]]+\.(?:webp|png|jpe?g|gif|svg)(?:\|[^\[\]]+)?)\]\]/gi, (_, inner) => {
      const parts = inner.split('|');
      const filename = parts[0].trim().split('/').pop();
      const alt = (parts[1] || filename).trim();
      return `<figure class="md-embed"><img src="./assets/media/${encodeURIComponent(filename)}" alt="${escapeHtml(alt)}" loading="lazy"></figure>`;
    });

    // Wikilinks [[Target]] or [[Target|Alias]]
    out = out.replace(/\[\[([^\[\]]+)\]\]/g, (_, inner) => {
      const parts = inner.split('|');
      const rawTarget = parts[0].split('#')[0].trim();
      const label = (parts[1] || parts[0]).trim();
      const targetId = resolveWikilink(rawTarget);
      if (targetId) {
        return `<a class="wikilink" data-note-id="${escapeHtml(targetId)}" href="#note=${encodeURIComponent(targetId)}">${label}</a>`;
      }
      return `<span class="wikilink unresolved">${label}</span>`;
    });

    // Standard markdown links [text](url)
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a class="wikilink" href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // Bold & Italic
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

    // Inline #tags
    out = out.replace(/(^|[\s(])#([a-zA-Z][a-zA-Z0-9_-]*)/g, '$1<button type="button" class="tag-pill inline-tag" data-tag="$2">#$2</button>');

    out = out.replace(/@@INLINECODE_(\d+)@@/g, (_, i) => inlineCodes[Number(i)]);
    return out;
  };

  const lines = src.split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block placeholder
    const cbMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (cbMatch) {
      const blk = codeBlocks[Number(cbMatch[1])];
      html.push(
        `<pre data-lang="${escapeHtml(blk.lang)}"><button type="button" class="code-copy-btn" data-copy-code="true">Copiar</button><code>${escapeHtml(blk.code)}</code></pre>`
      );
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      html.push('<hr>');
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const slug = slugify(text);
      html.push(`<h${level} id="${escapeHtml(slug)}">${renderInline(text)}</h${level}>`);
      i++;
      continue;
    }

    // Callout or Blockquote
    if (trimmed.startsWith('>')) {
      const bqLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const calloutMatch = bqLines[0].match(/^\[!([a-zA-Z]+)\]\s*(.*)$/);
      if (calloutMatch) {
        const type = calloutMatch[1].toLowerCase();
        const meta = CALLOUT_META[type] || CALLOUT_META.note;
        const title = calloutMatch[2] || type.toUpperCase();
        const bodyLines = bqLines.slice(1).filter(Boolean);
        const bodyHtml = bodyLines
          .map((l) => (l.startsWith('- ') ? `<p>• ${renderInline(l.slice(2))}</p>` : `<p>${renderInline(l)}</p>`))
          .join('');
        html.push(
          `<div class="callout ${meta.cls}"><div class="callout-title"><span>${meta.icon}</span><span>${renderInline(title)}</span></div><div class="callout-body">${bodyHtml}</div></div>`
        );
      } else {
        const inner = bqLines.map((l) => `<p>${renderInline(l)}</p>`).join('');
        html.push(`<blockquote>${inner}</blockquote>`);
      }
      continue;
    }

    // Markdown Tables
    if (trimmed.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]+\s*$/.test(lines[i + 1])) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const th = headers.map((h) => `<th>${renderInline(h)}</th>`).join('');
      const trs = rows
        .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`)
        .join('');
      html.push(`<div class="table-scroll"><table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></div>`);
      continue;
    }

    // Unordered or Task Lists
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*[-*]\s+/, '');
        const taskMatch = itemText.match(/^\[([ xX])\]\s+(.*)$/);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="task-item"><span class="task-box ${checked ? 'checked' : ''}">${checked ? '✓' : ''}</span><span>${renderInline(taskMatch[2])}</span></li>`
          );
        } else {
          items.push(`<li>${renderInline(itemText)}</li>`);
        }
        i++;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered Lists
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*\d+\.\s+/, '');
        items.push(`<li>${renderInline(itemText)}</li>`);
        i++;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|>|---+$|@@CODEBLOCK_|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i].trim())
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    if (pLines.length) {
      html.push(`<p>${renderInline(pLines.join(' '))}</p>`);
    } else {
      i++;
    }
  }

  return html.join('\n');
}
