/**
 * AI Context — Obsidian Interactive Web App Controller
 * Connects the vault JSON manifest, Force-Directed Graph Engine,
 * Local Graph Inspector, Markdown Reader, Search Lighting, and Focus Mode.
 */

import { ObsidianGraphEngine } from './graph-engine.js';
import { LocalGraphWidget } from './local-graph.js';
import { renderMarkdown, escapeHtml } from './markdown.js';
import {
  renderFileExplorer,
  renderSidebarSearchResults,
  renderTagsAndGroupsPane,
  renderInspector,
  searchVaultNodes,
  normalizeText,
} from './ui-panels.js';

const state = {
  vault: null,
  nodeMap: new Map(),
  groupColors: {},
  viewMode: 'graph', // 'graph' | 'split' | 'note'
  activeNoteId: null,
  focusedNodeId: null,
  activeGroup: null,
  searchQuery: '',
  highlightedIds: new Set(),
  switcherIndex: 0,
  switcherItems: [],
};

let graphEngine = null;
let localGraph = null;

function resolveWikilink(target) {
  const key = target.toLowerCase();
  for (const n of state.vault.nodes) {
    if (
      n.id.toLowerCase() === key ||
      n.title.toLowerCase() === key ||
      (n.fileStem && n.fileStem.toLowerCase() === key)
    ) {
      return n.id;
    }
  }
  return null;
}

const isMobileViewport = () => window.matchMedia('(max-width: 860px)').matches;
const isTabletViewport = () => window.matchMedia('(max-width: 1120px)').matches;

function syncBackdrop() {
  const backdrop = document.getElementById('drawer-backdrop');
  const sidebarOpen = !document.getElementById('sidebar').classList.contains('collapsed');
  const inspectorOpen = !document.getElementById('inspector').classList.contains('collapsed');
  const show = (isMobileViewport() && (sidebarOpen || inspectorOpen)) || (isTabletViewport() && inspectorOpen);
  backdrop.classList.toggle('visible', show);
}

function closeMobileDrawers() {
  if (isMobileViewport()) {
    document.getElementById('sidebar').classList.add('collapsed');
    document.getElementById('inspector').classList.add('collapsed');
  } else if (isTabletViewport()) {
    document.getElementById('inspector').classList.add('collapsed');
  }
  syncBackdrop();
  syncMobileNavActive();
}

function syncMobileNavActive() {
  const sidebarOpen = !document.getElementById('sidebar').classList.contains('collapsed');
  const inspectorOpen = !document.getElementById('inspector').classList.contains('collapsed');
  let active = state.viewMode === 'note' ? 'note' : 'graph';
  if (isMobileViewport()) {
    if (sidebarOpen) active = 'explorer';
    else if (inspectorOpen) active = 'inspector';
  }
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mobileNav === active);
  });
}

function setViewMode(mode) {
  const effectiveMode = isMobileViewport() && mode === 'split' ? 'note' : mode;
  state.viewMode = effectiveMode;
  const container = document.getElementById('panes-container');
  container.setAttribute('data-mode', effectiveMode);

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === effectiveMode);
  });

  if (effectiveMode !== 'note' && graphEngine) {
    requestAnimationFrame(() => {
      graphEngine.resize();
      if (state.focusedNodeId) {
        graphEngine.zoomToCorrelated(state.focusedNodeId);
      } else {
        graphEngine.fitToScreen(false);
      }
    });
  }
  syncMobileNavActive();
}

function setSidebarTab(tabName) {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.remove('collapsed');
  if (isMobileViewport()) {
    document.getElementById('inspector').classList.add('collapsed');
  }

  document.querySelectorAll('.sidebar-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.sidebar-pane').forEach((pane) => {
    pane.classList.toggle('active', pane.id === `pane-${tabName}`);
  });
  syncBackdrop();
  syncMobileNavActive();
}

function updateBreadcrumb() {
  const bc = document.getElementById('breadcrumb-bar');
  const note = state.nodeMap.get(state.focusedNodeId || state.activeNoteId);
  if (!note) {
    bc.innerHTML = `<span class="breadcrumb-current">AI Context</span><span class="breadcrumb-sep">/</span><span>Grafo Interativo</span>`;
    return;
  }
  const color = state.groupColors[note.group] || '#38bdf8';
  if (isMobileViewport()) {
    bc.innerHTML = `<span class="breadcrumb-current"><span class="group-dot" style="background:${color}"></span>${escapeHtml(note.title)}</span>`;
    return;
  }
  const parts = note.path.split('/');
  const trail = parts
    .slice(0, -1)
    .map((p) => `<span>${escapeHtml(p)}</span><span class="breadcrumb-sep">/</span>`)
    .join('');
  bc.innerHTML = `${trail}<span class="breadcrumb-current"><span class="group-dot" style="background:${color}"></span>${escapeHtml(note.title)}</span>`;
}

function renderMobileNoteConnections(note) {
  const container = document.getElementById('note-mobile-connections');
  if (!container) return;
  const outgoing = (note.outgoing || []).map((o) => state.nodeMap.get(o.id)).filter(Boolean);
  const backlinks = (note.backlinks || []).map((b) => state.nodeMap.get(b.id)).filter(Boolean);

  if (!outgoing.length && !backlinks.length) {
    container.innerHTML = '';
    return;
  }

  const makeChips = (items) =>
    items
      .map((n) => {
        const c = state.groupColors[n.group] || '#38bdf8';
        return `<button type="button" class="mobile-conn-chip" data-mobile-note="${escapeHtml(n.id)}"><span class="group-dot" style="background:${c}"></span><span>${escapeHtml(n.title)}</span></button>`;
      })
      .join('');

  container.innerHTML = `
    ${outgoing.length ? `<div><div class="mobile-conn-section-title">Links de Saída (${outgoing.length})</div><div class="mobile-conn-chips">${makeChips(outgoing)}</div></div>` : ''}
    ${backlinks.length ? `<div><div class="mobile-conn-section-title">Backlinks (${backlinks.length})</div><div class="mobile-conn-chips">${makeChips(backlinks)}</div></div>` : ''}
  `;

  container.querySelectorAll('[data-mobile-note]').forEach((btn) => {
    btn.addEventListener('click', () => openNote(btn.dataset.mobileNote, true));
  });
}

function renderActiveNote(noteId) {
  const note = state.nodeMap.get(noteId);
  if (!note) return;
  state.activeNoteId = noteId;

  const pathEl = document.getElementById('note-meta-path');
  const propsEl = document.getElementById('note-properties');
  const bodyEl = document.getElementById('note-markdown-body');
  const wordCountEl = document.getElementById('status-words');

  const color = state.groupColors[note.group] || '#38bdf8';
  pathEl.innerHTML = `<span class="group-dot" style="background:${color}"></span><span>${escapeHtml(note.path)}</span>`;

  // Properties bar (group + tags + link metrics)
  const tagsHtml = (note.tags || [])
    .map((t) => `<button type="button" class="tag-pill" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</button>`)
    .join('');
  propsEl.innerHTML = `
    <span class="prop-label">Grupo:</span>
    <span class="tag-pill" style="cursor:default"><span class="group-dot" style="background:${color}"></span>${escapeHtml(note.group)}</span>
    <span class="prop-label" style="margin-left:8px">Vínculos:</span>
    <span class="tag-pill" style="cursor:default">${note.outgoing.length} saída · ${note.backlinks.length} backlinks</span>
    ${tagsHtml ? `<span class="prop-label" style="margin-left:8px">Tags:</span>${tagsHtml}` : ''}
  `;

  bodyEl.innerHTML = renderMarkdown(note.markdown, resolveWikilink);
  renderMobileNoteConnections(note);

  // Wire wikilinks inside note
  bodyEl.querySelectorAll('a.wikilink[data-note-id]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.dataset.noteId;
      openNote(targetId, true);
    });
  });

  // Wire tag pills inside note + properties
  document.querySelectorAll('#note-pane [data-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applySearch(`#${btn.dataset.tag}`);
      setViewMode(isMobileViewport() ? 'graph' : 'split');
    });
  });

  // Wire copy buttons on code blocks
  bodyEl.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.nextElementSibling?.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copiado!';
        setTimeout(() => (btn.textContent = 'Copiar'), 1400);
      } catch {
        btn.textContent = 'Erro';
      }
    });
  });

  document.getElementById('note-scroll').scrollTop = 0;
  wordCountEl.textContent = `${note.wordCount} palavras`;

  // Sync Inspector & Local Graph
  renderInspector(note, state.vault, state.groupColors, {
    onOpenNote: (id) => openNote(id, true),
    onJumpHeading: (slug) => {
      if (state.viewMode === 'graph') setViewMode(isMobileViewport() ? 'note' : 'split');
      closeMobileDrawers();
      const el = document.getElementById(slug);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  });
  localGraph.update(note.id);
  refreshExplorerHighlight();
  updateBreadcrumb();

  // Persist in URL hash without cluttering history
  history.replaceState(null, '', `#note=${encodeURIComponent(note.id)}`);
}

function updateFocusBanner() {
  const banner = document.getElementById('focus-banner');
  const graphPane = document.querySelector('.graph-pane');
  const note = state.focusedNodeId ? state.nodeMap.get(state.focusedNodeId) : null;
  if (!note) {
    banner.classList.remove('visible');
    graphPane.classList.remove('has-focus');
    document.getElementById('status-focus').textContent = 'Visão global';
    return;
  }

  const color = state.groupColors[note.group] || '#38bdf8';
  const correlated = graphEngine.getCorrelatedSet(note.id, graphEngine.settings.focusDepth);
  const corrCount = Math.max(0, correlated.size - 1);

  document.getElementById('focus-dot').style.background = color;
  document.getElementById('focus-title').textContent = note.title;
  document.getElementById('focus-stats').textContent = `${corrCount} correlacionado(s) · ${note.outgoing.length} saída · ${note.backlinks.length} entrada`;
  document.getElementById('focus-depth-btn').textContent = `Profundidade: ${graphEngine.settings.focusDepth}`;
  const isolateBtn = document.getElementById('focus-isolate-btn');
  isolateBtn.classList.toggle('active', graphEngine.settings.isolateOnlyCorrelatedOnFocus);
  isolateBtn.textContent = isMobileViewport() ? 'Isolar' : 'Somente correlacionados';

  banner.classList.add('visible');
  graphPane.classList.add('has-focus');
  document.getElementById('status-focus').textContent = `Foco: ${note.title} (${corrCount} correlações)`;
}

function focusNode(nodeId, openSplit = false) {
  if (!nodeId || !state.nodeMap.has(nodeId)) {
    clearFocus();
    return;
  }
  state.focusedNodeId = nodeId;
  graphEngine.setFocus(nodeId, true);
  renderActiveNote(nodeId);
  updateFocusBanner();
  if (openSplit && state.viewMode === 'graph') {
    setViewMode(isMobileViewport() ? 'note' : 'split');
  }
}

function openNote(noteId, focusGraph = true) {
  if (!state.nodeMap.has(noteId)) return;
  closeMobileDrawers();
  if (isMobileViewport()) {
    setViewMode('note');
  } else if (state.viewMode === 'graph') {
    setViewMode('split');
  }
  if (focusGraph) {
    state.focusedNodeId = noteId;
    graphEngine.setFocus(noteId, true);
    updateFocusBanner();
  }
  renderActiveNote(noteId);
}

function clearFocus() {
  state.focusedNodeId = null;
  graphEngine.setFocus(null, false);
  updateFocusBanner();
  updateBreadcrumb();
}

function applySearch(query, syncInputs = true) {
  state.searchQuery = query;
  const graphInput = document.getElementById('graph-search-input');
  const sideInput = document.getElementById('sidebar-search-input');
  const clearBtn = document.getElementById('graph-search-clear');
  const statusEl = document.getElementById('graph-search-status');
  const statusTextEl = document.getElementById('graph-search-status-text');

  if (syncInputs) {
    if (graphInput.value !== query) graphInput.value = query;
    if (sideInput.value !== query) sideInput.value = query;
  }
  clearBtn.classList.toggle('visible', query.trim().length > 0);

  const results = searchVaultNodes(state.vault.nodes, query);
  // Prioritize direct topic matches (title/tag/path score >= 5) so searching a domain
  // lights up that topic and its correlated constellation rather than incidental mentions
  const primaryMatches = results.filter((r) => r.score >= 5);
  const graphDirectMatches = primaryMatches.length ? primaryMatches : results;
  const directIds = graphDirectMatches.map((r) => r.node.id);
  const isActive = query.trim().length > 0;

  // Searching clears node lock so the user immediately sees the searched constellation lit up
  if (isActive && state.focusedNodeId) {
    state.focusedNodeId = null;
    graphEngine.setFocus(null, false);
    updateFocusBanner();
  }

  graphEngine.setSearchHighlight(directIds, isActive);
  state.highlightedIds = new Set([...graphEngine.searchDirectIds, ...graphEngine.searchCorrelatedIds]);

  if (isActive) {
    statusEl.classList.add('visible');
    const corrCount = graphEngine.searchCorrelatedIds.size;
    statusTextEl.textContent = `${directIds.length} tópico(s) · ${corrCount} correlacionado(s) acesos`;
  } else {
    statusEl.classList.remove('visible');
  }

  renderSidebarSearchResults(
    document.getElementById('sidebar-search-results'),
    document.getElementById('sidebar-search-meta'),
    results,
    query,
    state.groupColors,
    (id) => openNote(id, true)
  );
  refreshExplorerHighlight();
  renderTagsPane();
}

function toggleGroupFilter(groupId) {
  state.activeGroup = state.activeGroup === groupId ? null : groupId;
  graphEngine.setActiveGroup(state.activeGroup);
  renderLegend();
  renderTagsPane();
}

function renderLegend() {
  const legendEl = document.getElementById('graph-legend');
  legendEl.innerHTML = '';
  for (const g of state.vault.groups) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'legend-chip';
    if (state.activeGroup === g.id) chip.classList.add('active');
    else if (state.activeGroup && state.activeGroup !== g.id) chip.classList.add('dimmed');

    chip.innerHTML = `<span class="group-dot" style="background:${g.color}"></span><span>${escapeHtml(g.label)}</span><span class="tree-count">${g.count}</span>`;
    chip.addEventListener('click', () => toggleGroupFilter(g.id));
    legendEl.appendChild(chip);
  }
}

function renderTagsPane() {
  renderTagsAndGroupsPane(
    document.getElementById('pane-tags'),
    state.vault,
    state.activeGroup,
    state.searchQuery,
    {
      onToggleGroup: (g) => toggleGroupFilter(g),
      onSearchTag: (tag) => {
        const next = normalizeText(state.searchQuery) === `#${normalizeText(tag)}` ? '' : `#${tag}`;
        applySearch(next);
        if (state.viewMode === 'note') setViewMode('graph');
      },
    }
  );
}

function refreshExplorerHighlight() {
  renderFileExplorer(
    document.getElementById('file-tree'),
    state.vault.tree,
    state.groupColors,
    state,
    { onOpenNote: (id) => openNote(id, true) }
  );
}

/* Quick Switcher (Ctrl+K) */
function openSwitcher() {
  const backdrop = document.getElementById('switcher-backdrop');
  const input = document.getElementById('switcher-input');
  backdrop.classList.add('open');
  input.value = '';
  state.switcherIndex = 0;
  updateSwitcherList('');
  input.focus();
}

function closeSwitcher() {
  document.getElementById('switcher-backdrop').classList.remove('open');
}

function updateSwitcherList(q) {
  const listEl = document.getElementById('switcher-list');
  const results = q.trim()
    ? searchVaultNodes(state.vault.nodes, q).map((r) => r.node)
    : [...state.vault.nodes].sort((a, b) => b.degree - a.degree);

  state.switcherItems = results;
  state.switcherIndex = Math.min(state.switcherIndex, Math.max(0, results.length - 1));
  listEl.innerHTML = '';

  results.forEach((n, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `switcher-item ${idx === state.switcherIndex ? 'selected' : ''}`;
    const color = state.groupColors[n.group] || '#38bdf8';
    btn.innerHTML = `
      <div class="switcher-item-left">
        <span class="group-dot" style="background:${color}"></span>
        <div>
          <div class="switcher-item-title">${escapeHtml(n.title)}</div>
          <div class="switcher-item-path">${escapeHtml(n.path)}</div>
        </div>
      </div>
      <span class="tree-count">${n.degree} links</span>
    `;
    btn.addEventListener('click', () => {
      closeSwitcher();
      openNote(n.id, true);
    });
    listEl.appendChild(btn);
  });
}

function bindSettingsControls() {
  const bindSlider = (id, key, valId, fmt = (v) => v) => {
    const input = document.getElementById(id);
    const out = document.getElementById(valId);
    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      out.textContent = fmt(val);
      graphEngine.updateSettings({ [key]: val });
    });
  };

  const bindToggle = (id, key, cb) => {
    const input = document.getElementById(id);
    input.addEventListener('change', () => {
      graphEngine.updateSettings({ [key]: input.checked });
      if (cb) cb(input.checked);
    });
  };

  bindSlider('set-center', 'centerStrength', 'val-center', (v) => v.toFixed(2));
  bindSlider('set-repel', 'repelStrength', 'val-repel', (v) => v.toFixed(1));
  bindSlider('set-link', 'linkStrength', 'val-link', (v) => v.toFixed(2));
  bindSlider('set-dist', 'linkDistance', 'val-dist', (v) => `${Math.round(v)}px`);
  bindSlider('set-nodesize', 'nodeSize', 'val-nodesize', (v) => `${v.toFixed(2)}x`);
  bindSlider('set-linethick', 'lineThickness', 'val-linethick', (v) => `${v.toFixed(2)}x`);
  bindSlider('set-textfade', 'textFadeThreshold', 'val-textfade', (v) => v.toFixed(2));

  bindToggle('set-arrows', 'showArrows');
  bindToggle('set-tags', 'showTags');
  bindToggle('set-flow', 'animateFlow');
  bindToggle('set-physics', 'physicsRunning');
  bindToggle('set-search-corr', 'includeCorrelatedInSearch', () => {
    if (state.searchQuery) applySearch(state.searchQuery, false);
  });
  bindToggle('set-isolate-focus', 'isolateOnlyCorrelatedOnFocus', () => updateFocusBanner());
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ai-context-theme', next);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#11141a' : '#e8ecf2');
  if (state.activeNoteId) localGraph.update(state.activeNoteId);
}

function resetGlobalView() {
  closeMobileDrawers();
  clearFocus();
  applySearch('');
  state.activeGroup = null;
  graphEngine.setActiveGroup(null);
  renderLegend();
  setViewMode('graph');
  graphEngine.fitToScreen(true);
}

function bindGlobalEvents() {
  // Ribbon & Sidebar controls
  document.getElementById('btn-toggle-sidebar').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('collapsed');
    syncBackdrop();
    setTimeout(() => graphEngine.resize(), 230);
  });

  document.getElementById('btn-toggle-inspector').addEventListener('click', () => {
    document.getElementById('inspector').classList.toggle('collapsed');
    syncBackdrop();
    setTimeout(() => {
      graphEngine.resize();
      if (state.activeNoteId) localGraph.update(state.activeNoteId);
    }, 230);
  });

  document.getElementById('btn-close-sidebar-mobile').addEventListener('click', closeMobileDrawers);
  document.getElementById('btn-close-inspector-mobile').addEventListener('click', closeMobileDrawers);
  document.getElementById('drawer-backdrop').addEventListener('click', closeMobileDrawers);

  document.getElementById('btn-ribbon-switcher').addEventListener('click', openSwitcher);
  document.getElementById('btn-topbar-switcher').addEventListener('click', openSwitcher);
  document.getElementById('btn-ribbon-graph').addEventListener('click', () => setViewMode('graph'));
  document.getElementById('btn-ribbon-split').addEventListener('click', () => {
    if (!state.activeNoteId) renderActiveNote((state.vault?.meta?.rootNode || 'agents'));
    setViewMode('split');
  });
  document.getElementById('btn-ribbon-search').addEventListener('click', () => {
    setSidebarTab('search');
    document.getElementById('sidebar-search-input').focus();
  });
  document.getElementById('btn-ribbon-tags').addEventListener('click', () => setSidebarTab('tags'));
  document.getElementById('btn-ribbon-theme').addEventListener('click', toggleTheme);
  document.getElementById('btn-topbar-theme').addEventListener('click', toggleTheme);

  document.getElementById('ribbon-logo').addEventListener('click', resetGlobalView);
  document.getElementById('btn-mobile-brand').addEventListener('click', resetGlobalView);

  // Mobile Bottom Navigation Bar
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mobileNav;
      if (target === 'graph') {
        closeMobileDrawers();
        setViewMode('graph');
      } else if (target === 'explorer') {
        const sidebar = document.getElementById('sidebar');
        const willOpen = sidebar.classList.contains('collapsed');
        document.getElementById('inspector').classList.add('collapsed');
        sidebar.classList.toggle('collapsed', !willOpen);
        syncBackdrop();
        syncMobileNavActive();
      } else if (target === 'note') {
        closeMobileDrawers();
        if (!state.activeNoteId) renderActiveNote(state.focusedNodeId || (state.vault?.meta?.rootNode || 'agents'));
        setViewMode('note');
      } else if (target === 'inspector') {
        const inspector = document.getElementById('inspector');
        const willOpen = inspector.classList.contains('collapsed');
        document.getElementById('sidebar').classList.add('collapsed');
        inspector.classList.toggle('collapsed', !willOpen);
        syncBackdrop();
        syncMobileNavActive();
        if (willOpen && state.activeNoteId) {
          setTimeout(() => localGraph.update(state.activeNoteId), 120);
        }
      }
    });
  });

  // Sidebar tabs
  document.querySelectorAll('.sidebar-tab').forEach((btn) => {
    btn.addEventListener('click', () => setSidebarTab(btn.dataset.tab));
  });

  // Expand / collapse all folders
  document.getElementById('btn-collapse-folders').addEventListener('click', () => {
    const folders = document.querySelectorAll('#file-tree .tree-folder');
    const anyOpen = Array.from(folders).some((f) => f.classList.contains('open'));
    folders.forEach((f) => f.classList.toggle('open', !anyOpen));
  });

  // View mode switch
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode !== 'graph' && !state.activeNoteId) {
        renderActiveNote(state.focusedNodeId || (state.vault?.meta?.rootNode || 'agents'));
      }
      setViewMode(btn.dataset.mode);
    });
  });

  // Graph search & Sidebar search sync
  document.getElementById('graph-search-input').addEventListener('input', (e) => applySearch(e.target.value));
  document.getElementById('sidebar-search-input').addEventListener('input', (e) => applySearch(e.target.value));
  document.getElementById('graph-search-clear').addEventListener('click', () => applySearch(''));
  document.getElementById('btn-search-zoom').addEventListener('click', () => graphEngine.zoomToSearchResults());

  const corrTogglePill = document.getElementById('btn-search-corr-toggle');
  corrTogglePill.addEventListener('click', () => {
    const next = !graphEngine.settings.includeCorrelatedInSearch;
    graphEngine.updateSettings({ includeCorrelatedInSearch: next });
    document.getElementById('set-search-corr').checked = next;
    corrTogglePill.classList.toggle('active', next);
    applySearch(state.searchQuery, false);
  });

  // Graph Settings Drawer & Timelapse & Zoom controls
  const settingsBtn = document.getElementById('btn-graph-settings');
  const settingsPanel = document.getElementById('graph-settings-panel');
  settingsBtn.addEventListener('click', () => {
    const open = settingsPanel.classList.toggle('open');
    settingsBtn.classList.toggle('active', open);
  });

  document.getElementById('btn-graph-timelapse').addEventListener('click', () => {
    clearFocus();
    graphEngine.playTimelapse();
  });

  document.getElementById('btn-zoom-in').addEventListener('click', () => graphEngine.zoomBy(1.22));
  document.getElementById('btn-zoom-out').addEventListener('click', () => graphEngine.zoomBy(0.82));
  document.getElementById('btn-zoom-fit').addEventListener('click', () => graphEngine.fitToScreen(true));

  // Focus Banner actions
  document.getElementById('focus-open-btn').addEventListener('click', () => {
    if (state.focusedNodeId) openNote(state.focusedNodeId, false);
  });
  document.getElementById('focus-depth-btn').addEventListener('click', () => {
    const next = graphEngine.settings.focusDepth === 1 ? 2 : 1;
    graphEngine.updateSettings({ focusDepth: next });
    if (state.focusedNodeId) graphEngine.zoomToCorrelated(state.focusedNodeId);
    updateFocusBanner();
  });
  document.getElementById('focus-isolate-btn').addEventListener('click', () => {
    const next = !graphEngine.settings.isolateOnlyCorrelatedOnFocus;
    graphEngine.updateSettings({ isolateOnlyCorrelatedOnFocus: next });
    document.getElementById('set-isolate-focus').checked = next;
    updateFocusBanner();
  });
  document.getElementById('focus-clear-btn').addEventListener('click', () => {
    clearFocus();
    graphEngine.fitToScreen(true);
  });

  // Note header button to jump back to focused graph
  document.getElementById('btn-focus-in-graph').addEventListener('click', () => {
    if (!state.activeNoteId) return;
    setViewMode(isMobileViewport() ? 'graph' : state.viewMode === 'note' ? 'split' : state.viewMode);
    focusNode(state.activeNoteId, false);
  });

  // Quick Switcher interactions
  const swInput = document.getElementById('switcher-input');
  swInput.addEventListener('input', () => {
    state.switcherIndex = 0;
    updateSwitcherList(swInput.value);
  });
  swInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.switcherIndex = Math.min(state.switcherItems.length - 1, state.switcherIndex + 1);
      updateSwitcherList(swInput.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.switcherIndex = Math.max(0, state.switcherIndex - 1);
      updateSwitcherList(swInput.value);
    } else if (e.key === 'Enter' && state.switcherItems[state.switcherIndex]) {
      e.preventDefault();
      const target = state.switcherItems[state.switcherIndex];
      closeSwitcher();
      openNote(target.id, true);
    }
  });

  document.getElementById('switcher-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'switcher-backdrop') closeSwitcher();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSwitcher();
    } else if (e.key === 'Escape') {
      if (document.getElementById('switcher-backdrop').classList.contains('open')) {
        closeSwitcher();
      } else if (document.getElementById('drawer-backdrop').classList.contains('visible')) {
        closeMobileDrawers();
      } else if (state.focusedNodeId) {
        clearFocus();
      } else if (state.searchQuery) {
        applySearch('');
      }
    } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      document.getElementById('graph-search-input').focus();
    }
  });

  window.addEventListener('resize', () => {
    if (isMobileViewport() && state.viewMode === 'split') {
      setViewMode('note');
    }
    syncBackdrop();
    updateBreadcrumb();
    updateFocusBanner();
    if (graphEngine) graphEngine.resize();
    if (state.activeNoteId) localGraph.update(state.activeNoteId);
  });
}

async function bootstrap() {
  const savedTheme = localStorage.getItem('ai-context-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', savedTheme === 'dark' ? '#11141a' : '#e8ecf2');

  // Auto-collapse overlay panels on mobile/tablet so the initial Graph view is clean & spacious
  if (isMobileViewport()) {
    document.getElementById('sidebar').classList.add('collapsed');
    document.getElementById('inspector').classList.add('collapsed');
  } else if (isTabletViewport()) {
    document.getElementById('inspector').classList.add('collapsed');
  }

  const res = await fetch('./data/vault.json');
  if (!res.ok) throw new Error(`Failed to load vault.json (${res.status})`);
  const vault = await res.json();

  state.vault = vault;
  state.nodeMap = new Map(vault.nodes.map((n) => [n.id, n]));
  for (const g of vault.groups) {
    state.groupColors[g.id] = g.color;
  }

  // Status bar stats
  document.getElementById('status-stats').textContent = `${vault.meta.noteCount} notas · ${vault.meta.edgeCount} vínculos · ${vault.meta.tagCount} tags`;
  document.getElementById('vault-count-badge').textContent = `${vault.meta.noteCount}`;

  // Tooltip element
  const tooltip = document.getElementById('graph-tooltip');

  // Initialize main Graph Engine
  const canvas = document.getElementById('graph-canvas');
  graphEngine = new ObsidianGraphEngine(canvas, {
    onNodeClick: (node) => {
      if (node.isTag) {
        applySearch(node.title);
        return;
      }
      if (state.focusedNodeId === node.id) {
        clearFocus();
      } else {
        focusNode(node.id, false);
      }
    },
    onNodeDoubleClick: (node) => {
      if (node.isTag) {
        applySearch(node.title);
        return;
      }
      openNote(node.id, true);
    },
    onBackgroundClick: () => {
      if (state.focusedNodeId) clearFocus();
    },
    onNodeHover: (node, pos) => {
      if (!node || isMobileViewport()) {
        tooltip.classList.remove('visible');
        return;
      }
      const color = state.groupColors[node.group] || '#fbbf24';
      tooltip.innerHTML = `
        <div class="tooltip-title"><span class="group-dot" style="background:${color}"></span>${escapeHtml(node.title)}</div>
        <div class="tooltip-path">${escapeHtml(node.path)}</div>
        ${node.excerpt ? `<div class="tooltip-excerpt">${escapeHtml(node.excerpt)}</div>` : ''}
        <div class="tooltip-meta">
          <span>↗ ${node.outgoingCount} saída</span>
          <span>↙ ${node.backlinkCount} entrada</span>
          <span>Clique: focar</span>
        </div>
      `;
      const paneRect = canvas.parentElement.getBoundingClientRect();
      const left = Math.min(paneRect.width - 280, pos.x + 16);
      const top = Math.min(paneRect.height - 130, pos.y + 16);
      tooltip.style.left = `${Math.max(12, left)}px`;
      tooltip.style.top = `${Math.max(12, top)}px`;
      tooltip.classList.add('visible');
    },
  });

  // Initialize Local Graph mini-canvas
  localGraph = new LocalGraphWidget(document.getElementById('local-graph-canvas'), (id) => {
    openNote(id, true);
  });
  localGraph.setVault(vault);

  graphEngine.setData(vault);
  renderLegend();
  renderTagsPane();
  refreshExplorerHighlight();
  bindSettingsControls();
  bindGlobalEvents();
  syncMobileNavActive();

  // Check URL hash deep-link (#note=...)
  const hashMatch = window.location.hash.match(/^#note=(.+)$/);
  if (hashMatch) {
    const decoded = decodeURIComponent(hashMatch[1]);
    if (state.nodeMap.has(decoded)) {
      openNote(decoded, true);
      return;
    }
  }

  // Default initial state: Full Graph View with root node pre-loaded in Inspector
  renderActiveNote(vault.meta.rootNode || 'agents');
  updateBreadcrumb();
}

bootstrap().catch((err) => {
  console.error(err);
  document.getElementById('status-focus').textContent = `Erro ao carregar cofre: ${err.message}`;
});
