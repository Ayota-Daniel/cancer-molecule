/* Lesson 1 — Cancer is a disease of molecules */
(() => {
  const { $, $$, reduce, rand, pickOne } = MC;

  /* ---------- scene: zoom from body to DNA ---------- */
  const helixPath = (x0, x1, yMid, amp, phase) => {
    let d = '';
    for (let x = x0; x <= x1; x += 4) {
      const y = yMid + amp * Math.sin((x - x0) / 26 + phase);
      d += `${x === x0 ? 'M' : 'L'}${x},${y.toFixed(1)} `;
    }
    return d;
  };
  const dnaPanel = () => {
    const bases = 'ATGACTGAATATAAACTTGTG'.split('');
    let rungs = '';
    bases.forEach((b, i) => {
      const x = 70 + i * 24.5;
      const dy = 70 * Math.sin((x - 60) / 26);
      rungs += `<line x1="${x}" y1="${180 - dy}" x2="${x}" y2="${180 + dy}" stroke="${MC.BASE_COLOR[b]}" stroke-width="7" stroke-linecap="round"/>`;
    });
    return `${rungs}<path d="${helixPath(60, 580, 180, 70, 0)}" fill="none" stroke="var(--ink)" stroke-width="5"/><path d="${helixPath(60, 580, 180, -70, 0)}" fill="none" stroke="var(--ink)" stroke-width="5"/>`;
  };
  const LEVELS = [
    { name: 'Corps', scale: '≈ 1,7 m', focus: [383, 186],
      draw: () => `<circle cx="320" cy="62" r="30" fill="var(--co)"/>
        <path d="M282 100 Q320 90 358 100 L392 196 Q396 206 386 206 L366 140 L362 226 L374 340 L346 340 L322 236 L298 340 L270 340 L282 226 L278 140 L258 206 Q248 206 252 196 Z" fill="var(--co)"/>
        <rect x="375" y="178" width="16" height="16" fill="none" stroke="var(--acc)" stroke-width="3" rx="3"/>` },
    { name: 'Tissu', scale: '≈ 1 mm', focus: [320, 180],
      draw: () => {
        let cells = '';
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 11; c++) {
            const x = 22 + c * 60 + (r % 2) * 30;
            const y = 30 + r * 60;
            const focus = r === 2 && c === 5;
            cells += `<rect x="${x - 27}" y="${y - 26}" width="54" height="52" rx="18" fill="var(--cell)" stroke="${focus ? 'var(--acc)' : '#d98aa8'}" stroke-width="${focus ? 4 : 2}"/><circle cx="${x}" cy="${y}" r="9" fill="#a04a76"/>`;
          }
        }
        return cells;
      } },
    { name: 'Cellule', scale: '≈ 20 µm', focus: [320, 180],
      draw: () => `<circle cx="320" cy="180" r="160" fill="var(--cell)" stroke="#d98aa8" stroke-width="5"/>
        ${[[200, 120, 20], [430, 250, -30], [250, 270, 60], [440, 110, 10]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="13" fill="#f4a261" transform="rotate(${a} ${x} ${y})"/>`).join('')}
        ${Array.from({ length: 40 }, (_, i) => `<circle cx="${320 + 130 * Math.cos(i * 2.4) * ((i % 5) / 5 + 0.3)}" cy="${180 + 130 * Math.sin(i * 2.4) * ((i % 5) / 5 + 0.3)}" r="2.5" fill="#8d5a7a"/>`).join('')}
        <circle cx="320" cy="180" r="62" fill="#c9b8f0" stroke="var(--acc)" stroke-width="4"/>
        <text x="320" y="185" text-anchor="middle" class="lbl2">noyau</text>` },
    { name: 'Noyau', scale: '≈ 6 µm', focus: [262, 150],
      draw: () => {
        const colors = ['var(--A)', 'var(--T)', 'var(--G)', 'var(--C)', 'var(--acc)', 'var(--co)'];
        let xs = '';
        for (let i = 0; i < 14; i++) {
          const x = 180 + (i % 5) * 70 + (i % 2) * 10;
          const y = 90 + Math.floor(i / 5) * 90;
          const angle = (i * 37) % 70 - 35;
          xs += `<g transform="rotate(${angle} ${x} ${y})" stroke="${colors[i % 6]}" stroke-width="12" stroke-linecap="round"><line x1="${x - 16}" y1="${y - 26}" x2="${x + 16}" y2="${y + 26}"/><line x1="${x + 16}" y1="${y - 26}" x2="${x - 16}" y2="${y + 26}"/></g>`;
        }
        return `<circle cx="320" cy="180" r="170" fill="#c9b8f0"/>${xs}<rect x="246" y="134" width="32" height="32" rx="6" fill="none" stroke="var(--acc)" stroke-width="3"/>`;
      } },
    { name: 'ADN', scale: '2 nm de large', focus: [320, 180], draw: dnaPanel }
  ];

  const zoomScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 380" role="img" aria-label="Zoom du corps jusqu’à l’ADN">
          ${LEVELS.map((l, i) => `<g class="pz" data-i="${i}" opacity="${i ? 0 : 1}">${l.draw()}</g>`).join('')}
          <g><rect x="12" y="340" width="190" height="34" rx="17" fill="var(--pan2)"/><text id="zl" x="28" y="362" class="lbl2"></text></g>
        </svg>
        <div class="ctl" id="zb">${LEVELS.map((l, i) => `<button class="btn" data-i="${i}">${l.name}</button>`).join('')}</div>
        <div class="ctl"><button class="btn pri" id="zr">Rejouer le zoom</button></div>`;
      return { el, index: 0 };
    },
    enter(state, mode, bag) {
      const panels = $$('.pz', state.el);
      const label = $('#zl', state.el);
      const setLabel = i => { label.textContent = `${LEVELS[i].name} · ${LEVELS[i].scale}`; };
      const press = i => $$('#zb button', state.el).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
      const go = (to, timeline) => {
        const from = state.index;
        if (to === from) return;
        const deeper = to > from;
        const [fx, fy] = LEVELS[deeper ? from : to].focus;
        const out = panels[from];
        const inn = panels[to];
        const t = timeline || bag.tl();
        t.to(out, { scale: deeper ? 5 : 0.25, opacity: 0, svgOrigin: `${fx} ${fy}`, duration: reduce ? 0 : 0.9, ease: 'power2.in' })
          .fromTo(inn, { scale: deeper ? 0.25 : 5, opacity: 0, svgOrigin: `${deeper ? '320 180' : `${fx} ${fy}`}` },
            { scale: 1, opacity: 1, duration: reduce ? 0 : 0.9, ease: 'power2.out' }, '-=0.35')
          .add(() => { setLabel(to); press(to); });
        state.index = to;
        return t;
      };
      const play = () => {
        panels.forEach((p, i) => gsap.set(p, { opacity: i ? 0 : 1, scale: 1 }));
        state.index = 0;
        setLabel(0);
        press(0);
        const t = bag.tl({ delay: 0.6 });
        for (let i = 1; i < LEVELS.length; i++) {
          go(i, t);
          t.to({}, { duration: 1.1 });
        }
      };
      $$('#zb button', state.el).forEach(b => (b.onclick = () => {
        bag.kill();
        panels.forEach((p, i) => gsap.set(p, { opacity: i === state.index ? 1 : 0, scale: 1 }));
        setLabel(state.index);
        go(+b.dataset.i);
      }));
      $('#zr', state.el).onclick = () => { bag.kill(); play(); };
      play();
    }
  };

  /* ---------- scene: a living tissue ---------- */
  const tissueScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 350" role="img" aria-label="Tissu de cellules"><g id="tg"></g></svg>
        <div class="figs"><div><b id="td">0</b><span>divisions</span></div><div><b id="tm">0</b><span>morts programmées</span></div><div><b id="tc">0</b><span>cellules au total</span></div></div>
        <div class="ctl"><button class="btn" id="tr">Recommencer</button></div>
        <style>.tc .m{fill:var(--cell);stroke:#d98aa8;stroke-width:2;transition:fill .6s,stroke .6s}.tc .n{fill:#a04a76;transition:fill .6s}.tc.bad .m{fill:light-dark(#ffc9da,#5a1c35);stroke:var(--acc);stroke-width:3}.tc.bad .n{fill:var(--acc)}</style>`;
      return { el };
    },
    enter(state, mode, bag) {
      const group = $('#tg', state.el);
      const counters = { d: $('#td', state.el), m: $('#tm', state.el), c: $('#tc', state.el) };
      let cells = [];
      let divisions = 0;
      let deaths = 0;
      const NS = 'http://www.w3.org/2000/svg';
      const makeCell = (x, y, bad) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'tc' + (bad ? ' bad' : ''));
        g.innerHTML = '<g class="bd"><circle class="m" r="25"/><circle class="n" r="8"/></g>';
        group.appendChild(g);
        gsap.set(g, { x, y });
        const cell = { g, x, y, bad, alive: true };
        cells.push(cell);
        return cell;
      };
      const update = () => {
        counters.d.textContent = divisions;
        counters.m.textContent = deaths;
        counters.c.textContent = cells.filter(c => c.alive).length;
      };
      const reset = () => {
        group.innerHTML = '';
        cells = [];
        divisions = 0;
        deaths = 0;
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 9; c++) makeCell(48 + c * 66 + (r % 2) * 33, 50 + r * 62, false);
        }
        update();
      };
      const nearest = (from, list) => list.reduce((best, c) => {
        const d = Math.hypot(c.x - from.x, c.y - from.y);
        return !best || d < best.d ? { c, d } : best;
      }, null);
      const divideInto = (parent, x, y, bad) => {
        const child = makeCell(parent.x, parent.y, bad);
        child.x = x;
        child.y = y;
        const body = $('.bd', child.g);
        divisions++;
        gsap.fromTo(body, { scaleX: 1.5, scaleY: 0.7, transformOrigin: '50% 50%' }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' });
        gsap.to(child.g, { x, y, duration: reduce ? 0 : 0.7, ease: 'power2.out' });
        gsap.fromTo($('.bd', parent.g), { scale: 0.85, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
        return child;
      };
      const kill = cell => {
        cell.alive = false;
        deaths++;
        const body = $('.bd', cell.g);
        const pieces = [0, 1, 2, 3].map(k => {
          const p = document.createElementNS(NS, 'circle');
          p.setAttribute('r', 6);
          p.setAttribute('fill', '#d98aa8');
          cell.g.appendChild(p);
          gsap.to(p, { x: 30 * Math.cos(k * 1.6), y: 30 * Math.sin(k * 1.6), opacity: 0, duration: 0.8, delay: 0.35 });
          return p;
        });
        gsap.to(body, { scale: 0.4, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'power2.in' });
        setTimeout(() => { cell.g.remove(); pieces.length = 0; }, 1300);
      };

      reset();
      if (mode.kind === 'balance') {
        bag.every(() => {
          const alive = cells.filter(c => c.alive);
          const victim = pickOne(alive);
          kill(victim);
          const neighbour = nearest(victim, alive.filter(c => c !== victim));
          bag.later(() => {
            divideInto(neighbour.c, victim.x, victim.y, false);
            cells = cells.filter(c => c.alive);
            update();
          }, reduce ? 0 : 900);
          update();
        }, 1500);
      } else {
        const seed = cells[22];
        seed.bad = true;
        bag.later(() => {
          seed.g.classList.add('bad');
          gsap.fromTo($('.bd', seed.g), { scale: 1.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.8, ease: 'elastic.out(1,0.4)' });
        }, 500);
        bag.every(() => {
          const alive = cells.filter(c => c.alive);
          const bad = alive.filter(c => c.bad);
          if (bad.length > 80) return;
          const parent = pickOne(bad);
          const normals = alive.filter(c => !c.bad);
          const target = normals.length ? nearest(parent, normals) : null;
          if (target && target.d < 90) {
            kill(target.c);
            divideInto(parent, target.c.x, target.c.y, true);
          } else {
            const angle = rand(0, Math.PI * 2);
            divideInto(parent, Math.min(610, Math.max(30, parent.x + 26 * Math.cos(angle))), Math.min(320, Math.max(30, parent.y + 26 * Math.sin(angle))), true);
          }
          cells = cells.filter(c => c.alive || c.g.isConnected);
          update();
        }, reduce ? 300 : 650);
      }
      $('#tr', state.el).onclick = () => { bag.kill(); this.enter(state, mode, bag); };
    }
  };

  /* ---------- scene: the chain DNA → tissue ---------- */
  const chainScene = {
    build(el) {
      const cols = ['A', 'T', 'G', 'C', 'G', 'A', 'T', 'C', 'G', 'G', 'A', 'T'];
      let s1 = '', s2 = '', rungs = '';
      for (let y = 30; y <= 238; y += 4) {
        const dx = 24 * Math.sin(y / 22);
        s1 += `${(66 + dx).toFixed(1)},${y} `;
        s2 += `${(66 - dx).toFixed(1)},${y} `;
      }
      cols.forEach((b, k) => {
        const y = 40 + k * 17;
        const dx = 24 * Math.sin(y / 22);
        rungs += `<line ${k === 6 ? 'id="bad1"' : ''} x1="${(66 - dx).toFixed(1)}" y1="${y}" x2="${(66 + dx).toFixed(1)}" y2="${y}" stroke="${MC.BASE_COLOR[b]}" stroke-width="5" stroke-linecap="round"/>`;
      });
      let ticks = '', rna = '';
      for (let k = 0; k < 9; k++) {
        const y = 50 + k * 22;
        const x = 190 + 10 * Math.sin(k);
        ticks += `<line ${k === 4 ? 'id="bad2"' : ''} x1="${x}" y1="${y}" x2="${x + 18}" y2="${y}" stroke="${MC.BASE_COLOR['AUGCAGCUA'[k]]}" stroke-width="5" stroke-linecap="round"/>`;
        rna += `${x},${y} `;
      }
      let beads = '', chain = '';
      for (let k = 0; k < 13; k++) {
        const a = k * 0.95;
        const r = 10 + k * 3.6;
        const x = 318 + r * Math.cos(a);
        const y = 140 + r * Math.sin(a);
        chain += `${x.toFixed(1)},${y.toFixed(1)} `;
        beads += `<circle class="pb" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="var(--co)"/>`;
      }
      const arrow = x => `<path d="M${x} 140 h28 m-8 -7 l8 7 l-8 7" fill="none" stroke="var(--mut)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      const cell = (x, y, r, cls) => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--pan2)" stroke="currentColor" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="currentColor"/></g>`;
      el.innerHTML = `<svg viewBox="0 0 640 290" role="img" aria-label="Chaîne ADN, ARN, protéine, cellule, tissu">
          <polyline points="${s1}" fill="none" stroke="var(--ink)" stroke-width="3"/><polyline points="${s2}" fill="none" stroke="var(--ink)" stroke-width="3"/>${rungs}
          ${arrow(112)}<polyline points="${rna}" fill="none" stroke="var(--ink)" stroke-width="3"/>${ticks}
          ${arrow(240)}<g id="prot"><polyline points="${chain}" fill="none" stroke="var(--mut)" stroke-width="3"/>${beads}</g>
          ${arrow(370)}<g id="cel" style="color:var(--co)">${cell(452, 140, 46, '')}</g>
          ${arrow(504)}<g id="tis" style="color:var(--co)">${[[548, 118], [598, 118], [573, 160]].map(([x, y]) => cell(x, y, 20, 'ok')).join('')}
            ${[[545, 80], [580, 92], [612, 78], [530, 118], [566, 126], [604, 120], [548, 160], [586, 162], [620, 154], [566, 196], [604, 198], [534, 196]].map(([x, y]) => cell(x, y, 16, 'ko')).join('')}</g>
          <circle id="pulse" r="9" fill="var(--acc)" opacity="0"/>
          ${[[66, 'ADN'], [200, 'ARN'], [318, 'Protéine'], [452, 'Cellule'], [578, 'Tissu']].map(([x, t]) => `<text class="lbl2" x="${x}" y="278" text-anchor="middle">${t}</text>`).join('')}
        </svg>
        <div class="ctl"><button class="btn pri" id="cb">Introduire une erreur</button></div>
        <p class="msg" id="cm"></p>`;
      return { el, broken: false };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const ko = $$('#tis .ko', el);
      const ok = $$('#tis .ok', el);
      const msg = $('#cm', el);
      const button = $('#cb', el);
      const normal = () => {
        state.broken = false;
        gsap.set(ko, { opacity: 0, scale: 0 });
        gsap.set(ok, { opacity: 1 });
        $('#bad1', el).setAttribute('stroke', MC.BASE_COLOR.A);
        $('#bad2', el).setAttribute('stroke', MC.BASE_COLOR.C);
        $$('.pb', el).forEach(b => b.setAttribute('fill', 'var(--co)'));
        $('#cel', el).style.color = 'var(--co)';
        $('#tis', el).style.color = 'var(--co)';
        button.textContent = 'Introduire une erreur';
        msg.textContent = 'Tout fonctionne : la cellule se divise seulement quand le corps en a besoin.';
      };
      const breakIt = () => {
        state.broken = true;
        button.textContent = 'Réparer';
        const pulse = $('#pulse', el);
        const t = bag.tl();
        const say = text => () => { msg.textContent = text; };
        t.add(say('Une lettre de l’ADN change…'))
          .add(() => $('#bad1', el).setAttribute('stroke', 'var(--acc)'))
          .fromTo('#bad1', { scale: 2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' })
          .set(pulse, { attr: { cx: 66, cy: 140 }, opacity: 1 })
          .to(pulse, { attr: { cx: 200 }, duration: 0.7, ease: 'power1.inOut' })
          .add(say('…l’ARN recopie l’erreur…'))
          .add(() => $('#bad2', el).setAttribute('stroke', 'var(--acc)'))
          .to(pulse, { attr: { cx: 318 }, duration: 0.7, ease: 'power1.inOut' })
          .add(say('…la protéine est fabriquée de travers…'))
          .add(() => $$('.pb', el).forEach(b => b.setAttribute('fill', 'var(--acc)')))
          .to('#prot', { rotation: 25, svgOrigin: '318 140', duration: 0.12, yoyo: true, repeat: 5 })
          .to(pulse, { attr: { cx: 452 }, duration: 0.7, ease: 'power1.inOut' })
          .add(say('…la cellule ne reçoit plus le bon message…'))
          .add(() => { $('#cel', el).style.color = 'var(--acc)'; })
          .to('#cel', { scale: 1.15, svgOrigin: '452 140', duration: 0.25, yoyo: true, repeat: 3 })
          .to(pulse, { attr: { cx: 578 }, duration: 0.7, ease: 'power1.inOut' })
          .to(pulse, { opacity: 0, duration: 0.2 })
          .add(() => { $('#tis', el).style.color = 'var(--acc)'; })
          .to(ok, { opacity: 0, duration: 0.3 })
          .to(ko, { opacity: 1, scale: 1, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.4, ease: 'back.out(3)' })
          .add(say('…et elle se divise sans s’arrêter : le tissu est envahi.'));
        if (reduce) t.progress(1);
      };
      button.onclick = () => { bag.kill(); if (state.broken) normal(); else breakIt(); };
      normal();
    }
  };

  /* ---------- scene: chapter map ---------- */
  const STOPS = [
    ['atomes', 'Atomes'], ['familles', 'Eau et familles'], ['adn', 'ADN'],
    ['code', 'Gène → protéine'], ['proteines', 'Protéines'], ['mutations', 'Mutations'], ['bilan', 'Bilan']
  ];
  const mapScene = {
    build(el) {
      const points = STOPS.map((_, i) => [60 + i * 86, i % 2 ? 230 : 110]);
      const path = points.map(([x, y], i) => (i ? `S${x - 43},${y} ${x},${y}` : `M${x},${y}`)).join(' ');
      el.innerHTML = `<svg viewBox="0 0 640 330" role="img" aria-label="Carte du chapitre">
          <path id="mp" d="${path}" fill="none" stroke="var(--co)" stroke-width="5" stroke-linecap="round" stroke-dasharray="4 0"/>
          ${points.map(([x, y], i) => `<g class="mn" data-id="${STOPS[i][0]}" style="cursor:pointer" tabindex="0" role="link" aria-label="${STOPS[i][1]}">
            <circle cx="${x}" cy="${y}" r="26" fill="var(--pan2)" stroke="var(--co)" stroke-width="4"/>
            <text x="${x}" y="${y + 6}" text-anchor="middle" class="big" style="font-size:18px">${i + 2}</text>
            <text x="${x}" y="${y + (i % 2 ? 52 : -40)}" text-anchor="middle" class="lbl2" style="font-size:14px">${STOPS[i][1]}</text></g>`).join('')}
        </svg>`;
      $$('.mn', el).forEach(n => {
        n.onclick = () => MC.go(n.dataset.id);
        n.onkeydown = e => { if (e.key === 'Enter') MC.go(n.dataset.id); };
      });
      return { el };
    },
    enter(state, mode, bag) {
      const path = $('#mp', state.el);
      const length = path.getTotalLength();
      const t = bag.tl();
      t.fromTo(path, { attr: { 'stroke-dasharray': `${length} ${length}` }, strokeDashoffset: length }, { strokeDashoffset: 0, duration: reduce ? 0 : 1.8, ease: 'power2.inOut' })
        .fromTo($$('.mn', state.el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, stagger: 0.12, ease: 'back.out(3)' }, 0.2);
    }
  };

  MC.lessons.push({
    id: 'cancer',
    title: 'Le cancer, une maladie des molécules',
    scenes: { zoom: zoomScene, tissue: tissueScene, chain: chainScene, map: mapScene },
    steps: [
      { scene: 'zoom', t: 'Ton corps, vu de très près',
        b: `<p>Ton corps est fait de cellules : environ 30 000 à 37 000 milliards selon les estimations. Chacune est invisible à l’œil nu : la plupart mesurent entre 10 et 30 micromètres, soit quelques centièmes de millimètre.</p>
<p>Au centre de presque chaque cellule se trouve un <b>noyau</b>. Il contient 46 <b>chromosomes</b>, qui sont de très longues molécules d’<b>ADN</b> enroulées sur elles-mêmes. L’ADN ne mesure que 2 nanomètres de large : il en faudrait environ 50 000 côte à côte pour couvrir l’épaisseur d’un cheveu.</p>
<p>Le cancer se joue à cette dernière échelle, celle des molécules. C’est pour ça qu’on commence ici.</p>`,
        y: 'Regarde le zoom, puis touche une étiquette pour revenir à une échelle.',
        k: 'Corps → tissu → cellule → noyau → chromosome → ADN. Le cancer commence à l’échelle de l’ADN.' },
      { scene: 'tissue', mode: { kind: 'balance' }, t: 'Un équilibre permanent',
        b: `<p>Tes cellules ne vivent pas éternellement. Chaque jour, environ 330 milliards d’entre elles meurent et sont remplacées, surtout des cellules du sang et de l’intestin. Ça fait près de 4 millions par seconde.</p>
<p>Ce renouvellement est strictement contrôlé. Une cellule ne se divise que lorsqu’elle reçoit un <b>signal</b> de ses voisines ou du reste du corps. Et une cellule vieille ou abîmée déclenche sa propre destruction : c’est l’<b>apoptose</b>, une mort programmée, propre et sans dégât pour les voisines.</p>
<p>Résultat : le nombre de cellules d’un tissu reste à peu près stable. Une meurt, une autre naît.</p>`,
        y: 'Observe le tissu : chaque cellule qui disparaît est remplacée par la division d’une voisine. Les compteurs restent à égalité.',
        k: 'Division et mort cellulaire s’équilibrent. Le cancer, c’est la rupture de cet équilibre.' },
      { scene: 'tissue', mode: { kind: 'cancer' }, t: 'Quand une cellule n’écoute plus',
        b: `<p>Le cancer est une maladie dans laquelle certaines cellules se multiplient sans contrôle et peuvent se répandre à d’autres parties du corps.</p>
<p>Une cellule cancéreuse a perdu plusieurs freins à la fois. Elle :</p>
<ul><li>se divise <b>sans attendre de signal</b> ;</li><li>ignore les ordres d’arrêt envoyés par ses voisines ;</li><li>échappe à l’apoptose, même quand elle est abîmée ;</li><li>transmet ses défauts à toutes ses cellules filles.</li></ul>
<p>Ses descendantes forment un <b>clone</b> qui grossit et repousse les cellules normales : c’est une <b>tumeur</b>.</p>`,
        y: 'Regarde le clone rouge grandir. Aucune cellule rouge ne meurt, et le total ne cesse de monter.',
        k: 'Une cellule cancéreuse se divise sans permission et ne meurt plus. Ses filles héritent de ses défauts.' },
      { scene: 'chain', t: 'Pourquoi ? Tout part de l’ADN',
        b: `<p>Pourquoi une cellule perd-elle ses freins ? Parce que ses instructions ont changé. Le cancer est une maladie <b>génétique</b> : il vient de changements dans les gènes qui contrôlent la croissance et la division des cellules.</p>
<p>La chaîne est toujours la même. L’<b>ADN</b> porte les recettes. Une copie de travail, l’<b>ARN</b>, sert à fabriquer des <b>protéines</b>. Les protéines font fonctionner la <b>cellule</b>, et les cellules forment les <b>tissus</b>.</p>
<p>Une erreur au tout début de la chaîne, une seule lettre changée dans l’ADN, peut donc se propager jusqu’au tissu entier.</p>`,
        y: 'Introduis une erreur et suis-la de gauche à droite.',
        k: 'ADN → ARN → protéine → cellule → tissu. Pour comprendre le cancer, il faut comprendre chaque maillon.' },
      { scene: 'map', t: 'Le plan du chapitre',
        b: `<p>Ce chapitre remonte toute la chaîne, en partant du plus petit :</p>
<ol><li><b>Atomes et liaisons</b> : de quoi est faite une molécule.</li><li><b>L’eau et les quatre familles</b> de molécules du vivant.</li><li><b>L’ADN</b> : sa structure et sa copie.</li><li><b>Du gène à la protéine</b> : lire et traduire une recette.</li><li><b>Les protéines</b> : comment leur forme fait leur travail.</li><li><b>Les mutations</b> : comment une lettre peut tout changer, avec l’exemple du gène KRAS.</li></ol>
<p>À la fin de chaque leçon, tu dois pouvoir expliquer un maillon de la chaîne avec tes propres mots.</p>`,
        y: 'Touche une étape de la carte pour y aller directement.' }
    ]
  });
})();
