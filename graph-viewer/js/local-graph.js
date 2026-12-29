/**
 * Interactive mini Local Graph rendered inside the Right Inspector,
 * showing the active note at the center with its direct incoming & outgoing neighbors.
 */

export class LocalGraphWidget {
  constructor(canvas, onSelectNode) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onSelectNode = onSelectNode;
    this.nodes = [];
    this.edges = [];
    this.hoveredId = null;
    this.groupColors = {};

    this.canvas.addEventListener('mousemove', (e) => {
      const hit = this._hitTest(e);
      this.hoveredId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
      this.render();
    });

    this.canvas.addEventListener('click', (e) => {
      const hit = this._hitTest(e);
      if (hit) this.onSelectNode(hit.id);
    });
  }

  setVault(vaultData) {
    this.vault = vaultData;
    this.nodeMap = new Map(vaultData.nodes.map((n) => [n.id, n]));
    this.groupColors = {};
    for (const g of vaultData.groups) {
      this.groupColors[g.id] = g.color;
    }
  }

  update(centerId) {
    if (!this.vault || !centerId || !this.nodeMap.has(centerId)) {
      this.nodes = [];
      this.edges = [];
      this.render();
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(220, rect.width || 256);
    const h = Math.max(170, rect.height || 184);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    const center = this.nodeMap.get(centerId);
    const neighborIds = new Set();
    const edges = [];

    for (const out of center.outgoing || []) {
      neighborIds.add(out.id);
      edges.push({ from: centerId, to: out.id, dir: 'out' });
    }
    for (const bl of center.backlinks || []) {
      neighborIds.add(bl.id);
      edges.push({ from: bl.id, to: centerId, dir: 'in' });
    }

    const cx = w / 2;
    const cy = h / 2;
    const ringR = Math.min(w, h) * 0.35;
    const list = Array.from(neighborIds);

    this.nodes = [
      { id: center.id, title: center.title, group: center.group, x: cx, y: cy, r: 8.5, isCenter: true },
      ...list.map((id, idx) => {
        const n = this.nodeMap.get(id);
        const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2;
        return {
          id: n.id,
          title: n.title,
          group: n.group,
          x: cx + Math.cos(angle) * ringR,
          y: cy + Math.sin(angle) * ringR,
          r: 5.5,
          isCenter: false,
        };
      }),
    ];
    this.edges = edges;
    this.render();
  }

  _hitTest(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    return this.nodes.find((n) => Math.hypot(n.x - x, n.y - y) <= n.r + 7) || null;
  }

  render() {
    if (!this.width) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const style = getComputedStyle(document.documentElement);
    const outColor = style.getPropertyValue('--graph-edge-outgoing').trim() || 'rgba(56,189,248,0.85)';
    const inColor = style.getPropertyValue('--graph-edge-incoming').trim() || 'rgba(245,158,11,0.85)';
    const labelColor = style.getPropertyValue('--graph-label').trim() || '#d8e1ec';

    const byId = new Map(this.nodes.map((n) => [n.id, n]));
    for (const e of this.edges) {
      const a = byId.get(e.from);
      const b = byId.get(e.to);
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = e.dir === 'out' ? outColor : inColor;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    for (const n of this.nodes) {
      const color = this.groupColors[n.group] || '#38bdf8';
      const isHover = n.id === this.hoveredId;
      if (n.isCenter || isHover) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56,189,248,0.22)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, isHover ? n.r + 1.2 : n.r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = `${n.isCenter ? '600 10.5px' : '500 9.5px'} Inter, sans-serif`;
      ctx.fillStyle = labelColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const shortTitle = n.title.length > 18 ? `${n.title.slice(0, 16)}…` : n.title;
      ctx.fillText(shortTitle, n.x, n.y + n.r + 3.5);
    }

    ctx.restore();
  }
}
