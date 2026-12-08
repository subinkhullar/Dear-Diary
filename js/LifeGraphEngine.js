// FILE 10: js/LifeGraphEngine.js
// © Copyright 2026 Subin Khullar. All rights reserved.

class LifeGraphEngine {
  constructor(appRef) {
    this.app = appRef;
    this.nodes = [];
    this.edges = [];
    this.animId = null;
    this.selectedNode = null;
  }

  buildData() {
    this.nodes = [];
    this.edges = [];

    const journals = this.app.journals.getAll();
    const notes = this.app.secondBrain.getAll();
    const habits = this.app.habits.getAll();
    const profile = this.app.getProfile();

    const coreNode = {
      id: 'core_me',
      label: profile?.displayName || 'Me',
      type: 'goal',
      color: '#eab308',
      x: 380,
      y: 270,
      vx: 0,
      vy: 0,
      r: 22
    };
    this.nodes.push(coreNode);

    journals.slice(0, 18).forEach((j) => {
      const jNode = {
        id: j.id,
        label: (j.title || 'Entry').slice(0, 18),
        type: 'journal',
        color: '#8b5cf6',
        x: 180 + Math.random() * 400,
        y: 100 + Math.random() * 340,
        vx: 0,
        vy: 0,
        r: 12,
        raw: j
      };
      this.nodes.push(jNode);
      this.edges.push({ source: coreNode, target: jNode });

      (j.tags || []).forEach((tag) => {
        let tagNode = this.nodes.find((x) => x.id === `tag_${tag}`);
        if (!tagNode) {
          tagNode = {
            id: `tag_${tag}`,
            label: `#${tag}`,
            type: 'tag',
            color: '#ec4899',
            x: 200 + Math.random() * 350,
            y: 100 + Math.random() * 340,
            vx: 0,
            vy: 0,
            r: 9
          };
          this.nodes.push(tagNode);
        }
        this.edges.push({ source: jNode, target: tagNode });
      });
    });

    notes.slice(0, 18).forEach((nt) => {
      const nNode = {
        id: nt.id,
        label: nt.title.slice(0, 18),
        type: 'note',
        color: '#0ea5e9',
        x: 180 + Math.random() * 400,
        y: 100 + Math.random() * 340,
        vx: 0,
        vy: 0,
        r: 13,
        raw: nt
      };
      this.nodes.push(nNode);
      this.edges.push({ source: coreNode, target: nNode });
    });

    // Connect Second Brain [[Backlinks]]
    notes.slice(0, 18).forEach((nt) => {
      const sourceNode = this.nodes.find((n) => n.id === nt.id);
      const links = [...(nt.content || '').matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
      links.forEach((targetTitle) => {
        const targetNode = this.nodes.find((n) => n.type === 'note' && n.raw?.title === targetTitle);
        if (sourceNode && targetNode) {
          this.edges.push({ source: sourceNode, target: targetNode });
        }
      });
    });

    habits.forEach((h) => {
      const hNode = {
        id: `hab_${h.id}`,
        label: h.name,
        type: 'habit',
        color: '#10b981',
        x: 180 + Math.random() * 400,
        y: 100 + Math.random() * 340,
        vx: 0,
        vy: 0,
        r: 11,
        raw: h
      };
      this.nodes.push(hNode);
      this.edges.push({ source: coreNode, target: hNode });
    });
  }

  rebuild() {
    this.buildData();
    this.startLoop();
  }

  resetView() {
    this.rebuild();
  }

  startLoop() {
    const canvas = document.getElementById('lifeGraphCanvas');
    if (!canvas) return;

    canvas.width = canvas.parentElement.clientWidth || 760;
    const ctx = canvas.getContext('2d');
    if (this.animId) cancelAnimationFrame(this.animId);

    canvas.onclick = (event) => {
      const rect = canvas.getBoundingClientRect();
      const mx = event.clientX - rect.left;
      const my = event.clientY - rect.top;
      this.selectedNode = this.nodes.find((n) => Math.hypot(n.x - mx, n.y - my) <= n.r + 6) || null;

      if (this.selectedNode) {
        const connections = this.edges.filter(
          (ed) => ed.source === this.selectedNode || ed.target === this.selectedNode
        ).length;
        const inspector = document.getElementById('graphInspector');
        if (inspector) {
          inspector.innerHTML = `
            <div style="font-size:1.05rem;font-weight:800;color:#fff;margin-bottom:6px;">${this.selectedNode.label}</div>
            <div class="pill" style="margin-bottom:8px;">Type: ${this.selectedNode.type.toUpperCase()}</div>
            <p><strong>Connections:</strong> ${connections} linked nodes</p>
            <p style="margin-top:6px;font-size:0.8rem;color:var(--text-muted);">Part of your Personal Intelligence Layer.</p>
          `;
        }
      }
    };

    const tick = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Repulsion between nodes
      for (let i = 0; i < this.nodes.length; i++) {
        for (let j = i + 1; j < this.nodes.length; j++) {
          const dx = this.nodes[j].x - this.nodes[i].x;
          const dy = this.nodes[j].y - this.nodes[i].y;
          const dist = Math.max(20, Math.hypot(dx, dy));
          const force = 650 / (dist * dist);
          this.nodes[i].vx -= (dx / dist) * force;
          this.nodes[i].vy -= (dy / dist) * force;
          this.nodes[j].vx += (dx / dist) * force;
          this.nodes[j].vy += (dy / dist) * force;
        }
      }

      // Spring attraction along edges
      this.edges.forEach((e) => {
        const dx = e.target.x - e.source.x;
        const dy = e.target.y - e.source.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const pull = (dist - 105) * 0.012;
        e.source.vx += (dx / dist) * pull;
        e.source.vy += (dy / dist) * pull;
        e.target.vx -= (dx / dist) * pull;
        e.target.vy -= (dy / dist) * pull;
      });

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.2;

      this.edges.forEach((e) => {
        ctx.beginPath();
        ctx.moveTo(e.source.x, e.source.y);
        ctx.lineTo(e.target.x, e.target.y);
        ctx.stroke();
      });

      this.nodes.forEach((n) => {
        n.vx = (n.vx + (w / 2 - n.x) * 0.002) * 0.85;
        n.vy = (n.vy + (h / 2 - n.y) * 0.002) * 0.85;
        n.x = Math.max(30, Math.min(w - 30, n.x + n.vx));
        n.y = Math.max(30, Math.min(h - 30, n.y + n.vy));

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();

        if (this.selectedNode === n) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + n.r + 13);
      });

      this.animId = requestAnimationFrame(tick);
    };

    tick();
  }
            }
