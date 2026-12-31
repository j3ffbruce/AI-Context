/**
 * High-DPI 60fps Obsidian-style Force-Directed Graph Engine (Pure HTML5 Canvas).
 * Supports:
 * - Authentic force simulation (center gravity, repel charge, spring links, collision padding)
 * - Smooth drag with elastic neighbor reaction, wheel zoom at cursor, and inertial pan
 * - Topic search lighting (direct matches + correlated neighbors illuminated, unrelated dimmed)
 * - Click focus isolation (highlights ONLY the main topic + its 1-hop or 2-hop correlations)
 * - Directional arrows, animated flow particles on active edges, tag nodes, and Graph Timelapse
 */

export class ObsidianGraphEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onNodeClick = options.onNodeClick || (() => {});
    this.onNodeDoubleClick = options.onNodeDoubleClick || (() => {});
    this.onNodeHover = options.onNodeHover || (() => {});
    this.onBackgroundClick = options.onBackgroundClick || (() => {});

    this.width = 800;
    this.height = 600;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Camera state + smooth target interpolation
    this.cam = { x: 0, y: 0, scale: 1 };
    this.targetCam = { x: 0, y: 0, scale: 1 };
    this.cameraAnimating = false;

    // Graph data
    this.baseNodes = [];
    this.baseEdges = [];
    this.nodes = [];
    this.edges = [];
    this.nodeMap = new Map();
    this.adjacency = new Map();
    this.groupColors = {};

    // Interactive state
    this.hoveredId = null;
    this.focusedId = null;
    this.activeGroup = null;
    this.searchDirectIds = new Set();
    this.searchCorrelatedIds = new Set();
    this.searchActive = false;

    // Settings (Obsidian Graph Settings parity)
    this.settings = {
      centerStrength: 0.36,
      repelStrength: 15.0,
      linkStrength: 0.78,
      linkDistance: 162,
      nodeSize: 1.1,
      lineThickness: 1.25,
      textFadeThreshold: 0.55,
      showArrows: true,
      showTags: false,
      showOrphans: true,
      animateFlow: true,
      includeCorrelatedInSearch: true,
      isolateOnlyCorrelatedOnFocus: false,
      focusDepth: 1,
      physicsRunning: true,
    };

    // Pointer & multi-touch interaction state
    this.draggingNode = null;
    this.isPanning = false;
    this.activePointers = new Map();
    this.pinchStartDist = 0;
    this.pinchStartScale = 1;
    this.pinchMidWorld = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.didDrag = false;
    this.lastClickTime = 0;
    this.lastClickNodeId = null;

    // Animation & timelapse
    this.energy = 1.0;
    this.time = 0;
    this.timelapse = { active: false, progress: 1, order: [] };
    this.rafId = null;

    this._bindEvents();
    this.resize();
  }

  setData(vaultData) {
    this.rootId = vaultData.meta?.rootNode || 'agents';
    if (vaultData.graphConfig) {
      Object.assign(this.settings, vaultData.graphConfig);
    }
    this.groupColors = {};
    for (const g of vaultData.groups) {
      this.groupColors[g.id] = g.color;
    }
    this.groupColors.Tag = '#fbbf24';

    this.baseNodes = vaultData.nodes;
    this.baseEdges = vaultData.edges;
    this._rebuildGraph();
    this._runWarmup(110);
    this.fitToScreen(false);
    this.start();
  }

  _rebuildGraph() {
    const prevPos = new Map(this.nodes.map((n) => [n.id, { x: n.x, y: n.y, vx: n.vx, vy: n.vy }]));
    const nodes = [];
    const edges = [];

    // Compute radial tree initial positions so branches never cross each other
    const childMap = new Map();
    for (const e of this.baseEdges) {
      if (!childMap.has(e.source)) childMap.set(e.source, []);
      childMap.get(e.source).push(e.target);
    }

    const subtreeWeight = new Map();
    const calcWeight = (id, visiting = new Set()) => {
      if (subtreeWeight.has(id)) return subtreeWeight.get(id);
      if (visiting.has(id)) return 1;
      visiting.add(id);
      const kids = childMap.get(id) || [];
      let w = kids.length ? 0 : 1;
      for (const k of kids) w += calcWeight(k, visiting);
      w = Math.max(1, w);
      subtreeWeight.set(id, w);
      return w;
    };
    calcWeight(this.rootId);

    const radialPos = new Map();
    const placeTree = (id, depth, startAngle, endAngle, sibIdx = 0, sibCount = 1, visited = new Set()) => {
      if (visited.has(id)) return;
      visited.add(id);
      const midAngle = (startAngle + endAngle) / 2;
      const kids = childMap.get(id) || [];
      const stagger = depth >= 2 && kids.length === 0 && sibCount >= 4 ? (sibIdx % 2 === 0 ? -36 : 42) : 0;
      const radius = depth === 0 ? 0 : depth * 155 + stagger;
      radialPos.set(id, {
        x: Math.cos(midAngle) * radius,
        y: Math.sin(midAngle) * radius,
      });
      if (!kids.length) return;
      const totalW = kids.reduce((acc, k) => acc + Math.max(1.3, calcWeight(k)), 0);
      let cursor = startAngle;
      kids.forEach((k, i) => {
        const share = (Math.max(1.3, calcWeight(k)) / totalW) * (endAngle - startAngle);
        placeTree(k, depth + 1, cursor, cursor + share, i, kids.length, visited);
        cursor += share;
      });
    };
    placeTree(this.rootId, 0, -Math.PI, Math.PI);

    let fallbackIdx = 0;
    for (const raw of this.baseNodes) {
      if (!this.settings.showOrphans && raw.degree === 0) continue;
      const prev = prevPos.get(raw.id);
      const isRoot = raw.id === this.rootId || raw.group === 'agents';
      let x = 0;
      let y = 0;
      if (prev) {
        x = prev.x;
        y = prev.y;
      } else if (radialPos.has(raw.id)) {
        const pos = radialPos.get(raw.id);
        x = pos.x;
        y = pos.y;
      } else {
        fallbackIdx += 1;
        const a = fallbackIdx * 0.9;
        x = Math.cos(a) * 240;
        y = Math.sin(a) * 240;
      }

      nodes.push({
        id: raw.id,
        title: raw.title,
        path: raw.path,
        group: raw.group,
        tags: raw.tags || [],
        excerpt: raw.excerpt || '',
        degree: raw.degree || 0,
        outgoingCount: raw.outgoing ? raw.outgoing.length : 0,
        backlinkCount: raw.backlinks ? raw.backlinks.length : 0,
        isTag: false,
        radius: this._computeBaseRadius(raw.degree, isRoot),
        x,
        y,
        vx: prev ? prev.vx : 0,
        vy: prev ? prev.vy : 0,
        alpha: 1,
        targetAlpha: 1,
      });
    }

    const validIds = new Set(nodes.map((n) => n.id));
    for (const e of this.baseEdges) {
      if (validIds.has(e.source) && validIds.has(e.target)) {
        edges.push({ source: e.source, target: e.target, isTagEdge: false });
      }
    }

    // Optional Obsidian "Show Tags" mode
    if (this.settings.showTags) {
      const tagMap = new Map();
      for (const n of nodes) {
        for (const tag of n.tags) {
          const tid = `#${tag}`;
          if (!tagMap.has(tid)) {
            const prev = prevPos.get(tid);
            tagMap.set(tid, {
              id: tid,
              title: tid,
              path: `tag:${tag}`,
              group: 'Tag',
              tags: [tag],
              excerpt: `Tag #${tag} — clique para evidenciar notas relacionadas`,
              degree: 0,
              outgoingCount: 0,
              backlinkCount: 0,
              isTag: true,
              radius: 5.5,
              x: prev ? prev.x : n.x + (Math.random() - 0.5) * 90,
              y: prev ? prev.y : n.y + (Math.random() - 0.5) * 90,
              vx: 0,
              vy: 0,
              alpha: 1,
              targetAlpha: 1,
            });
          }
          tagMap.get(tid).degree += 1;
          tagMap.get(tid).backlinkCount += 1;
          edges.push({ source: n.id, target: tid, isTagEdge: true });
        }
      }
      for (const tNode of tagMap.values()) {
        nodes.push(tNode);
      }
    }

    this.nodes = nodes;
    this.edges = edges;
    this.nodeMap = new Map(nodes.map((n) => [n.id, n]));
    this.adjacency = new Map(nodes.map((n) => [n.id, new Set()]));
    for (const e of edges) {
      this.adjacency.get(e.source)?.add(e.target);
      this.adjacency.get(e.target)?.add(e.source);
    }

    this.energy = Math.max(this.energy, 0.7);
  }

  _computeBaseRadius(degree, isRouter) {
    if (isRouter) return 13.5;
    return Math.min(12.5, 6.2 + Math.sqrt(Math.max(1, degree)) * 1.9);
  }

  updateSettings(partial) {
    const needsRebuild =
      ('showTags' in partial && partial.showTags !== this.settings.showTags) ||
      ('showOrphans' in partial && partial.showOrphans !== this.settings.showOrphans);
    Object.assign(this.settings, partial);
    if (needsRebuild) {
      this._rebuildGraph();
      this._runWarmup(50);
    } else {
      this.energy = Math.max(this.energy, 0.55);
    }
  }

  setFocus(noteId, centerCamera = true) {
    this.focusedId = noteId && this.nodeMap.has(noteId) ? noteId : null;
    if (this.focusedId && centerCamera) {
      this.zoomToCorrelated(this.focusedId);
    }
  }

  setActiveGroup(groupId) {
    this.activeGroup = groupId || null;
  }

  setSearchHighlight(directIds, active) {
    this.searchActive = Boolean(active);
    this.searchDirectIds = new Set(directIds);
    this.searchCorrelatedIds = new Set();
    if (this.searchActive && this.settings.includeCorrelatedInSearch) {
      for (const id of this.searchDirectIds) {
        const neighbors = this.adjacency.get(id);
        if (!neighbors) continue;
        for (const nb of neighbors) {
          if (!this.searchDirectIds.has(nb)) {
            this.searchCorrelatedIds.add(nb);
          }
        }
      }
    }
  }

  getCorrelatedSet(centerId, depth = 1) {
    const result = new Set();
    if (!centerId || !this.nodeMap.has(centerId)) return result;
    result.add(centerId);
    let frontier = [centerId];
    for (let d = 0; d < depth; d++) {
      const next = [];
      for (const cur of frontier) {
        for (const nb of this.adjacency.get(cur) || []) {
          if (!result.has(nb)) {
            result.add(nb);
            next.push(nb);
          }
        }
      }
      frontier = next;
    }
    return result;
  }

  playTimelapse() {
    // BFS order starting from Agents router
    const visited = new Set();
    const order = [];
    const queue = [];
    if (this.nodeMap.has(this.rootId)) {
      queue.push(this.rootId);
      visited.add(this.rootId);
    }
    while (queue.length) {
      const id = queue.shift();
      order.push(id);
      for (const nb of this.adjacency.get(id) || []) {
        if (!visited.has(nb)) {
          visited.add(nb);
          queue.push(nb);
        }
      }
    }
    for (const n of this.nodes) {
      if (!visited.has(n.id)) order.push(n.id);
    }
    this.timelapse = { active: true, progress: 0, order };
    this.energy = Math.max(this.energy, 0.8);
    this.fitToScreen(true);
  }

  zoomToNode(nodeId) {
    const node = this.nodeMap.get(nodeId);
    if (!node) return;
    this.targetCam = { x: -node.x, y: -node.y, scale: Math.max(this.cam.scale, 1.25) };
    this.cameraAnimating = true;
  }

  zoomToCorrelated(nodeId) {
    const set = this.getCorrelatedSet(nodeId, this.settings.focusDepth);
    this.zoomToNodeIds(Array.from(set), 1.35);
  }

  zoomToSearchResults() {
    const ids = [...this.searchDirectIds, ...this.searchCorrelatedIds];
    if (ids.length) {
      this.zoomToNodeIds(ids, 1.45);
    }
  }

  zoomToNodeIds(ids, maxScale = 1.6) {
    const subset = ids.map((id) => this.nodeMap.get(id)).filter(Boolean);
    if (!subset.length) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of subset) {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    const pad = 115;
    const spanX = Math.max(180, maxX - minX + pad * 2);
    const spanY = Math.max(180, maxY - minY + pad * 2);
    const scale = Math.min(maxScale, Math.max(0.45, Math.min(this.width / spanX, this.height / spanY)));
    this.targetCam = {
      x: -(minX + maxX) / 2,
      y: -(minY + maxY) / 2,
      scale,
    };
    this.cameraAnimating = true;
  }

  fitToScreen(animate = true) {
    if (!this.nodes.length) return;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of this.nodes) {
      minX = Math.min(minX, n.x);
      maxX = Math.max(maxX, n.x);
      minY = Math.min(minY, n.y);
      maxY = Math.max(maxY, n.y);
    }
    const pad = 110;
    const spanX = Math.max(260, maxX - minX + pad * 2);
    const spanY = Math.max(260, maxY - minY + pad * 2);
    const scale = Math.min(1.25, Math.max(0.42, Math.min(this.width / spanX, this.height / spanY)));
    const next = { x: -(minX + maxX) / 2, y: -(minY + maxY) / 2, scale };
    if (animate) {
      this.targetCam = next;
      this.cameraAnimating = true;
    } else {
      this.cam = { ...next };
      this.targetCam = { ...next };
      this.cameraAnimating = false;
    }
  }

  zoomBy(factor) {
    this.targetCam = {
      x: this.cam.x,
      y: this.cam.y,
      scale: Math.min(3.0, Math.max(0.32, this.cam.scale * factor)),
    };
    this.cameraAnimating = true;
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    this.width = Math.max(200, rect.width);
    this.height = Math.max(200, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  start() {
    if (this.rafId) return;
    const loop = () => {
      this.time += 0.016;
      if (this.settings.physicsRunning) {
        this._stepPhysics();
      }
      this._stepCamera();
      this._stepTimelapse();
      this._render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  _runWarmup(steps) {
    const prevEnergy = this.energy;
    this.energy = 1.0;
    for (let i = 0; i < steps; i++) {
      this._stepPhysics(true);
    }
    this.energy = Math.max(prevEnergy, 0.35);
  }

  _stepPhysics(isWarmup = false) {
    const nodes = this.nodes;
    const edges = this.edges;
    const count = nodes.length;
    if (!count) return;

    const repel = this.settings.repelStrength * 340;
    const centerK = this.settings.centerStrength * 0.012;
    const linkK = this.settings.linkStrength * 0.028;
    const targetDist = this.settings.linkDistance;
    const damping = 0.84;

    // Pairwise repulsion + collision padding
    for (let i = 0; i < count; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < count; j++) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 1) {
          dx = (Math.random() - 0.5) * 2;
          dy = (Math.random() - 0.5) * 2;
          distSq = dx * dx + dy * dy;
        }
        const dist = Math.sqrt(distSq);
        const minGap = (a.radius + b.radius) * this.settings.nodeSize + 34;
        let force = repel / distSq;
        if (dist < minGap) {
          force += (minGap - dist) * 0.14;
        }
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    // Spring links
    for (const e of edges) {
      const s = this.nodeMap.get(e.source);
      const t = this.nodeMap.get(e.target);
      if (!s || !t) continue;
      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const ideal = e.isTagEdge ? targetDist * 0.68 : targetDist;
      const delta = dist - ideal;
      const k = e.isTagEdge ? linkK * 0.65 : linkK;
      const fx = (dx / dist) * delta * k;
      const fy = (dy / dist) * delta * k;
      s.vx += fx;
      s.vy += fy;
      t.vx -= fx;
      t.vy -= fy;
    }

    // Center pull + gentle living organic motion
    for (let i = 0; i < count; i++) {
      const n = nodes[i];
      if (n === this.draggingNode) {
        n.vx = 0;
        n.vy = 0;
        continue;
      }
      const pull = n.group === 'agents' ? centerK * 1.9 : centerK;
      n.vx -= n.x * pull;
      n.vy -= n.y * pull;

      if (!isWarmup && this.energy < 0.08) {
        // Subtle Obsidian breathing drift
        n.vx += Math.sin(this.time * 0.7 + i * 1.37) * 0.008;
        n.vy += Math.cos(this.time * 0.6 + i * 1.13) * 0.008;
      }

      n.vx *= damping;
      n.vy *= damping;

      // Clamp velocity
      const speed = Math.hypot(n.vx, n.vy);
      if (speed > 18) {
        n.vx = (n.vx / speed) * 18;
        n.vy = (n.vy / speed) * 18;
      }
      n.x += n.vx;
      n.y += n.vy;
    }

    this.energy = Math.max(0.02, this.energy * 0.985);
  }

  _stepCamera() {
    if (!this.cameraAnimating) return;
    const ease = 0.14;
    this.cam.x += (this.targetCam.x - this.cam.x) * ease;
    this.cam.y += (this.targetCam.y - this.cam.y) * ease;
    this.cam.scale += (this.targetCam.scale - this.cam.scale) * ease;
    if (
      Math.abs(this.cam.x - this.targetCam.x) < 0.4 &&
      Math.abs(this.cam.y - this.targetCam.y) < 0.4 &&
      Math.abs(this.cam.scale - this.targetCam.scale) < 0.002
    ) {
      this.cam = { ...this.targetCam };
      this.cameraAnimating = false;
    }
  }

  _stepTimelapse() {
    if (!this.timelapse.active) return;
    this.timelapse.progress += 0.014;
    if (this.timelapse.progress >= 1) {
      this.timelapse.progress = 1;
      this.timelapse.active = false;
    }
  }

  _worldToScreen(wx, wy) {
    return {
      x: (wx + this.cam.x) * this.cam.scale + this.width / 2,
      y: (wy + this.cam.y) * this.cam.scale + this.height / 2,
    };
  }

  _screenToWorld(sx, sy) {
    return {
      x: (sx - this.width / 2) / this.cam.scale - this.cam.x,
      y: (sy - this.height / 2) / this.cam.scale - this.cam.y,
    };
  }

  _hitTest(sx, sy, isTouch = false) {
    const w = this._screenToWorld(sx, sy);
    const extraPad = isTouch ? 15 : 6;
    let closest = null;
    let bestDist = Infinity;
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const n = this.nodes[i];
      if (n.alpha < 0.03) continue;
      const r = n.radius * this.settings.nodeSize + extraPad / this.cam.scale;
      const d = Math.hypot(w.x - n.x, w.y - n.y);
      if (d <= r && d < bestDist) {
        bestDist = d;
        closest = n;
      }
    }
    return closest;
  }

  _computeHighlightState() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const focusSet = this.focusedId ? this.getCorrelatedSet(this.focusedId, this.settings.focusDepth) : null;
    const hoverSet = !this.focusedId && this.hoveredId ? this.getCorrelatedSet(this.hoveredId, 1) : null;

    let visibleTimelapse = null;
    if (this.timelapse.active) {
      const revealCount = Math.max(1, Math.ceil(this.timelapse.progress * this.timelapse.order.length));
      visibleTimelapse = new Set(this.timelapse.order.slice(0, revealCount));
    }

    const groupRelated = new Set();
    if (this.activeGroup) {
      for (const n of this.nodes) {
        if (n.group === this.activeGroup) groupRelated.add(n.id);
      }
    }

    return { isLight, focusSet, hoverSet, visibleTimelapse, groupRelated };
  }

  _render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const style = getComputedStyle(document.documentElement);
    const edgeBaseColor = style.getPropertyValue('--graph-edge').trim() || 'rgba(148,163,184,0.28)';
    const edgeOutColor = style.getPropertyValue('--graph-edge-outgoing').trim() || 'rgba(56,189,248,0.92)';
    const edgeInColor = style.getPropertyValue('--graph-edge-incoming').trim() || 'rgba(245,158,11,0.9)';
    const labelColor = style.getPropertyValue('--graph-label').trim() || '#d8e1ec';
    const nodeStroke = style.getPropertyValue('--graph-node-stroke').trim() || '#11141a';

    const { focusSet, hoverSet, visibleTimelapse, groupRelated } = this._computeHighlightState();
    const hasSearch = this.searchActive && (this.searchDirectIds.size > 0 || this.searchCorrelatedIds.size > 0);
    const hasFocus = Boolean(focusSet);
    const hasHover = Boolean(hoverSet);
    const hasGroup = Boolean(this.activeGroup);

    // Compute per-node target opacity smoothly
    for (const n of this.nodes) {
      let target = 1.0;
      if (visibleTimelapse && !visibleTimelapse.has(n.id)) {
        target = 0.0;
      } else if (hasFocus) {
        if (focusSet.has(n.id)) {
          target = 1.0;
        } else {
          target = this.settings.isolateOnlyCorrelatedOnFocus ? 0.0 : 0.07;
        }
      } else if (hasSearch) {
        if (this.searchDirectIds.has(n.id)) target = 1.0;
        else if (this.searchCorrelatedIds.has(n.id)) target = 0.88;
        else target = 0.09;
      } else if (hasGroup) {
        if (groupRelated.has(n.id)) target = 1.0;
        else target = 0.14;
      } else if (hasHover) {
        target = hoverSet.has(n.id) ? 1.0 : 0.18;
      }
      n.alpha += (target - n.alpha) * 0.2;
    }

    ctx.translate(this.width / 2, this.height / 2);
    ctx.scale(this.cam.scale, this.cam.scale);
    ctx.translate(this.cam.x, this.cam.y);

    // 1. Draw Edges
    for (const e of this.edges) {
      const s = this.nodeMap.get(e.source);
      const t = this.nodeMap.get(e.target);
      if (!s || !t) continue;
      if (s.alpha < 0.02 || t.alpha < 0.02) continue;

      let activeEdge = false;
      let stroke = edgeBaseColor;
      let width = this.settings.lineThickness;
      let edgeAlpha = Math.min(s.alpha, t.alpha);

      if (hasFocus) {
        const directFromFocus = e.source === this.focusedId && focusSet.has(e.target);
        const directToFocus = e.target === this.focusedId && focusSet.has(e.source);
        const insideFocus = focusSet.has(e.source) && focusSet.has(e.target);
        if (directFromFocus) {
          activeEdge = true;
          stroke = edgeOutColor;
          width *= 1.8;
          edgeAlpha = 0.95;
        } else if (directToFocus) {
          activeEdge = true;
          stroke = edgeInColor;
          width *= 1.8;
          edgeAlpha = 0.95;
        } else if (insideFocus) {
          stroke = edgeBaseColor;
          edgeAlpha = 0.38;
        } else {
          edgeAlpha = this.settings.isolateOnlyCorrelatedOnFocus ? 0 : 0.04;
        }
      } else if (hasSearch) {
        const sMatch = this.searchDirectIds.has(e.source);
        const tMatch = this.searchDirectIds.has(e.target);
        const sCorr = this.searchCorrelatedIds.has(e.source);
        const tCorr = this.searchCorrelatedIds.has(e.target);
        if ((sMatch && (tMatch || tCorr)) || (tMatch && (sMatch || sCorr))) {
          activeEdge = true;
          stroke = edgeOutColor;
          width *= 1.65;
          edgeAlpha = 0.88;
        } else {
          edgeAlpha = 0.05;
        }
      } else if (hasHover) {
        if (e.source === this.hoveredId || e.target === this.hoveredId) {
          activeEdge = true;
          stroke = e.source === this.hoveredId ? edgeOutColor : edgeInColor;
          width *= 1.55;
          edgeAlpha = 0.88;
        } else {
          edgeAlpha = 0.1;
        }
      }

      if (edgeAlpha < 0.02) continue;

      ctx.save();
      ctx.globalAlpha = edgeAlpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width / Math.sqrt(this.cam.scale);
      if (e.isTagEdge) ctx.setLineDash([4, 4]);

      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();

      // Directional arrow
      if (this.settings.showArrows && (activeEdge || this.cam.scale > 0.72) && !e.isTagEdge) {
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const targetR = t.radius * this.settings.nodeSize + 3.5;
        const ax = t.x - ux * targetR;
        const ay = t.y - uy * targetR;
        const arrowSize = (activeEdge ? 6.5 : 4.8) / Math.sqrt(this.cam.scale);
        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - ux * arrowSize - uy * arrowSize * 0.55, ay - uy * arrowSize + ux * arrowSize * 0.55);
        ctx.lineTo(ax - ux * arrowSize + uy * arrowSize * 0.55, ay - uy * arrowSize - ux * arrowSize * 0.55);
        ctx.closePath();
        ctx.fill();
      }

      // Animated directional energy particle on active edges
      if (activeEdge && this.settings.animateFlow && !e.isTagEdge) {
        const speed = 0.42;
        const offset = ((this.time * speed + (s.x + t.y) * 0.003) % 1 + 1) % 1;
        const px = s.x + (t.x - s.x) * offset;
        const py = s.y + (t.y - s.y) * offset;
        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.arc(px, py, 2.7 / Math.sqrt(this.cam.scale), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 2. Draw Nodes
    for (const n of this.nodes) {
      if (n.alpha < 0.02) continue;
      const color = this.groupColors[n.group] || '#38bdf8';
      const r = n.radius * this.settings.nodeSize;
      const isFocusedMain = n.id === this.focusedId;
      const isHovered = n.id === this.hoveredId;
      const isSearchDirect = hasSearch && this.searchDirectIds.has(n.id);
      const isSearchCorr = hasSearch && this.searchCorrelatedIds.has(n.id);

      ctx.save();
      ctx.globalAlpha = n.alpha;

      // Halo ring for focused main topic or search direct match
      if (isFocusedMain || isSearchDirect) {
        const pulse = 1 + Math.sin(this.time * 4.2) * 0.14;
        ctx.beginPath();
        ctx.arc(n.x, n.y, (r + 7.5) * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isFocusedMain ? 'rgba(56, 189, 248, 0.22)' : 'rgba(245, 158, 11, 0.24)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 4.2, 0, Math.PI * 2);
        ctx.strokeStyle = isFocusedMain ? '#38bdf8' : '#f59e0b';
        ctx.lineWidth = 2.1 / Math.sqrt(this.cam.scale);
        ctx.stroke();
      } else if (isSearchCorr || isHovered) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = n.alpha * 0.65;
        ctx.lineWidth = 1.6 / Math.sqrt(this.cam.scale);
        ctx.stroke();
        ctx.globalAlpha = n.alpha;
      }

      // Node shape: diamond for tags, crisp circle for notes
      ctx.fillStyle = color;
      ctx.strokeStyle = nodeStroke;
      ctx.lineWidth = 1.8 / Math.sqrt(this.cam.scale);

      if (n.isTag) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y - r * 1.1);
        ctx.lineTo(n.x + r * 1.1, n.y);
        ctx.lineTo(n.x, n.y + r * 1.1);
        ctx.lineTo(n.x - r * 1.1, n.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(n.x, n.y, isFocusedMain ? r * 1.15 : r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    // 3. Draw Labels
    const showAllLabels = this.cam.scale >= this.settings.textFadeThreshold;
    for (const n of this.nodes) {
      if (n.alpha < 0.05) continue;
      const isKey =
        n.id === this.focusedId ||
        n.id === this.hoveredId ||
        (hasFocus && focusSet.has(n.id)) ||
        (hasSearch && (this.searchDirectIds.has(n.id) || this.searchCorrelatedIds.has(n.id))) ||
        (hasHover && hoverSet.has(n.id));

      if (!showAllLabels && !isKey && n.group !== 'agents') continue;

      const r = n.radius * this.settings.nodeSize;
      const fontSize = (n.id === this.focusedId || n.group === 'agents' ? 12.5 : 11.2) / Math.pow(this.cam.scale, 0.38);
      ctx.save();
      ctx.globalAlpha = isKey ? Math.min(1, n.alpha * 1.05) : n.alpha * 0.85;
      ctx.font = `${isKey || n.group === 'agents' ? '600' : '500'} ${fontSize}px Inter, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      const ly = n.y + r + 5.5;
      const label = n.title;

      // Subtle pill backdrop for focused/matched labels for razor-sharp readability
      if (n.id === this.focusedId || (hasSearch && this.searchDirectIds.has(n.id))) {
        const m = ctx.measureText(label);
        const padX = 6;
        const padY = 2.5;
        ctx.fillStyle = nodeStroke;
        ctx.globalAlpha = 0.82;
        this._roundRect(ctx, n.x - m.width / 2 - padX, ly - padY, m.width + padX * 2, fontSize + padY * 2, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = labelColor;
      ctx.fillText(label, n.x, ly);
      ctx.restore();
    }

    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _bindEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const startPinch = () => {
      const pts = Array.from(this.activePointers.values());
      if (pts.length < 2) return;
      const [p1, p2] = pts;
      this.pinchStartDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      this.pinchStartScale = this.cam.scale;
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      this.pinchMidWorld = this._screenToWorld(midX, midY);
      this.draggingNode = null;
      this.isPanning = false;
      this.didDrag = true;
      this.cameraAnimating = false;
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      const pos = getPos(e);
      const isTouch = e.pointerType === 'touch';
      this.activePointers.set(e.pointerId, pos);

      if (this.activePointers.size === 2) {
        startPinch();
        return;
      }

      if (this.activePointers.size > 2) return;

      this.pointerDownPos = pos;
      this.lastPointer = pos;
      this.didDrag = false;
      this.cameraAnimating = false;

      const hit = this._hitTest(pos.x, pos.y, isTouch);
      if (hit) {
        this.draggingNode = hit;
        this.canvas.classList.add('dragging');
      } else {
        this.isPanning = true;
        this.canvas.classList.add('dragging');
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      const isTouch = e.pointerType === 'touch';

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, pos);
      }

      // Two-finger pinch zoom & simultaneous pan
      if (this.activePointers.size >= 2 && this.pinchMidWorld) {
        const pts = Array.from(this.activePointers.values());
        const [p1, p2] = pts;
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        const nextScale = Math.min(3.2, Math.max(0.32, this.pinchStartScale * (dist / this.pinchStartDist)));
        this.cam.scale = nextScale;
        this.cam.x = (midX - this.width / 2) / nextScale - this.pinchMidWorld.x;
        this.cam.y = (midY - this.height / 2) / nextScale - this.pinchMidWorld.y;
        this.targetCam = { ...this.cam };
        return;
      }

      const dx = pos.x - this.lastPointer.x;
      const dy = pos.y - this.lastPointer.y;
      this.lastPointer = pos;

      const dragThreshold = isTouch ? 8 : 4;
      if (Math.hypot(pos.x - this.pointerDownPos.x, pos.y - this.pointerDownPos.y) > dragThreshold) {
        this.didDrag = true;
      }

      if (this.draggingNode) {
        const w = this._screenToWorld(pos.x, pos.y);
        this.draggingNode.x = w.x;
        this.draggingNode.y = w.y;
        this.draggingNode.vx = 0;
        this.draggingNode.vy = 0;
        this.energy = Math.max(this.energy, 0.45);
        return;
      }

      if (this.isPanning) {
        this.cam.x += dx / this.cam.scale;
        this.cam.y += dy / this.cam.scale;
        this.targetCam = { ...this.cam };
        return;
      }

      if (isTouch) return;

      const hit = this._hitTest(pos.x, pos.y, false);
      const nextId = hit ? hit.id : null;
      if (nextId !== this.hoveredId) {
        this.hoveredId = nextId;
        this.canvas.classList.toggle('hovering-node', Boolean(hit));
      }
      this.onNodeHover(hit, pos);
    });

    const endPointer = (e) => {
      const pos = getPos(e);
      const isTouch = e.pointerType === 'touch';
      this.activePointers.delete(e.pointerId);

      if (this.activePointers.size < 2) {
        this.pinchMidWorld = null;
      }

      const wasDraggingNode = this.draggingNode;
      if (this.activePointers.size === 0) {
        this.draggingNode = null;
        this.isPanning = false;
        this.canvas.classList.remove('dragging');
      }

      if (!this.didDrag && this.activePointers.size === 0) {
        const hit = wasDraggingNode || this._hitTest(pos.x, pos.y, isTouch);
        if (hit) {
          const now = Date.now();
          if (this.lastClickNodeId === hit.id && now - this.lastClickTime < 340) {
            this.onNodeDoubleClick(hit);
            this.lastClickNodeId = null;
          } else {
            this.onNodeClick(hit);
            this.lastClickNodeId = hit.id;
            this.lastClickTime = now;
          }
        } else {
          this.onBackgroundClick();
        }
      }
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);

    this.canvas.addEventListener('pointerleave', () => {
      if (!this.draggingNode && !this.isPanning) {
        this.hoveredId = null;
        this.onNodeHover(null, { x: 0, y: 0 });
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.cameraAnimating = false;
        const pos = getPos(e);
        const before = this._screenToWorld(pos.x, pos.y);
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        this.cam.scale = Math.min(3.2, Math.max(0.32, this.cam.scale * factor));
        const after = this._screenToWorld(pos.x, pos.y);
        this.cam.x += after.x - before.x;
        this.cam.y += after.y - before.y;
        this.targetCam = { ...this.cam };
      },
      { passive: false }
    );
  }
}
