/* Lesson 2 — Atoms and bonds */
(() => {
  const { $, $$, reduce, rand } = MC;

  /* ---------- scene: Bohr-style atom ---------- */
  const ELEMENTS = {
    H: { name: 'Hydrogène', p: 1, n: 0, shells: [1], need: 1 },
    C: { name: 'Carbone', p: 6, n: 6, shells: [2, 4], need: 4 },
    N: { name: 'Azote', p: 7, n: 7, shells: [2, 5], need: 3 },
    O: { name: 'Oxygène', p: 8, n: 8, shells: [2, 6], need: 2 }
  };
  const bohrScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 360" role="img" aria-label="Modèle d’un atome">
          <circle cx="230" cy="180" r="78" fill="none" stroke="var(--line)" stroke-width="2"/>
          <circle cx="230" cy="180" r="140" fill="none" stroke="var(--line)" stroke-width="2"/>
          <g id="nuc"></g><g id="sh1"></g><g id="sh2"></g>
          <text x="420" y="92" class="big" id="bn"></text>
          <text x="420" y="130" class="lbl2" id="bp"></text>
          <text x="420" y="160" class="lbl2" id="be"></text>
          <text x="420" y="200" class="lbl" id="bo"></text>
          <g id="slots" transform="translate(420 220)"></g>
          <text x="420" y="300" class="lbl2" fill="var(--acc)" id="bl" style="fill:var(--acc)"></text>
        </svg>
        <div class="ctl" id="bb">${Object.keys(ELEMENTS).map(k => `<button class="btn" data-k="${k}">${ELEMENTS[k].name}</button>`).join('')}</div>
        <p class="cap">Modèle simplifié : en réalité, les électrons forment des nuages plutôt que des orbites nettes.</p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const show = key => {
        const e = ELEMENTS[key];
        $$('#bb button', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === key)));
        let nucleus = '';
        const total = e.p + e.n;
        for (let i = 0; i < total; i++) {
          const r = total === 1 ? 0 : 5 + 4.2 * Math.sqrt(i);
          const a = i * 2.4;
          nucleus += `<circle cx="${230 + r * Math.cos(a)}" cy="${180 + r * Math.sin(a)}" r="8" fill="${i % 2 === 0 || i >= e.n * 2 ? 'var(--acc)' : '#8b93ad'}" stroke="var(--pan)" stroke-width="1.5"/>`;
        }
        $('#nuc', el).innerHTML = nucleus;
        const ring = (count, radius) => Array.from({ length: count }, (_, i) => {
          const a = (i / count) * Math.PI * 2;
          return `<circle cx="${230 + radius * Math.cos(a)}" cy="${180 + radius * Math.sin(a)}" r="9" fill="var(--co)"/>`;
        }).join('');
        $('#sh1', el).innerHTML = ring(e.shells[0], 78);
        $('#sh2', el).innerHTML = e.shells[1] ? ring(e.shells[1], 140) : '';
        $('#bn', el).textContent = `${e.name} (${key})`;
        $('#bp', el).textContent = `${e.p} proton${e.p > 1 ? 's' : ''} · ${e.n} neutron${e.n > 1 ? 's' : ''}`;
        $('#be', el).textContent = `${e.p} électron${e.p > 1 ? 's' : ''}`;
        const outer = e.shells[e.shells.length - 1];
        const capacity = e.shells.length === 1 ? 2 : 8;
        $('#bo', el).textContent = `Couche externe : ${outer} sur ${capacity}`;
        $('#slots', el).innerHTML = Array.from({ length: capacity }, (_, i) =>
          `<circle cx="${i * 24}" cy="0" r="9" fill="${i < outer ? 'var(--co)' : 'none'}" stroke="${i < outer ? 'var(--co)' : 'var(--acc)'}" stroke-width="2" stroke-dasharray="${i < outer ? '0' : '3 3'}"/>`).join('');
        $('#bl', el).textContent = `Il en manque ${e.need} → ${e.need} liaison${e.need > 1 ? 's' : ''}`;
        bag.kill();
        gsap.fromTo($$('#nuc circle', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, stagger: 0.02, ease: 'back.out(3)' });
        gsap.fromTo($$('#sh1 circle, #sh2 circle', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, delay: 0.3, stagger: 0.05, ease: 'back.out(3)' });
        gsap.fromTo($$('#slots circle', el), { y: 10, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, delay: 0.5 });
        if (!reduce) {
          bag.to('#sh1', { rotation: 360, svgOrigin: '230 180', duration: 6, repeat: -1, ease: 'none' });
          bag.to('#sh2', { rotation: -360, svgOrigin: '230 180', duration: 11, repeat: -1, ease: 'none' });
          bag.to('#nuc', { x: 1.5, y: -1, duration: 0.08, yoyo: true, repeat: -1 });
        }
      };
      $$('#bb button', el).forEach(b => (b.onclick = () => show(b.dataset.k)));
      show('C');
    }
  };

  /* ---------- scene: sharing electrons ---------- */
  const bondScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 340" role="img" aria-label="Formation d’une liaison covalente">
          <g id="hh"><ellipse id="orb" cx="320" cy="150" rx="60" ry="60" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>
            <circle id="h1" cx="160" cy="150" r="16" fill="var(--acc)"/><circle id="h2" cx="480" cy="150" r="16" fill="var(--acc)"/>
            <circle id="e1" r="9" fill="var(--co)"/><circle id="e2" r="9" fill="var(--co)"/>
            <text id="hl1" x="160" y="230" text-anchor="middle" class="lbl2">H</text><text id="hl2" x="480" y="230" text-anchor="middle" class="lbl2">H</text></g>
          <g id="ch4" opacity="0"></g>
          <text id="bt" x="320" y="312" text-anchor="middle" class="lbl2"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="b1">H + H → H₂</button><button class="btn" id="b2">Le carbone : CH₄</button></div>`;
      const pairs = [[320, 60], [410, 180], [320, 300], [230, 180]];
      $('#ch4', el).innerHTML = `<circle cx="320" cy="180" r="30" fill="#4a5068"/><text x="320" y="187" text-anchor="middle" class="lbl2" style="fill:#fff">C</text>` +
        pairs.map(([x, y], i) => {
          const mx = (320 + x) / 2;
          const my = (180 + y) / 2;
          return `<g class="arm"><line x1="320" y1="180" x2="${x}" y2="${y}" stroke="var(--line)" stroke-width="6"/>
            <circle cx="${x}" cy="${y}" r="20" fill="#eef0f4" stroke="#8b93ad" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" class="lbl2" style="fill:#141726">H</text>
            <circle class="pe" cx="${mx - 7}" cy="${my}" r="7" fill="var(--co)"/><circle class="pe" cx="${mx + 7}" cy="${my}" r="7" fill="var(--co)"/></g>`;
        }).join('');
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const atoms = { x1: 160, x2: 480, merge: 0, angle: 0 };
      const place = () => {
        atoms.angle += reduce ? 0 : 0.05;
        const mid = (atoms.x1 + atoms.x2) / 2;
        const own = (x, a) => [x + 50 * Math.cos(a), 150 + 50 * Math.sin(a)];
        const shared = a => [mid + 95 * Math.cos(a), 150 + 48 * Math.sin(a)];
        [[$('#e1', el), atoms.x1, atoms.angle], [$('#e2', el), atoms.x2, atoms.angle + Math.PI]].forEach(([dot, x, a]) => {
          const [ox, oy] = own(x, a);
          const [sx, sy] = shared(a);
          dot.setAttribute('cx', ox + (sx - ox) * atoms.merge);
          dot.setAttribute('cy', oy + (sy - oy) * atoms.merge);
        });
        $('#h1', el).setAttribute('cx', atoms.x1);
        $('#h2', el).setAttribute('cx', atoms.x2);
        $('#hl1', el).setAttribute('x', atoms.x1);
        $('#hl2', el).setAttribute('x', atoms.x2);
        const orb = $('#orb', el);
        orb.setAttribute('cx', mid);
        orb.setAttribute('rx', 60 + (atoms.x2 - atoms.x1) / 2 * atoms.merge * 0.6);
        orb.setAttribute('opacity', atoms.merge);
      };
      bag.tick(place);
      const say = text => () => { $('#bt', el).textContent = text; };
      const playH = () => {
        bag.kill();
        bag.tick(place);
        gsap.set('#hh', { opacity: 1 });
        gsap.set('#ch4', { opacity: 0 });
        Object.assign(atoms, { x1: 160, x2: 480, merge: 0 });
        const t = bag.tl();
        t.add(say('Chaque hydrogène a 1 électron. Il lui en faudrait 2.'))
          .to(atoms, { x1: 280, x2: 360, duration: reduce ? 0 : 1.6, ease: 'power2.inOut', delay: 0.8 })
          .to(atoms, { merge: 1, duration: reduce ? 0 : 1.2, ease: 'power2.inOut' })
          .add(say('Ils partagent leur paire d’électrons : liaison covalente, H₂.'));
      };
      const playC = () => {
        bag.kill();
        const t = bag.tl();
        t.to('#hh', { opacity: 0, duration: 0.3 })
          .set('#ch4', { opacity: 1 })
          .fromTo('#ch4 > circle', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' })
          .fromTo($$('#ch4 .arm', el), { opacity: 0, scale: 0.4, svgOrigin: '320 180' }, { opacity: 1, scale: 1, stagger: 0.25, duration: 0.5, ease: 'back.out(2)' })
          .fromTo($$('#ch4 .pe', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.06, duration: 0.3, ease: 'back.out(4)' })
          .add(say('Le carbone partage 4 paires : 4 liaisons. Sa couche externe est pleine (8).'));
        if (reduce) t.progress(1);
      };
      $('#b1', el).onclick = playH;
      $('#b2', el).onclick = playC;
      playH();
    }
  };

  /* ---------- scene: polarity of water ---------- */
  const polarScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 340" role="img" aria-label="Molécule d’eau polaire">
          <defs><radialGradient id="cloud"><stop offset="0" stop-color="var(--co)" stop-opacity=".55"/><stop offset="1" stop-color="var(--co)" stop-opacity="0"/></radialGradient></defs>
          <ellipse id="cl" cx="320" cy="200" rx="150" ry="110" fill="url(#cloud)"/>
          <line x1="320" y1="150" x2="220" y2="230" stroke="var(--line)" stroke-width="10"/><line x1="320" y1="150" x2="420" y2="230" stroke="var(--line)" stroke-width="10"/>
          <circle cx="320" cy="150" r="54" fill="#e03131"/><text x="320" y="158" text-anchor="middle" class="big" style="fill:#fff">O</text>
          <circle cx="220" cy="230" r="32" fill="#eef0f4" stroke="#8b93ad" stroke-width="2"/><text x="220" y="238" text-anchor="middle" class="big" style="fill:#141726">H</text>
          <circle cx="420" cy="230" r="32" fill="#eef0f4" stroke="#8b93ad" stroke-width="2"/><text x="420" y="238" text-anchor="middle" class="big" style="fill:#141726">H</text>
          <g id="dl" opacity="0"><text x="320" y="72" text-anchor="middle" class="big" style="fill:var(--acc)">δ−</text>
            <text x="180" y="296" text-anchor="middle" class="big" style="fill:var(--co)">δ+</text><text x="460" y="296" text-anchor="middle" class="big" style="fill:var(--co)">δ+</text></g>
          <text x="320" y="330" text-anchor="middle" class="lbl" id="pt"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="pr">Rejouer</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const play = () => {
        bag.kill();
        const t = bag.tl();
        t.set('#cl', { attr: { cx: 320, cy: 210, rx: 160, ry: 100 } })
          .set('#dl', { opacity: 0 })
          .add(() => { $('#pt', el).textContent = 'Les électrons de liaison…'; })
          .to('#cl', { attr: { cy: 150, rx: 95, ry: 85 }, duration: reduce ? 0 : 2, ease: 'power2.inOut', delay: 0.6 })
          .add(() => { $('#pt', el).textContent = '…passent plus de temps près de l’oxygène.'; })
          .to('#dl', { opacity: 1, duration: 0.6 })
          .fromTo($$('#dl text', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.2, ease: 'back.out(3)', duration: 0.5 }, '<')
          .to('#cl', { attr: { rx: 105, ry: 92 }, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      };
      $('#pr', el).onclick = play;
      play();
    }
  };

  /* ---------- scene: hydrogen bonds in water ---------- */
  const hbondScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Molécules d’eau et liaisons hydrogène"><g id="hb"></g><g id="hm"></g></svg>
        <div style="margin-top:10px">
          <div class="cap">Solidité d’une liaison (ordre de grandeur)</div>
          <div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:6px 10px;align-items:center;margin-top:6px;font-size:15px">
            <span>Covalente</span><span style="height:16px;border-radius:8px;background:var(--co)" id="bar1"></span>
            <span>Hydrogène</span><span style="height:16px;border-radius:8px;background:var(--acc)" id="bar2"></span>
          </div>
        </div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const molecules = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          molecules.push({ x: 60 + c * 104 + (r % 2) * 40, y: 60 + r * 90, a: rand(0, 6.28), vx: rand(-0.4, 0.4), vy: rand(-0.4, 0.4), va: rand(-0.02, 0.02) });
        }
      }
      $('#hm', el).innerHTML = molecules.map(() =>
        `<g><circle r="15" fill="#e03131"/><circle class="ha" r="9" fill="#eef0f4" stroke="#8b93ad"/><circle class="hb2" r="9" fill="#eef0f4" stroke="#8b93ad"/></g>`).join('');
      const groups = $$('#hm > g', el);
      const lines = $('#hb', el);
      const hPos = m => [52, -52].map(d => {
        const a = m.a + (d * Math.PI) / 180;
        return [m.x + 22 * Math.cos(a), m.y + 22 * Math.sin(a)];
      });
      const step = () => {
        let svg = '';
        molecules.forEach((m, i) => {
          if (!reduce) {
            m.vx += rand(-0.08, 0.08); m.vy += rand(-0.08, 0.08); m.va += rand(-0.004, 0.004);
            m.vx *= 0.96; m.vy *= 0.96; m.va *= 0.97;
            m.x = Math.min(620, Math.max(20, m.x + m.vx));
            m.y = Math.min(280, Math.max(20, m.y + m.vy));
            m.a += m.va;
          }
          const [h1, h2] = hPos(m);
          const g = groups[i];
          g.firstChild.setAttribute('cx', m.x); g.firstChild.setAttribute('cy', m.y);
          g.children[1].setAttribute('cx', h1[0]); g.children[1].setAttribute('cy', h1[1]);
          g.children[2].setAttribute('cx', h2[0]); g.children[2].setAttribute('cy', h2[1]);
          molecules.forEach((o, j) => {
            if (i === j) return;
            [h1, h2].forEach(([hx, hy]) => {
              const d = Math.hypot(o.x - hx, o.y - hy);
              if (d < 62) svg += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${o.x.toFixed(1)}" y2="${o.y.toFixed(1)}" stroke="var(--co)" stroke-width="2.5" stroke-dasharray="4 4" opacity="${(1 - d / 62).toFixed(2)}"/>`;
            });
          });
        });
        lines.innerHTML = svg;
      };
      step();
      bag.tick(step);
      gsap.fromTo('#bar1', { width: '0%' }, { width: '100%', duration: 1, ease: 'power2.out' });
      gsap.fromTo('#bar2', { width: '0%' }, { width: '5%', duration: 1, delay: 0.4, ease: 'power2.out' });
    }
  };

  /* ---------- scene: melting DNA ---------- */
  const meltScene = {
    build(el) {
      const seq = 'ATGGCTGGTGGC'.split('');
      const X = i => 40 + i * 44;
      let pairs = '';
      seq.forEach((b, i) => {
        const c = MC.COMP[b];
        const x = X(i);
        const n = b === 'G' || b === 'C' ? 3 : 2;
        let hb = '';
        for (let k = 0; k < n; k++) {
          const dx = (k - (n - 1) / 2) * 6;
          hb += `<line x1="${x + dx}" y1="106" x2="${x + dx}" y2="124" stroke="var(--mut)" stroke-width="2" stroke-dasharray="2 2"/>`;
        }
        pairs += `<g class="pair"><g class="up"><circle cx="${x}" cy="70" r="6" fill="var(--ink)"/><line x1="${x}" y1="76" x2="${x}" y2="104" stroke="${MC.BASE_COLOR[b]}" stroke-width="9" stroke-linecap="round"/><text class="lbl" x="${x}" y="54" text-anchor="middle">${b}</text></g>
          <g class="hbs">${hb}</g>
          <g class="dn"><circle cx="${x}" cy="160" r="6" fill="var(--ink)"/><line x1="${x}" y1="126" x2="${x}" y2="154" stroke="${MC.BASE_COLOR[c]}" stroke-width="9" stroke-linecap="round"/><text class="lbl" x="${x}" y="190" text-anchor="middle">${c}</text></g></g>`;
      });
      el.innerHTML = `<svg viewBox="0 0 640 240" role="img" aria-label="Deux brins d’ADN reliés par des liaisons hydrogène">
          <path id="bt1" fill="none" stroke="var(--ink)" stroke-width="4"/><path id="bt2" fill="none" stroke="var(--ink)" stroke-width="4"/>
          ${pairs}
          <text class="lbl" x="560" y="74">covalentes</text><text class="lbl" x="560" y="119">hydrogène</text><text class="lbl" x="560" y="164">covalentes</text>
        </svg>
        <div class="ctl"><label for="temp" class="f">Température : <b id="tv"></b></label>
          <input type="range" id="temp" min="20" max="100" value="37" style="flex:1 1 220px;accent-color:var(--acc);height:44px"></div>
        <div style="height:10px;border-radius:5px;background:linear-gradient(90deg,var(--C),var(--acc))" aria-hidden="true"></div>
        <p class="msg" id="tm"></p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const range = $('#temp', el);
      const pairs = $$('.pair', el);
      let jitter = [];
      const draw = () => {
        const T = +range.value;
        const hold = Math.max(0, Math.min(1, (92 - T) / 22));
        const shake = reduce ? 0 : (T - 15) / 30;
        const apart = (1 - hold) * 34;
        let top = '';
        let bottom = '';
        pairs.forEach((p, i) => {
          jitter[i] = jitter[i] || [0, 0];
          jitter[i][0] = jitter[i][0] * 0.7 + rand(-shake, shake);
          jitter[i][1] = jitter[i][1] * 0.7 + rand(-shake, shake);
          const up = -apart + jitter[i][0];
          const dn = apart + jitter[i][1];
          p.children[0].setAttribute('transform', `translate(0 ${up.toFixed(2)})`);
          p.children[2].setAttribute('transform', `translate(0 ${dn.toFixed(2)})`);
          p.children[1].setAttribute('opacity', hold.toFixed(2));
          const x = 40 + i * 44;
          top += `${i ? 'L' : 'M'}${x},${(70 + up).toFixed(1)} `;
          bottom += `${i ? 'L' : 'M'}${x},${(160 + dn).toFixed(1)} `;
        });
        $('#bt1', el).setAttribute('d', top);
        $('#bt2', el).setAttribute('d', bottom);
      };
      const label = () => {
        const T = +range.value;
        $('#tv', el).textContent = `${T} °C${T === 37 ? ' (ton corps)' : ''}`;
        $('#tm', el).textContent = T < 70
          ? 'Les brins restent collés : les molécules s’agitent, mais des milliers de liaisons hydrogène tiennent ensemble.'
          : T < 90
            ? 'L’agitation devient forte : les liaisons hydrogène commencent à lâcher…'
            : 'Brins séparés ! Les liaisons covalentes de chaque brin n’ont pas bougé.';
      };
      range.oninput = label;
      label();
      bag.tick(draw);
    }
  };

  MC.lessons.push({
    id: 'atomes',
    title: 'Atomes et liaisons',
    scenes: { bohr: bohrScene, bond: bondScene, mol3d: MC.molScene(), polar: polarScene, hbond: hbondScene, melt: meltScene },
    steps: [
      { scene: 'bohr', t: 'Qu’est-ce qu’un atome ?',
        b: `<p>Tout ce qui t’entoure, toi compris, est fait d’<b>atomes</b>. Un atome mesure environ un dixième de milliardième de mètre.</p>
<p>Il a deux parties :</p><ul><li>un <b>noyau</b> minuscule au centre, fait de <b>protons</b> (charge +) et de <b>neutrons</b> (sans charge) ;</li><li>des <b>électrons</b> (charge −) qui se déplacent autour, rangés en <b>couches</b>.</li></ul>
<p>Le nombre de protons définit l’élément : 1 pour l’hydrogène, 6 pour le carbone, 7 pour l’azote, 8 pour l’oxygène. Un atome neutre a autant d’électrons que de protons.</p>
<p>La règle qui va tout expliquer : la première couche est pleine avec 2 électrons, la suivante avec 8. Un atome dont la couche externe n’est pas pleine cherche à la compléter en <b>partageant</b> des électrons avec d’autres atomes.</p>`,
        y: 'Change d’atome et compte les places vides sur la couche externe.',
        k: 'Électrons manquants sur la couche externe = nombre de liaisons : H 1, O 2, N 3, C 4.' },
      { scene: 'bond', t: 'La liaison covalente : partager pour compléter',
        b: `<p>Deux atomes d’hydrogène ont chacun 1 électron, alors qu’il leur en faudrait 2. Solution : ils mettent leurs électrons en commun. Les deux électrons tournent désormais autour des deux noyaux à la fois. C’est une <b>liaison covalente</b> : une paire d’électrons partagée.</p>
<p>Le carbone a 4 électrons externes et il lui en manque 4. Il forme donc 4 liaisons, par exemple avec 4 hydrogènes : c’est le méthane, CH₄.</p>
<p>Deux atomes peuvent aussi partager deux paires : c’est une <b>liaison double</b>, fréquente dans l’ADN et les protéines.</p>
<p>Ces liaisons sont <b>solides</b>. À la température du corps, elles ne cassent pas toutes seules : il faut une réaction chimique, souvent aidée par une enzyme. Elles forment la charpente de toutes les molécules du vivant.</p>`,
        y: 'Lance l’animation H + H, puis celle du carbone.',
        k: 'Liaison covalente = paire d’électrons partagée. Solide : c’est la charpente des molécules.' },
      { scene: 'mol3d', t: 'Les molécules ont une forme en 3D',
        mode: { mols: [['Méthane', 'methane'], ['Eau', 'eau'], ['Glucose', 'glucose']],
          notes: { methane: 'CH₄ : 4 liaisons qui pointent vers les coins d’un tétraèdre.', eau: 'H₂O : la molécule est coudée (environ 104°), pas droite. Ça compte pour l’étape suivante.', glucose: 'C₆H₁₂O₆ : un anneau de 5 carbones et 1 oxygène. Le sucre principal de tes cellules.' } },
        b: `<p>Les liaisons ne partent pas dans n’importe quelle direction. Les paires d’électrons se repoussent et s’écartent au maximum. Autour d’un carbone à 4 liaisons, elles pointent vers les coins d’un <b>tétraèdre</b>, avec des angles d’environ 109°.</p>
<p>Conséquence capitale : chaque molécule a une <b>forme 3D</b> précise. En biologie, la forme compte autant que la composition. Deux molécules se reconnaissent parce que leurs formes s’emboîtent, comme une clé dans une serrure.</p>
<p>Code couleur : carbone gris foncé, hydrogène blanc, oxygène rouge, azote bleu, phosphore orange.</p>`,
        y: 'Fais tourner le méthane, l’eau et le glucose. Compare leurs formes.',
        k: 'Les liaisons ont des directions fixes : chaque molécule a une forme, et la forme décide de ce qu’elle peut faire.' },
      { scene: 'polar', t: 'La polarité : l’oxygène tire les électrons',
        b: `<p>Dans une liaison, les électrons ne sont pas toujours partagés équitablement. L’oxygène les attire beaucoup plus fort que l’hydrogène. Dans l’eau, les électrons passent donc plus de temps près de l’oxygène.</p>
<p>Résultat : l’oxygène porte une petite charge négative (notée δ−) et les hydrogènes une petite charge positive (δ+). On dit que la molécule est <b>polaire</b>, comme un minuscule aimant à deux pôles.</p>
<p>L’azote fait la même chose. Or l’oxygène et l’azote sont partout dans l’ADN et les protéines : ces petites charges vont servir de « velcro » moléculaire.</p>`,
        y: 'Regarde le nuage d’électrons glisser vers l’oxygène.',
        k: 'O et N attirent les électrons : ils deviennent légèrement négatifs, les H voisins légèrement positifs.' },
      { scene: 'hbond', t: 'La liaison hydrogène : un aimant faible',
        b: `<p>Un hydrogène δ+ d’une molécule est attiré par un oxygène ou un azote δ− d’une autre molécule. Cette attraction s’appelle une <b>liaison hydrogène</b> (les pointillés).</p>
<p>Elle est plus de 20 fois plus faible qu’une liaison covalente. Dans l’eau liquide, les molécules bougent sans arrêt : ces liaisons se font et se défont en permanence.</p>
<p>Leur faiblesse est leur force. Une seule ne tient presque rien, mais des milliers ensemble tiennent solidement, et on peut quand même les ouvrir sans rien casser. C’est exactement ce dont l’ADN a besoin : ses deux brins sont collés par des liaisons hydrogène.</p>`,
        y: 'Observe les pointillés apparaître et disparaître quand les molécules d’eau se croisent.',
        k: 'Liaison hydrogène = attraction entre δ+ et δ−. Faible et réversible, elle colle les deux brins de l’ADN.' },
      { scene: 'melt', t: 'Expérience : chauffer l’ADN',
        b: `<p>Voici un petit morceau d’ADN. Chaque brin est une chaîne d’atomes reliés par des liaisons covalentes. Entre les deux brins, les bases se tiennent par des liaisons hydrogène : 2 entre A et T, 3 entre G et C.</p>
<p>Quand on chauffe, les molécules s’agitent de plus en plus. Vers 90 à 95 °C, l’agitation suffit à rompre les liaisons hydrogène : les brins se séparent. Les liaisons covalentes, elles, tiennent.</p>
<p>Ce n’est pas qu’une expérience d’école : les tests PCR commencent exactement ainsi, vers 95 °C. Et dans la cellule, des enzymes ouvrent l’ADN localement, sans chaleur, pour le lire ou le copier.</p>`,
        y: 'Monte doucement la température et regarde à quel moment les brins lâchent.',
        k: 'Chaleur → agitation → les liaisons hydrogène cèdent en premier, les liaisons covalentes restent.' }
    ]
  });
})();
