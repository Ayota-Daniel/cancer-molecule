/* Lesson 5 — From gene to protein */
(() => {
  const { $, $$, reduce, translate, AA, KRAS, BASE_COLOR } = MC;
  const NS = 'http://www.w3.org/2000/svg';
  const RNA_COMP = { A: 'U', U: 'A', G: 'C', C: 'G' };
  const toRNA = s => s.replace(/T/g, 'U');

  /* ---------- scene: what is a gene ---------- */
  const geneScene = {
    build(el) {
      const parts = [
        ['promoteur', 120, 40, 'var(--mut)'], ['exon', 170, 60, 'var(--co)'], ['intron', 236, 70, ''],
        ['exon', 312, 50, 'var(--co)'], ['intron', 368, 90, ''], ['exon', 464, 80, 'var(--co)']
      ];
      el.innerHTML = `<svg viewBox="0 0 640 320" role="img" aria-label="Structure d’un gène">
          <g id="chr"><g stroke="var(--G)" stroke-width="22" stroke-linecap="round"><line x1="40" y1="40" x2="90" y2="150"/><line x1="90" y1="40" x2="40" y2="150"/></g>
            <rect x="70" y="112" width="16" height="12" fill="var(--acc)" rx="3"/><text x="65" y="182" text-anchor="middle" class="lbl">chromosome 12</text></g>
          <path id="zl1" d="M86 112 L110 220" stroke="var(--acc)" stroke-width="2" fill="none" stroke-dasharray="4 4"/>
          <path id="zl2" d="M86 124 L600 220" stroke="var(--acc)" stroke-width="2" fill="none" stroke-dasharray="4 4"/>
          <line x1="100" y1="250" x2="600" y2="250" stroke="var(--line)" stroke-width="4"/>
          ${parts.map(([kind, x, w, color]) => kind === 'intron'
            ? `<g class="gp"><path d="M${x} 250 L${x + w / 2} 236 L${x + w} 250" fill="none" stroke="var(--mut)" stroke-width="3"/><text x="${x + w / 2}" y="290" text-anchor="middle" class="lbl">intron</text></g>`
            : kind === 'promoteur'
              ? `<g class="gp"><path d="M${x} 250 v-34 h30 m-8 -7 l8 7 l-8 7" fill="none" stroke="var(--ok)" stroke-width="3.5"/><text x="${x + 10}" y="290" text-anchor="middle" class="lbl">promoteur</text></g>`
              : `<g class="gp"><rect x="${x}" y="236" width="${w}" height="28" rx="6" fill="${color}"/><text x="${x + w / 2}" y="290" text-anchor="middle" class="lbl2">exon</text></g>`).join('')}
          <text x="350" y="214" text-anchor="middle" class="lbl2" id="gl">Le gène KRAS (schéma)</text>
        </svg>
        <div class="figs"><div><b>≈ 20 000</b><span>gènes codant des protéines</span></div><div><b>&lt; 2 %</b><span>de l’ADN sert de recettes de protéines</span></div><div><b>12</b><span>chromosome de KRAS</span></div></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const t = bag.tl();
      t.fromTo('#chr', { scale: 0.6, opacity: 0, svgOrigin: '65 95' }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
        .fromTo(['#zl1', '#zl2'], { strokeDashoffset: 600, attr: { 'stroke-dasharray': '600 600' } }, { strokeDashoffset: 0, duration: 0.9 })
        .fromTo($$('.gp', el), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.18, duration: 0.5, ease: 'back.out(2)' })
        .fromTo('#gl', { opacity: 0 }, { opacity: 1 });
      if (reduce) t.progress(1);
    }
  };

  /* ---------- scene: transcription ---------- */
  const transcriptionScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Transcription de l’ADN en ARN"><g id="tx"></g>
          <text x="20" y="290" class="lbl">brin modèle (lu)</text><text x="20" y="96" class="lbl">brin codant</text></svg>
        <p class="cap">L’ARN polymérase (bleue) ouvre l’ADN, lit le brin du bas et fabrique l’ARN messager (en haut à gauche).</p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const coding = KRAS.join('').split('');
      const N = coding.length;
      const xs = coding.map((_, i) => 40 + i * 15);
      let px = 0;
      const draw = () => {
        if (!reduce) px += 0.9;
        if (px > xs[N - 1] + 140) px = 0;
        let top = '';
        let bottom = '';
        let rungs = '';
        const made = [];
        xs.forEach((x, i) => {
          const d = Math.abs(x - px);
          const open = d < 46 ? Math.cos((d / 46) * (Math.PI / 2)) : 0;
          const yTop = 160 - open * 34;
          const yBot = 200 + open * 30;
          top += `${i ? 'L' : 'M'}${x},${yTop.toFixed(1)} `;
          bottom += `${i ? 'L' : 'M'}${x},${yBot.toFixed(1)} `;
          const b = coding[i];
          if (open < 0.4) {
            rungs += `<line x1="${x}" y1="${yTop + 3}" x2="${x}" y2="${(yTop + yBot) / 2}" stroke="${BASE_COLOR[b]}" stroke-width="5"/><line x1="${x}" y1="${(yTop + yBot) / 2}" x2="${x}" y2="${yBot - 3}" stroke="${BASE_COLOR[MC.COMP[b]]}" stroke-width="5"/>`;
          } else {
            rungs += `<line x1="${x}" y1="${yBot - 3}" x2="${x}" y2="${yBot - 14}" stroke="${BASE_COLOR[MC.COMP[b]]}" stroke-width="5"/>`;
          }
          if (x < px - 6) made.push(b === 'T' ? 'U' : b);
        });
        const rna = made.slice().reverse().map((b, k) => {
          const x = px - 18 - k * 13;
          const y = 150 - 70 * (1 - Math.exp(-k / 6)) - k * 1.2;
          return { x, y, b };
        }).filter(p => p.x > -10);
        const rnaPath = rna.map((p, k) => `${k ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        $('#tx', el).innerHTML = `${rungs}
          <path d="${top}" fill="none" stroke="var(--ink)" stroke-width="4"/><path d="${bottom}" fill="none" stroke="var(--ink)" stroke-width="4"/>
          ${rna.length > 1 ? `<path d="${rnaPath}" fill="none" stroke="var(--acc)" stroke-width="4"/>` : ''}
          ${rna.slice(0, 24).map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6.5" fill="${BASE_COLOR[p.b]}"/><text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" class="lbl" style="font-size:11px">${p.b}</text>`).join('')}
          <ellipse cx="${px}" cy="180" rx="54" ry="52" fill="var(--co)" opacity=".22"/><ellipse cx="${px}" cy="180" rx="54" ry="52" fill="none" stroke="var(--co)" stroke-width="3"/>
          <text x="${px}" y="250" text-anchor="middle" class="lbl" style="fill:var(--co)">ARN polymérase</text>
          ${rna.length > 3 ? `<text x="${Math.max(30, rna[Math.min(rna.length - 1, 10)].x)}" y="${rna[Math.min(rna.length - 1, 10)].y - 28}" class="lbl2" style="fill:var(--acc)">ARN messager</text>` : ''}`;
      };
      bag.tick(draw);
    }
  };

  /* ---------- scene: splicing ---------- */
  const splicingScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 260" role="img" aria-label="Épissage de l’ARN">
          <rect class="ex" data-i="0" x="40" y="140" width="90" height="26" rx="6" fill="var(--co)"/>
          <path class="in" data-i="0" d="M130 153 Q185 153 240 153" fill="none" stroke="var(--mut)" stroke-width="5"/>
          <rect class="ex" data-i="1" x="240" y="140" width="80" height="26" rx="6" fill="var(--co)"/>
          <path class="in" data-i="1" d="M320 153 Q395 153 470 153" fill="none" stroke="var(--mut)" stroke-width="5"/>
          <rect class="ex" data-i="2" x="470" y="140" width="110" height="26" rx="6" fill="var(--co)"/>
          <circle id="cap" cx="30" cy="153" r="13" fill="var(--acc)" opacity="0"/>
          <text id="tail" x="585" y="160" class="lbl2" opacity="0" style="fill:var(--T)">AAAAAAA</text>
          ${['exon 1', 'exon 2', 'exon 3'].map((t, i) => `<text class="el" x="${[85, 280, 525][i]}" y="200" text-anchor="middle" class="lbl2">${t}</text>`).join('')}
          <text id="sl" x="320" y="245" text-anchor="middle" class="lbl2"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="sp">Rejouer</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const exons = $$('.ex', el);
      const introns = $$('.in', el);
      const labels = $$('.el', el);
      const say = text => () => { $('#sl', el).textContent = text; };
      const play = () => {
        bag.kill();
        gsap.set(exons, { x: 0 });
        gsap.set(labels, { x: 0 });
        gsap.set(introns, { opacity: 1, y: 0 });
        introns[0].setAttribute('d', 'M130 153 Q185 153 240 153');
        introns[1].setAttribute('d', 'M320 153 Q395 153 470 153');
        gsap.set(['#cap', '#tail'], { opacity: 0 });
        const t = bag.tl({ delay: 0.5 });
        t.add(say('ARN pré-messager : exons et introns.'))
          .to(introns[0], { attr: { d: 'M130 153 Q185 20 240 153' }, duration: 0.8, ease: 'power2.inOut' }, '+=0.6')
          .to(introns[1], { attr: { d: 'M320 153 Q395 20 470 153' }, duration: 0.8, ease: 'power2.inOut' }, '<')
          .add(say('Les introns se replient en boucle…'))
          .to(introns, { y: -60, opacity: 0, duration: 0.7, ease: 'power1.in' }, '+=0.4')
          .add(say('…sont coupés, et les exons se recollent.'))
          .to([exons[1], labels[1]], { x: -110, duration: 0.7, ease: 'back.out(1.5)' })
          .to([exons[2], labels[2]], { x: -260, duration: 0.7, ease: 'back.out(1.5)' }, '<0.1')
          .to('#cap', { opacity: 1, duration: 0.4 })
          .fromTo('#cap', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, '<')
          .to('#tail', { opacity: 1, x: -260, duration: 0.6 })
          .add(say('Coiffe au début, queue de A à la fin : l’ARNm est prêt à sortir du noyau.'));
        if (reduce) t.progress(1);
      };
      $('#sp', el).onclick = play;
      play();
    }
  };

  /* ---------- scene: codon wheel ---------- */
  const ORDER = 'UCAG';
  const wheelScene = {
    build(el) {
      const cx = 200;
      const cy = 200;
      const arc = (r0, r1, a0, a1) => {
        const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        return `M${p(r0, a0)} L${p(r1, a0)} A${r1},${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
      };
      const ang = (index, count) => -Math.PI / 2 + (index / count) * Math.PI * 2;
      const label = (r, a, text, cls, extra = '') => `<text x="${(cx + r * Math.cos(a)).toFixed(1)}" y="${(cy + r * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" class="${cls}" ${extra}>${text}</text>`;
      let svg = '';
      ORDER.split('').forEach((b1, i) => {
        svg += `<path d="${arc(0.1, 46, ang(i, 4), ang(i + 1, 4))}" fill="${BASE_COLOR[b1]}" stroke="var(--pan)" stroke-width="2" class="r1" data-c="${b1}"/>`;
        svg += label(26, ang(i + 0.5, 4), b1, 'lbl2', 'style="fill:#fff;font-size:18px"');
        ORDER.split('').forEach((b2, j) => {
          const k = i * 4 + j;
          svg += `<path d="${arc(46, 92, ang(k, 16), ang(k + 1, 16))}" fill="${BASE_COLOR[b2]}" opacity=".75" stroke="var(--pan)" stroke-width="2" class="r2" data-c="${b1}${b2}"/>`;
          svg += label(69, ang(k + 0.5, 16), b2, 'lbl2', 'style="fill:#fff;font-size:14px"');
          ORDER.split('').forEach((b3, m) => {
            const n = k * 4 + m;
            svg += `<path d="${arc(92, 128, ang(n, 64), ang(n + 1, 64))}" fill="${BASE_COLOR[b3]}" opacity=".55" stroke="var(--pan)" stroke-width="1.2" class="r3" data-c="${b1}${b2}${b3}" style="cursor:pointer"/>`;
            svg += label(110, ang(n + 0.5, 64), b3, 'lbl', 'style="fill:#fff;font-size:10px;pointer-events:none"');
          });
        });
      });
      const codons = [];
      for (let n = 0; n < 64; n++) codons.push(ORDER[n >> 4] + ORDER[(n >> 2) & 3] + ORDER[n & 3]);
      let start = 0;
      for (let n = 1; n <= 64; n++) {
        if (n === 64 || translate(codons[n]) !== translate(codons[start])) {
          const a = translate(codons[start]);
          svg += `<path d="${arc(130, 186, ang(start, 64), ang(n, 64))}" fill="${a === '*' ? 'var(--acc)' : 'var(--pan2)'}" stroke="var(--line)" stroke-width="1"/>`;
          svg += label(158, ang((start + n) / 2, 64), a === '*' ? 'stop' : AA[a][0], 'lbl2', `style="font-size:${n - start > 1 ? 13 : 10}px;${a === '*' ? 'fill:#fff' : ''}"`);
          start = n;
        }
      }
      el.innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;align-items:center" class="wg">
          <svg viewBox="0 0 400 400" role="img" aria-label="Roue du code génétique">${svg}<g id="wh"></g></svg>
          <div><div id="wc" style="display:flex;gap:6px"></div><p class="big f" id="wa" style="font-size:24px;margin:12px 0 4px"></p><p class="cap" id="wn" style="font-size:15px"></p>
            <div class="ctl"><button class="btn" data-demo="AUG">AUG</button><button class="btn" data-demo="GGU">GGU</button><button class="btn" data-demo="UAA">UAA</button></div></div>
        </div>
        <style>@media(max-width:560px){.wg{grid-template-columns:minmax(0,1fr)!important}}</style>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const pick = codon => {
        $$('.r1, .r2, .r3', el).forEach(p => {
          const on = codon.startsWith(p.dataset.c);
          p.style.opacity = on ? '1' : '';
          p.setAttribute('stroke', on ? 'var(--ink)' : 'var(--pan)');
          p.setAttribute('stroke-width', on ? '3' : p.classList.contains('r3') ? '1.2' : '2');
        });
        const a = translate(codon);
        $('#wc', el).innerHTML = codon.split('').map(b => MC.tile(b, 42)).join('');
        $('#wa', el).textContent = a === '*' ? 'Stop' : `${AA[a][1]} (${AA[a][0]})`;
        const same = [];
        for (let n = 0; n < 64; n++) {
          const c = ORDER[n >> 4] + ORDER[(n >> 2) & 3] + ORDER[n & 3];
          if (translate(c) === a) same.push(c);
        }
        $('#wn', el).textContent = a === '*'
          ? `Codon stop : la traduction s’arrête. Les 3 codons stop : ${same.join(', ')}.`
          : `${same.length} codon${same.length > 1 ? 's' : ''} pour cet acide aminé : ${same.join(', ')}.${codon === 'AUG' ? ' AUG est aussi le signal de départ.' : ''}`;
        gsap.fromTo($$('#wc .base', el), { scale: 0 }, { scale: 1, stagger: 0.08, ease: 'back.out(3)', duration: 0.4 });
      };
      $$('.r3', el).forEach(p => (p.onclick = () => { bag.kill(); pick(p.dataset.c); }));
      $$('[data-demo]', el).forEach(b => (b.onclick = () => { bag.kill(); pick(b.dataset.demo); }));
      gsap.fromTo($$('.r1, .r2, .r3', el), { opacity: 0 }, { opacity: (i, target) => (target.classList.contains('r1') ? 1 : target.classList.contains('r2') ? 0.75 : 0.55), stagger: 0.004, duration: 0.3, clearProps: 'opacity' });
      const t = bag.tl({ delay: 0.8 });
      ['AUG', 'GGU', 'UAA', 'GGU'].forEach(c => t.add(() => pick(c)).to({}, { duration: 2.2 }));
    }
  };

  /* ---------- scene: translation on the ribosome ---------- */
  const translationScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 330" role="img" aria-label="Traduction sur le ribosome">
          <g id="chain"></g>
          <path d="M240 150 C240 100 400 100 400 150 L400 205 L240 205 Z" fill="var(--co)" opacity=".2"/>
          <path d="M240 150 C240 100 400 100 400 150 L400 205 L240 205 Z" fill="none" stroke="var(--co)" stroke-width="3"/>
          <g id="mrna"></g>
          <path d="M250 255 L390 255 C390 290 250 290 250 255 Z" fill="var(--co)" opacity=".3"/>
          <text x="320" y="315" text-anchor="middle" class="lbl" style="fill:var(--co)">ribosome</text>
          <g id="trna"></g>
          <text id="tl" x="20" y="28" class="lbl2"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="tp">Pause</button><button class="btn" id="tr">Recommencer</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const codons = KRAS.map(toRNA);
      const W = 60;
      const mrna = $('#mrna', el);
      mrna.innerHTML = codons.map((c, i) => `<g data-i="${i}">${c.split('').map((b, k) => `<rect x="${i * W + k * 19}" y="228" width="17" height="17" rx="4" fill="${BASE_COLOR[b]}"/><text x="${i * W + k * 19 + 8.5}" y="241" text-anchor="middle" class="lbl" style="fill:#fff;font-size:11px">${b}</text>`).join('')}</g>`).join('') +
        `<line x1="-200" y1="236" x2="${codons.length * W + 200}" y2="236" stroke="var(--acc)" stroke-width="3" style="mix-blend-mode:normal" opacity=".4"/>`;
      const chain = $('#chain', el);
      const trna = $('#trna', el);
      const beads = [];
      let k = 0;
      let paused = false;
      const t = bag.tl({ paused: false });
      const placeMrna = (i, duration) => gsap.to(mrna, { x: 291 - i * W, duration, ease: 'power2.inOut' });
      const step = i => {
        const codon = codons[i];
        const a = translate(codon);
        const anti = codon.split('').map(b => RNA_COMP[b]).join('');
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = `<rect x="-26" y="-40" width="52" height="58" rx="12" fill="var(--pan2)" stroke="var(--G)" stroke-width="3"/>
          ${anti.split('').map((b, n) => `<text x="${-17 + n * 17}" y="10" text-anchor="middle" class="lbl2" style="font-size:13px">${b}</text>`).join('')}
          <circle class="aa" cx="0" cy="-58" r="17" fill="${i === 11 ? 'var(--acc)' : 'var(--co)'}"/><text class="aat" x="0" y="-53" text-anchor="middle" class="lbl2" style="fill:#fff;font-size:12px">${AA[a][0]}</text>`;
        trna.appendChild(g);
        const tl = gsap.timeline();
        tl.add(() => { $('#tl', el).textContent = `Codon ${i + 1} : ${codon} → anticodon ${anti} → ${AA[a][1]}`; })
          .add(placeMrna(i, 0.6))
          .fromTo(g, { x: 560, y: -20, opacity: 0 }, { x: 320, y: 205, opacity: 1, duration: 0.9, ease: 'power2.out' }, '<')
          .add(() => {
            beads.forEach(b => gsap.to(b, { x: '-=24', duration: 0.5, ease: 'power2.out' }));
            const bead = document.createElementNS(NS, 'g');
            bead.innerHTML = `<circle r="15" fill="${i === 11 ? 'var(--acc)' : 'var(--co)'}"/><text y="4" text-anchor="middle" class="lbl2" style="fill:#fff;font-size:11px">${AA[a][0]}</text>`;
            chain.appendChild(bead);
            beads.push(bead);
            gsap.fromTo(bead, { x: 320, y: 147, scale: 0.4 }, { x: 296, y: 70 + 14 * Math.sin(beads.length * 0.9), scale: 1, duration: 0.5, ease: 'back.out(2)' });
            gsap.to(g.querySelectorAll('.aa, .aat'), { opacity: 0, duration: 0.3 });
          })
          .to(g, { x: 160, y: -40, opacity: 0, duration: 0.8, ease: 'power1.in' }, '+=0.35')
          .add(() => g.remove());
        return tl;
      };
      const restart = () => {
        t.clear();
        chain.innerHTML = '';
        trna.innerHTML = '';
        beads.length = 0;
        gsap.set(mrna, { x: 291 });
        codons.forEach((_, i) => t.add(step(i), i ? '-=0.6' : '+=0.3'));
        t.add(() => { $('#tl', el).textContent = '… et ainsi de suite jusqu’au codon stop (≈ 190 acides aminés). Le 12ᵉ, en rose, est une glycine.'; });
        t.restart();
        if (reduce) t.progress(1);
      };
      $('#tp', el).onclick = () => {
        paused = !paused;
        t.paused(paused);
        $('#tp', el).textContent = paused ? 'Reprendre' : 'Pause';
      };
      $('#tr', el).onclick = () => { paused = false; $('#tp', el).textContent = 'Pause'; restart(); };
      restart();
    }
  };

  /* ---------- scene: gene expression in different cells ---------- */
  const GENES = ['Kératine', 'Myosine', 'Canaux du neurone', 'Énergie', 'KRAS', 'Hémoglobine'];
  const CELLS = [
    { n: 'Peau', on: [0, 3, 4] },
    { n: 'Muscle', on: [1, 3, 4] },
    { n: 'Neurone', on: [2, 3, 4] }
  ];
  const expressionScene = {
    build(el) {
      el.innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1.2fr) repeat(3,minmax(0,1fr));gap:6px;align-items:center;font-size:15px" id="eg">
          <span></span>${CELLS.map((c, i) => `<button class="btn" data-i="${i}" style="padding:0 6px">${c.n}</button>`).join('')}
          ${GENES.map((g, gi) => `<span style="font-size:14px">${g}</span>${CELLS.map((c, ci) => `<span style="display:grid;place-items:center;height:40px"><i class="lamp" data-c="${ci}" data-on="${c.on.includes(gi) ? 1 : 0}" style="width:26px;height:26px;border-radius:50%;background:var(--line);display:block"></i></span>`).join('')}`).join('')}
        </div>
        <p class="msg" id="em"></p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const lamps = $$('.lamp', el);
      const light = ci => {
        $$('#eg button', el).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === ci)));
        lamps.forEach(l => {
          const mine = +l.dataset.c === ci;
          const on = l.dataset.on === '1';
          gsap.to(l, { backgroundColor: on ? (mine ? '#f2c200' : '#c9a84a') : 'rgba(140,150,180,.35)', boxShadow: on && mine ? '0 0 16px 4px rgba(242,194,0,.7)' : '0 0 0 0 rgba(0,0,0,0)', scale: on && mine ? 1.15 : 1, duration: 0.4 });
        });
        $('#em', el).textContent = `${CELLS[ci].n} : ${CELLS[ci].on.map(g => GENES[g]).join(', ')} allumés. L’hémoglobine reste éteinte : elle ne sert que dans les globules rouges.`;
      };
      $$('#eg button', el).forEach(b => (b.onclick = () => { bag.kill(); light(+b.dataset.i); }));
      let i = 0;
      light(0);
      bag.every(() => { i = (i + 1) % 3; light(i); }, 2600);
    }
  };

  MC.lessons.push({
    id: 'code',
    title: 'Du gène à la protéine',
    scenes: { gene: geneScene, tx: transcriptionScene, splice: splicingScene, wheel: wheelScene, tl: translationScene, expr: expressionScene },
    steps: [
      { scene: 'gene', t: 'Qu’est-ce qu’un gène ?',
        b: `<p>Un <b>gène</b> est un passage de l’ADN qui contient la recette d’une molécule, le plus souvent d’une protéine. L’être humain possède environ 20 000 gènes qui codent des protéines.</p>
<p>Surprise : ces recettes n’occupent qu’une toute petite partie de l’ADN, moins de 2 %. Le reste sert notamment à régler quand et où les gènes sont lus.</p>
<p>Un gène a une structure précise :</p><ul><li>un <b>promoteur</b>, la zone de départ où la machine de lecture s’installe ;</li><li>des <b>exons</b>, les morceaux qui seront traduits en protéine ;</li><li>des <b>introns</b>, des morceaux intercalés qui seront retirés avant la traduction.</li></ul>
<p>Exemple : le gène <b>KRAS</b>, qu’on suivra jusqu’à la fin du chapitre, se trouve sur le chromosome 12.</p>`,
        y: 'Regarde le zoom du chromosome jusqu’au gène.',
        k: 'Gène = promoteur + exons (gardés) + introns (retirés). Les recettes de protéines font moins de 2 % de l’ADN.' },
      { scene: 'tx', t: 'Transcription : copier le gène en ARN',
        b: `<p>L’ADN ne quitte jamais le noyau. Pour utiliser une recette, la cellule en fait une copie de travail : l’<b>ARN messager</b> (ARNm).</p>
<p>Une enzyme, l’<b>ARN polymérase</b>, se fixe sur le promoteur, ouvre localement la double hélice et lit un seul des deux brins, le <b>brin modèle</b>. En face de chaque base, elle place la base complémentaire, mais avec <b>U à la place de T</b>.</p>
<p>Résultat : l’ARNm a la même séquence que l’autre brin de l’ADN (le brin codant), avec des U au lieu des T. Derrière la polymérase, l’ADN se referme.</p>
<p>Un même gène peut être transcrit de nombreuses fois : plus il y a de copies d’ARNm, plus la cellule fabrique la protéine.</p>`,
        y: 'Observe la bulle qui s’ouvre et l’ARN qui sort de la polymérase.',
        k: 'Transcription : ADN → ARN messager, dans le noyau. Les T deviennent des U.' },
      { scene: 'splice', t: 'Le montage : retirer les introns',
        b: `<p>L’ARN fraîchement copié contient encore les introns. Avant de quitter le noyau, il est « monté », comme un film :</p>
<ul><li>les introns sont découpés et éliminés : c’est l’<b>épissage</b> ;</li><li>les exons sont recollés bout à bout ;</li><li>une « coiffe » protectrice est ajoutée au début, et une longue queue de A à la fin.</li></ul>
<p>L’ARNm mûr sort alors du noyau vers le cytoplasme, où l’attendent les ribosomes.</p>
<p>Bonus : en gardant ou en sautant certains exons, une cellule peut fabriquer plusieurs protéines à partir d’un seul gène. KRAS, par exemple, existe en deux versions, KRAS4A et KRAS4B.</p>`,
        y: 'Regarde les introns se replier en boucle et partir.',
        k: 'Épissage : introns retirés, exons recollés. Puis l’ARNm quitte le noyau.' },
      { scene: 'wheel', t: 'Le code génétique',
        b: `<p>Comment passer de 4 lettres à 20 acides aminés ? En lisant les lettres par groupes de trois : les <b>codons</b>.</p>
<p>Avec 4 lettres, il existe 4 × 4 × 4 = <b>64 codons</b>. 61 désignent un acide aminé, 3 veulent dire « stop ». Le codon <b>AUG</b> a un double rôle : il donne la méthionine et marque le départ de la lecture.</p>
<p>Comme 61 codons se partagent 20 acides aminés, la plupart des acides aminés ont plusieurs codons. La glycine a GGU, GGC, GGA et GGG : seule la 3ᵉ lettre change. Cette <b>redondance</b> protège contre certaines erreurs.</p>
<p>Ce code est presque le même chez tous les êtres vivants, de la bactérie à l’humain.</p>`,
        y: 'Lis la roue du centre vers l’extérieur : 1ʳᵉ lettre, 2ᵉ, 3ᵉ. Touche un codon de l’anneau externe pour le traduire.',
        k: '3 lettres = 1 codon = 1 acide aminé. 64 codons, 20 acides aminés, 3 stops. AUG = départ.' },
      { scene: 'tl', t: 'Traduction : le ribosome assemble la protéine',
        b: `<p>Dans le cytoplasme, un <b>ribosome</b> s’accroche à l’ARNm et avance codon par codon.</p>
<p>De petits adaptateurs, les <b>ARN de transfert</b> (ARNt), apportent les acides aminés. Chaque ARNt porte un acide aminé précis d’un côté et, de l’autre, un <b>anticodon</b> de 3 lettres. Il ne se fixe que si son anticodon est complémentaire du codon lu.</p>
<p>Le ribosome relie chaque nouvel acide aminé au précédent. La chaîne s’allonge jusqu’à ce qu’un codon stop arrive : la protéine est libérée.</p>
<p>Ici, c’est la traduction réelle du début de KRAS : Met-Thr-Glu-Tyr-Lys-Leu-Val-Val-Val-Gly-Ala-Gly-Gly… La protéine complète compte environ 190 acides aminés.</p>`,
        y: 'Suis chaque ARNt. Le 12ᵉ acide aminé est marqué en rose : on le retrouvera.',
        k: 'Traduction : ARNm → protéine, sur le ribosome. Les ARNt font le lien entre codon et acide aminé.' },
      { scene: 'expr', t: 'Même ADN, cellules différentes',
        b: `<p>Un neurone, une cellule de muscle et une cellule de peau ont le même ADN. Pourtant, ils ne se ressemblent pas du tout.</p>
<p>La différence : chaque type de cellule <b>allume</b> certains gènes et en <b>éteint</b> d’autres. Une cellule de peau lit le gène de la kératine, une cellule de muscle celui de la myosine. Les gènes de l’énergie sont allumés presque partout.</p>
<p>Ce réglage passe par le promoteur, par des protéines qui s’y fixent, et par l’enroulement de l’ADN vu à la leçon précédente.</p>
<p>Lien avec le cancer : un cancer peut naître d’un gène d’accélération allumé trop fort, ou d’un gène de freinage éteint. On en reparle dans les leçons suivantes.</p>`,
        y: 'Touche chaque cellule pour voir quels gènes elle allume.',
        k: 'Toutes les cellules ont le même ADN, mais elles n’allument pas les mêmes gènes.' }
    ]
  });
})();
