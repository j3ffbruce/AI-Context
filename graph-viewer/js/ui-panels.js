/**
 * Obsidian UI Panels: File Explorer tree, Global Search with snippets,
 * Tags & Groups pane, Right Inspector (Backlinks / Outgoing / Outline),
 * and Quick Switcher modal (Ctrl+K).
 */

import { escapeHtml } from './markdown.js';

export function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function searchVaultNodes(nodes, rawQuery) {
  const q = rawQuery.trim();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  const matches = [];

  for (const n of nodes) {
    const hayTitle = normalizeText(n.title);
    const hayPath = normalizeText(n.path);
    const hayGroup = normalizeText(n.group);
    const hayBody = normalizeText(n.markdown);
    const hayTags = (n.tags || []).map(normalizeText);

    let allOk = true;
    let score = 0;

    for (const tok of tokens) {
      const nt = normalizeText(tok);
      if (nt.startsWith('tag:') || nt.startsWith('#')) {
        const tagQ = nt.replace(/^(tag:)?#?/, '');
        if (!tagQ || hayTags.some((t) => t.includes(tagQ))) {
          score += 5;
        } else {
          allOk = false;
          break;
        }
      } else if (nt.startsWith('path:')) {
        const pQ = nt.slice(5);
        if (hayPath.includes(pQ)) score += 4;
        else {
          allOk = false;
          break;
        }
      } else if (nt.startsWith('group:')) {
        const gQ = nt.slice(6);
        if (hayGroup.includes(gQ)) score += 4;
        else {
          allOk = false;
          break;
        }
      } else {
        if (hayTitle.includes(nt)) score += 8;
        else if (hayTags.some((t) => t.includes(nt))) score += 6;
        else if (hayPath.includes(nt)) score += 4;
        else if (hayBody.includes(nt)) score += 2;
        else {
          allOk = false;
          break;
        }
      }
    }

    if (allOk) {
      matches.push({ node: n, score });
    }
  }

  return matches.sort((a, b) => b.score - a.score || b.node.degree - a.node.degree);
}

export function renderFileExplorer(container, tree, groupColors, state, handlers) {
  container.innerHTML = '';

  const countFiles = (items) =>
    items.reduce((acc, item) => acc + (item.type === 'file' ? 1 : countFiles(item.children)), 0);

  const buildList = (items) => {
    const frag = document.createDocumentFragment();
    for (const item of items) {
      if (item.type === 'folder') {
        const wrapper = document.createElement('div');
        wrapper.className = 'tree-folder open';
        wrapper.dataset.folderPath = item.path;

        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'tree-folder-row';
        row.innerHTML = `
          <svg class="tree-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
          <span class="tree-label">${escapeHtml(item.name)}</span>
          <span class="tree-count">${countFiles(item.children)}</span>
        `;
        row.addEventListener('click', () => wrapper.classList.toggle('open'));

        const childrenBox = document.createElement('div');
        childrenBox.className = 'tree-children';
        childrenBox.appendChild(buildList(item.children));

        wrapper.appendChild(row);
        wrapper.appendChild(childrenBox);
        frag.appendChild(wrapper);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tree-file-row';
        btn.dataset.noteId = item.id;
        if (state.activeNoteId === item.id) btn.classList.add('active');
        if (state.highlightedIds.has(item.id)) btn.classList.add('highlighted');

        const color = groupColors[item.group] || '#38bdf8';
        btn.innerHTML = `
          <span class="group-dot" style="background:${color}"></span>
          <span class="tree-label">${escapeHtml(item.name)}</span>
        `;
        btn.addEventListener('click', () => handlers.onOpenNote(item.id));
        frag.appendChild(btn);
      }
    }
    return frag;
  };

  container.appendChild(buildList(tree));
}

export function renderSidebarSearchResults(container, metaEl, results, query, groupColors, onOpenNote) {
  container.innerHTML = '';
  if (!query.trim()) {
    metaEl.textContent = 'Digite um tema, #tag ou path:pasta para acender nós correlacionados.';
    return;
  }

  metaEl.innerHTML = `<span><strong>${results.length}</strong> nota(s) encontrada(s)</span>`;

  if (!results.length) {
    container.innerHTML = '<div class="empty-hint" style="padding:8px 4px">Nenhum tópico correspondente encontrado.</div>';
    return;
  }

  const cleanTerms = query
    .trim()
    .split(/\s+/)
    .filter((t) => !t.startsWith('tag:') && !t.startsWith('path:') && !t.startsWith('group:') && !t.startsWith('#'));

  const highlightText = (text) => {
    let safe = escapeHtml(text);
    for (const term of cleanTerms) {
      if (term.length < 2) continue;
      const re = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      safe = safe.replace(re, '<mark>$1</mark>');
    }
    return safe;
  };

  for (const { node } of results) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'search-result-card';
    const color = groupColors[node.group] || '#38bdf8';
    card.innerHTML = `
      <div class="search-result-title">
        <span class="group-dot" style="background:${color}"></span>
        <span>${highlightText(node.title)}</span>
      </div>
      <div class="search-result-path">${escapeHtml(node.path)}</div>
      <div class="search-result-snippet">${highlightText(node.excerpt || 'Sem resumo')}</div>
    `;
    card.addEventListener('click', () => onOpenNote(node.id));
    container.appendChild(card);
  }
}

export function renderTagsAndGroupsPane(container, vault, activeGroup, activeQuery, handlers) {
  container.innerHTML = '';

  const groupsTitle = document.createElement('div');
  groupsTitle.className = 'pane-section-title';
  groupsTitle.textContent = 'Grupos do Cofre';
  container.appendChild(groupsTitle);

  const groupWrap = document.createElement('div');
  groupWrap.className = 'tag-cloud';
  for (const g of vault.groups) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tag-pill ${activeGroup === g.id ? 'active' : ''}`;
    btn.innerHTML = `<span class="group-dot" style="background:${g.color}"></span><span>${escapeHtml(g.label)}</span><span class="tree-count">${g.count}</span>`;
    btn.addEventListener('click', () => handlers.onToggleGroup(g.id));
    groupWrap.appendChild(btn);
  }
  container.appendChild(groupWrap);

  const tagsTitle = document.createElement('div');
  tagsTitle.className = 'pane-section-title';
  tagsTitle.style.marginTop = '16px';
  tagsTitle.textContent = `Tags (${vault.tags.length})`;
  container.appendChild(tagsTitle);

  const tagWrap = document.createElement('div');
  tagWrap.className = 'tag-cloud';
  for (const t of vault.tags) {
    const isAct = normalizeText(activeQuery) === `#${normalizeText(t.name)}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tag-pill ${isAct ? 'active' : ''}`;
    btn.innerHTML = `<span>#${escapeHtml(t.name)}</span><span class="tree-count">${t.count}</span>`;
    btn.addEventListener('click', () => handlers.onSearchTag(t.name));
    tagWrap.appendChild(btn);
  }
  container.appendChild(tagWrap);
}

export function renderInspector(note, vault, groupColors, handlers) {
  const backlinksEl = document.getElementById('inspector-backlinks');
  const outgoingEl = document.getElementById('inspector-outgoing');
  const outlineEl = document.getElementById('inspector-outline');
  const blCountEl = document.getElementById('inspector-backlinks-count');
  const outCountEl = document.getElementById('inspector-outgoing-count');
  const ghLinkEl = document.getElementById('inspector-github-link');

  if (!note) {
    backlinksEl.innerHTML = '<div class="empty-hint">Selecione um nó no grafo para inspecionar backlinks.</div>';
    outgoingEl.innerHTML = '<div class="empty-hint">Selecione um nó no grafo para ver links de saída.</div>';
    outlineEl.innerHTML = '<div class="empty-hint">Nenhum tópico ativo.</div>';
    blCountEl.textContent = '0';
    outCountEl.textContent = '0';
    if (ghLinkEl) ghLinkEl.style.display = 'none';
    return;
  }

  const nodeMap = new Map(vault.nodes.map((n) => [n.id, n]));

  // Backlinks
  const backlinks = note.backlinks || [];
  blCountEl.textContent = String(backlinks.length);
  backlinksEl.innerHTML = '';
  if (!backlinks.length) {
    backlinksEl.innerHTML = '<div class="empty-hint">Nenhum backlink para esta nota.</div>';
  } else {
    for (const bl of backlinks) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inspector-link-item';
      const color = groupColors[bl.group] || '#38bdf8';
      btn.innerHTML = `
        <div class="inspector-link-name">
          <span class="group-dot" style="background:${color}"></span>
          <span>${escapeHtml(bl.title)}</span>
        </div>
        <div class="inspector-link-ctx">${escapeHtml(bl.context || '')}</div>
      `;
      btn.addEventListener('click', () => handlers.onOpenNote(bl.id));
      backlinksEl.appendChild(btn);
    }
  }

  // Outgoing links
  const outgoing = note.outgoing || [];
  outCountEl.textContent = String(outgoing.length);
  outgoingEl.innerHTML = '';
  if (!outgoing.length) {
    outgoingEl.innerHTML = '<div class="empty-hint">Nenhum link de saída nesta nota.</div>';
  } else {
    for (const out of outgoing) {
      const target = nodeMap.get(out.id);
      if (!target) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inspector-link-item';
      const color = groupColors[target.group] || '#38bdf8';
      btn.innerHTML = `
        <div class="inspector-link-name">
          <span class="group-dot" style="background:${color}"></span>
          <span>${escapeHtml(target.title)}</span>
        </div>
        <div class="inspector-link-ctx">${escapeHtml(target.path)}</div>
      `;
      btn.addEventListener('click', () => handlers.onOpenNote(target.id));
      outgoingEl.appendChild(btn);
    }
  }

  // Outline (TOC)
  const headings = note.headings || [];
  outlineEl.innerHTML = '';
  if (!headings.length) {
    outlineEl.innerHTML = '<div class="empty-hint">Sem cabeçalhos na nota.</div>';
  } else {
    for (const h of headings) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'outline-item';
      btn.style.paddingLeft = `${(h.level - 1) * 12 + 6}px`;
      btn.textContent = h.text;
      btn.addEventListener('click', () => handlers.onJumpHeading(h.slug));
      outlineEl.appendChild(btn);
    }
  }

  if (ghLinkEl) {
    ghLinkEl.style.display = 'inline-flex';
    ghLinkEl.href = `https://github.com/${vault.meta.repo}/blob/main/${encodeURI(note.path)}`;
  }
}
