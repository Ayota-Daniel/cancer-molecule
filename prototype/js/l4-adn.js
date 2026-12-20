/* Lesson 4 — DNA */
(() => {
  const { $, $$, reduce, rand, COMP, BASE_COLOR } = MC;
  const PURINE = { A: true, G: true };

  /* ---------- scene: pairing puzzle ---------- */
  const SEQ = 'ATGACTGA'.split('');
  const X0 = 60;
  const DX = 74;
  const LONG = 98;
  const SHORT = 62;
  const piece = (base, x, yStart, down) => {
    const length = PURINE[base] ? LONG : SHORT;
    const y = down ? yStart : yStart - length;
    const bonds = base === 'G' || base === 'C' ? 3 : 2;
    const endY = down ? y + length : y;
    const dots = Array.from({ length: bonds }, (_, k) => `<circle cx="${x - 12 + (k * 24) / (bonds - 1)}" cy="${endY}" r="4.5" fill="var(--pan2)"/>`).join('');
    const ring = (cx, cy) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => `${(cx + 9 * Math.cos(k * Math.PI / 3 + Math.PI / 6)).toFixed(1)},${(cy + 9 * Math.sin(k * Math.PI / 3 + Math.PI / 6)).toFixed(1)}`).join(' ')}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="2"/>`;
    const mid = y + length / 2;
    const rings = PURINE[base] ? ring(x, mid - 10) + ring(x, mid + 8) : ring(x, mid);
    return `<g class="pc" data-b="${base}"><rect x="${x - 22}" y="${y}" width="44" height="${length}" rx="9" fill="${BASE_COLOR[base]}"/>${rings}${dots}
      <text x="${x}" y="${down ? y - 6 : y + length + 18}" text-anchor="middle" class="lbl2">${base}</text></g>`;
  };
  const pairingScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Appariement des bases">
          <line x1="30" y1="40" x2="610" y2="40" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
          <line x1="30" y1="250" x2="610" y2="250" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/>
          <text x="14" y="45" class="lbl">5′</text><text x="616" y="45" class="lbl">3′</text>
          <text x="14" y="255" class="lbl">3′</text><text x="616" y="255" class="lbl">5′</text>
          ${SEQ.map((b, i) => piece(b, X0 + i * DX, 66, true)).join('')}
          <g id="hbs"></g><g id="bot"></g>
          ${SEQ.map((_, i) => `<rect class="slot" x="${X0 + i * DX - 22}" y="160" width="44" height="66" rx="9" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`).join('')}
        </svg>
        <div class="ctl">${['A', 'T', 'G', 'C'].map(b => `<button class="btn" data-b="${b}" style="background:${BASE_COLOR[b]};color:#fff;border:0;width:56px;font-size:20px">${b}</button>`).join('')}
          <button class="btn" id="pu">Annuler</button><button class="btn" id="pv">Solution</button></div>
        <p class="msg" id="pm"></p>`;
      return { el, filled: [] };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const slots = $$('.slot', el);
      const msg = $('#pm', el);
      const draw = () => {
        $('#bot', el).innerHTML = state.filled.map((b, i) => piece(b, X0 + i * DX, 244, false)).join('');
        $('#hbs', el).innerHTML = state.filled.map((b, i) => {
          const top = SEQ[i];
          const n = top === 'G' || top === 'C' ? 3 : 2;
          const yTop = 66 + (PURINE[top] ? LONG : SHORT);
          const yBot = 244 - (PURINE[b] ? LONG : SHORT);
          return Array.from({ length: n }, (_, k) => {
            const x = X0 + i * DX - 12 + (k * 24) / (n - 1);
            return `<line x1="${x}" y1="${yTop}" x2="${x}" y2="${yBot}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="3 3"/>`;
          }).join('');
        }).join('');
        slots.forEach((s, i) => {
          s.style.display = i < state.filled.length ? 'none' : '';
          s.setAttribute('stroke', i === state.filled.length ? 'var(--co)' : 'var(--line)');
        });
      };
      const add = base => {
        const i = state.filled.length;
        if (i >= SEQ.length) return;
        const want = COMP[SEQ[i]];
        if (base === want) {
          state.filled.push(base);
          draw();
          const fresh = $$('#bot .pc', el)[i];
          gsap.fromTo(fresh, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: reduce ? 0 : 0.5, ease: 'back.out(2)' });
          gsap.fromTo($$('#hbs line', el).slice(-(base === 'G' || base === 'C' ? 3 : 2)), { opacity: 0 }, { opacity: 1, delay: 0.4, stagger: 0.1 });
          msg.textContent = state.filled.length === SEQ.length
            ? 'Brin complet ! Chaque paire a la même longueur totale : une grande pièce (purine) en face d’une petite (pyrimidine).'
            : `Oui : ${SEQ[i]} s’apparie avec ${base} par ${base === 'G' || base === 'C' ? 3 : 2} liaisons hydrogène.`;
        } else {
          const ghost = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          ghost.innerHTML = piece(base, X0 + i * DX, 244, false);
          $('svg', el).appendChild(ghost);
          const why = PURINE[base] === PURINE[SEQ[i]]
            ? `${base} et ${SEQ[i]} sont deux ${PURINE[base] ? 'grandes purines : elles ne tiennent pas en face' : 'petites pyrimidines : elles ne se touchent pas'}.`
            : `les liaisons hydrogène de ${base} ne s’alignent pas avec celles de ${SEQ[i]}.`;
          msg.textContent = `Ça ne colle pas : ${why} En face de ${SEQ[i]}, il faut ${want}.`;
          gsap.timeline({ onComplete: () => ghost.remove() })
            .fromTo(ghost, { y: 90, opacity: 0 }, { y: 0, opacity: 0.9, duration: 0.35 })
            .to(ghost, { x: 6, duration: 0.05, yoyo: true, repeat: 5 })
            .to(ghost, { y: 90, opacity: 0, duration: 0.35 });
        }
      };
      $$('.ctl button[data-b]', el).forEach(b => (b.onclick = () => add(b.dataset.b)));
      $('#pu', el).onclick = () => { state.filled.pop(); draw(); msg.textContent = ''; };
      $('#pv', el).onclick = () => { state.filled = SEQ.map(b => COMP[b]); draw(); msg.textContent = 'Voici le brin complémentaire, lu de 3′ vers 5′.'; };
      draw();
      gsap.fromTo($$('svg > .pc', el), { y: -40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'back.out(2)' });
      msg.textContent = 'Le brin du haut est le début du gène KRAS. Construis celui du bas.';
    }
  };

  /* ---------- scene: 3D double helix ---------- */
  const helixScene = {
    build(el, lessonBag) {
      el.innerHTML = `<div class="holder"></div>
        <div class="ctl"><button class="btn" id="hs">Vue de côté</button><button class="btn" id="ht">Vue de dessus</button><button class="btn" id="hp" aria-pressed="false">Pause</button></div>
        <div class="figs"><div><b>2 nm</b><span>de diamètre</span></div><div><b>≈ 10,5</b><span>paires de bases par tour</span></div><div><b>≈ 3,4 nm</b><span>par tour</span></div></div>
        <p class="cap">Modèle simplifié dessiné à l’échelle : rampe sucre-phosphate en bleu, phosphates en orange, bases colorées. Fais glisser pour tourner.</p>`;
      const viewer = MC.Viewer3D($('.holder', el));
      if (viewer) lessonBag.add(() => viewer.dispose());
      return { el, viewer, built: false };
    },
    enter(state) {
      const { el, viewer } = state;
      if (!viewer) return;
      if (!state.built) {
        MC.buildHelix(viewer, 'ATGACTGAATATAAACTTGTG');
        state.built = true;
      }
      viewer.start();
      const distance = viewer.camera.position.length();
      $('#hs', el).onclick = () => gsap.to(viewer.camera.position, { x: 0, y: 0, z: distance, duration: 1.2, ease: 'power2.inOut' });
      $('#ht', el).onclick = () => gsap.to(viewer.camera.position, { x: 0, y: distance, z: 0.01, duration: 1.2, ease: 'power2.inOut' });
      $('#hp', el).onclick = () => {
        viewer.controls.autoRotate = !viewer.controls.autoRotate;
        $('#hp', el).setAttribute('aria-pressed', String(!viewer.controls.autoRotate));
      };
    },
    leave(state) {
      if (state.viewer) state.viewer.stop();
    }
  };

  /* ---------- scene: DNA packing ---------- */
  const PACK = [
    { name: 'ADN nu', draw: () => {
      let d = 'M20,170';
      for (let x = 20; x <= 620; x += 10) d += ` L${x},${(170 + 18 * Math.sin(x / 14)).toFixed(1)}`;
      return `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="4"/><text x="320" y="250" text-anchor="middle" class="lbl2">2 nm d’épaisseur</text>`;
    } },
    { name: 'Nucléosomes', draw: () => {
      let beads = '';
      let link = 'M10,170';
      for (let i = 0; i < 6; i++) {
        const x = 70 + i * 100;
        beads += `<circle cx="${x}" cy="170" r="28" fill="#f4a261"/><ellipse cx="${x}" cy="170" rx="31" ry="31" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="150 45"/>`;
        link += ` L${x - 30},${170 + (i % 2 ? 20 : -20)} M${x + 30},170`;
      }
      return `<path d="${link} L630,170" fill="none" stroke="var(--ink)" stroke-width="4"/>${beads}<text x="320" y="250" text-anchor="middle" class="lbl2">L’ADN enroulé autour des histones : un collier de perles</text>`;
    } },
    { name: 'Fibre', draw: () => {
      let beads = '';
      for (let i = 0; i < 26; i++) {
        const x = 50 + i * 21.5;
        const y = 170 + (i % 2 ? 22 : -22) + 6 * Math.sin(i);
        beads += `<circle cx="${x}" cy="${y}" r="20" fill="#f4a261" stroke="var(--ink)" stroke-width="3"/>`;
      }
      return `${beads}<text x="320" y="250" text-anchor="middle" class="lbl2">Les perles se serrent en une fibre épaisse</text>`;
    } },
    { name: 'Chromosome', draw: () => `<g stroke="var(--G)" stroke-width="46" stroke-linecap="round"><line x1="270" y1="60" x2="370" y2="280"/><line x1="370" y1="60" x2="270" y2="280"/></g>
        <circle cx="320" cy="170" r="16" fill="var(--acc)"/>
        <text x="460" y="120" class="lbl2">2 copies identiques</text><text x="460" y="142" class="lbl">(chromatides)</text>
        <text x="460" y="200" class="lbl2" style="fill:var(--acc)">centromère</text>` }
  ];
  const packScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Niveaux d’enroulement de l’ADN">${PACK.map((p, i) => `<g class="pk" opacity="${i ? 0 : 1}">${p.draw()}</g>`).join('')}</svg>
        <div class="ctl" id="kb">${PACK.map((p, i) => `<button class="btn" data-i="${i}">${p.name}</button>`).join('')}</div>
        <div class="figs"><div><b>≈ 2 m</b><span>d’ADN par cellule</span></div><div><b>46</b><span>chromosomes</span></div><div><b>≈ 6 µm</b><span>de noyau</span></div></div>`;
      return { el, index: 0 };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const panels = $$('.pk', el);
      const show = (to, t = bag.tl()) => {
        const from = state.index;
        t.to(panels[from], { opacity: 0, scale: 0.85, svgOrigin: '320 170', duration: reduce ? 0 : 0.5 })
          .fromTo(panels[to], { opacity: 0, scale: 1.25, svgOrigin: '320 170' }, { opacity: 1, scale: 1, duration: reduce ? 0 : 0.6, ease: 'power2.out' })
          .fromTo(panels[to].children, { opacity: 0 }, { opacity: 1, stagger: 0.03, duration: 0.3 }, '<');
        state.index = to;
        $$('#kb button', el).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === to)));
        return t;
      };
      $$('#kb button', el).forEach(b => (b.onclick = () => {
        bag.kill();
        panels.forEach((p, i) => gsap.set(p, { opacity: i === state.index ? 1 : 0, scale: 1 }));
        show(+b.dataset.i);
      }));
      panels.forEach((p, i) => gsap.set(p, { opacity: i ? 0 : 1, scale: 1 }));
      state.index = 0;
      const t = bag.tl({ delay: 0.8 });
      for (let i = 1; i < PACK.length; i++) {
        show(i, t);
        t.to({}, { duration: 1.4 });
      }
    }
  };

  /* ---------- scene: replication fork ---------- */
  const replicationScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Fourche de réplication"><g id="rf"></g>
          <text x="20" y="30" class="lbl">copié</text><text x="620" y="30" text-anchor="end" class="lbl">pas encore copié</text></svg>
        <div class="figs"><div><b id="rc">0</b><span>bases copiées</span></div><div><b id="re">0</b><span>erreurs corrigées</span></div><div><b>&lt; 1</b><span>erreur par milliard après relecture</span></div></div>
        <p class="cap">Brins anciens en noir, brins neufs en bleu. Une erreur apparaît en rouge, puis elle est corrigée.</p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const N = 30;
      const xs = Array.from({ length: N }, (_, i) => 20 + i * 20.7);
      let seq = Array.from({ length: N }, () => 'ATGC'[Math.floor(rand(0, 4))]);
      let fork = 0;
      let copied = 0;
      let fixed = 0;
      const errors = {};
      const lerp = (a, b, t) => a + (b - a) * t;
      const draw = () => {
        if (!reduce) fork += 0.9;
        if (fork > 700) {
          fork = 0;
          seq = seq.map(() => 'ATGC'[Math.floor(rand(0, 4))]);
          Object.keys(errors).forEach(k => delete errors[k]);
        }
        const rows = { oldTop: [], newTop: [], newBot: [], oldBot: [] };
        let rungs = '';
        xs.forEach((x, i) => {
          const t = Math.max(0, Math.min(1, (fork - x) / 60));
          const yOldTop = lerp(140, 70, t);
          const yOldBot = lerp(160, 230, t);
          rows.oldTop.push(`${x},${yOldTop.toFixed(1)}`);
          rows.oldBot.push(`${x},${yOldBot.toFixed(1)}`);
          const b = seq[i];
          if (t < 0.15) {
            rungs += `<line x1="${x}" y1="${yOldTop}" x2="${x}" y2="${yOldBot}" stroke="${BASE_COLOR[b]}" stroke-width="5"/>`;
          } else if (t > 0.8) {
            if (t > 0.8 && !(i in errors)) {
              errors[i] = Math.random() < 0.1 ? 'bad' : 'ok';
              copied++;
              if (errors[i] === 'bad') {
                bag.later(() => { errors[i] = 'ok'; fixed++; $('#re', el).textContent = fixed; }, reduce ? 0 : 700);
              }
            }
            const bad = errors[i] === 'bad';
            rows.newTop.push(`${x},90`);
            rows.newBot.push(`${x},210`);
            rungs += `<line x1="${x}" y1="70" x2="${x}" y2="90" stroke="${BASE_COLOR[b]}" stroke-width="5"/>
              <line x1="${x}" y1="210" x2="${x}" y2="230" stroke="${BASE_COLOR[COMP[b]]}" stroke-width="5"/>
              ${bad ? `<circle cx="${x}" cy="88" r="9" fill="var(--acc)"/>` : ''}`;
          }
        });
        const forkX = Math.min(Math.max(fork, 20), 640);
        $('#rf', el).innerHTML = `${rungs}
          <polyline points="${rows.oldTop.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="4"/>
          <polyline points="${rows.oldBot.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="4"/>
          ${rows.newTop.length > 1 ? `<polyline points="${rows.newTop.join(' ')}" fill="none" stroke="var(--co)" stroke-width="4"/>` : ''}
          ${rows.newBot.length > 1 ? `<polyline points="${rows.newBot.join(' ')}" fill="none" stroke="var(--co)" stroke-width="4"/>` : ''}
          <path d="M${forkX - 34},150 l40,-26 l0,52 z" fill="var(--acc)" opacity=".85"/><text x="${forkX - 10}" y="200" class="lbl" text-anchor="middle">hélicase</text>
          <ellipse cx="${forkX - 70}" cy="80" rx="24" ry="17" fill="var(--co)" opacity=".35"/><ellipse cx="${forkX - 70}" cy="220" rx="24" ry="17" fill="var(--co)" opacity=".35"/>
          <text x="${forkX - 70}" y="${50}" class="lbl" text-anchor="middle">polymérase</text>`;
        $('#rc', el).textContent = copied;
      };
      bag.tick(draw);
    }
  };

  MC.lessons.push({
    id: 'adn',
    title: 'L’ADN',
    scenes: { mol3d: MC.molScene(), pairing: pairingScene, helix: helixScene, pack: packScene, repl: replicationScene },
    steps: [
      { scene: 'mol3d', t: 'La brique de l’ADN : le nucléotide',
        mode: { mols: [['Nucléotide', 'dAMP']],
          groups: [['Tout', '', ''], ['Phosphate', 'phosphate', '#f08c00'], ['Sucre', 'sucre', '#e8b400'], ['Base', 'base', '#7a4cc2']],
          notes: { dAMP: 'Un nucléotide entier : la désoxyadénosine monophosphate.' },
          groupNotes: { '': 'Un nucléotide entier : la désoxyadénosine monophosphate.', phosphate: 'Le phosphate porte des charges négatives : l’ADN est une molécule chargée négativement.', sucre: 'Le désoxyribose : un anneau de 4 carbones et 1 oxygène, plus un 5ᵉ carbone qui le relie au phosphate.', base: 'Ici l’adénine (A). Ses azotes et ses oxygènes forment les liaisons hydrogène avec la base d’en face.' } },
        b: `<p>L’ADN est un polymère. Sa brique, le <b>nucléotide</b>, a trois parties reliées par des liaisons covalentes :</p>
<ul><li>un <b>phosphate</b>, avec l’atome de phosphore en orange ;</li><li>un <b>sucre</b> à 5 carbones, le désoxyribose (le « D » de ADN) ;</li><li>une <b>base</b> riche en azote (bleu) : c’est elle qui porte l’information.</li></ul>
<p>Les nucléotides s’enchaînent en accrochant le phosphate de l’un au sucre du suivant. On obtient une longue rampe sucre-phosphate, avec une base qui dépasse à chaque marche.</p>
<p>Les carbones du sucre sont numérotés de 1′ à 5′ (« un prime » à « cinq prime »). Un brin a donc un sens : il va de son extrémité 5′ à son extrémité 3′.</p>`,
        y: 'Isole le phosphate, le sucre, puis la base.',
        k: 'Nucléotide = phosphate + sucre + base. La rampe est faite de sucres et de phosphates ; l’information est dans les bases.' },
      { scene: 'mol3d', t: 'Quatre bases, deux familles',
        mode: { mols: [['A', 'adenine'], ['G', 'guanine'], ['T', 'thymine'], ['C', 'cytosine']],
          notes: { adenine: 'Adénine (A) : une purine, deux anneaux soudés. S’apparie avec T.', guanine: 'Guanine (G) : une purine, deux anneaux. S’apparie avec C.', thymine: 'Thymine (T) : une pyrimidine, un seul anneau, avec un groupe CH₃.', cytosine: 'Cytosine (C) : une pyrimidine, un seul anneau.' } },
        b: `<p>Il existe quatre bases dans l’ADN : <b>adénine (A)</b>, <b>guanine (G)</b>, <b>thymine (T)</b> et <b>cytosine (C)</b>.</p>
<p>Elles forment deux familles :</p><ul><li>les <b>purines</b>, A et G : grandes, avec deux anneaux soudés ;</li><li>les <b>pyrimidines</b>, T et C : plus petites, avec un seul anneau.</li></ul>
<p>Une grande est toujours en face d’une petite : chaque paire a donc presque la même largeur. C’est pour ça que la double hélice garde un diamètre constant d’environ 2 nanomètres.</p>
<p>Dans l’ARN, la thymine est remplacée par l’<b>uracile (U)</b>, presque identique.</p>`,
        y: 'Compare A et G (deux anneaux) avec T et C (un anneau).',
        k: 'Purines (A, G) : 2 anneaux. Pyrimidines (T, C) : 1 anneau. Toujours une purine en face d’une pyrimidine.' },
      { scene: 'pairing', t: 'A avec T, G avec C',
        b: `<p>Dans la double hélice, les bases des deux brins se font face et s’apparient toujours de la même façon : <b>A avec T</b> (2 liaisons hydrogène), <b>G avec C</b> (3 liaisons hydrogène). C’est la règle de <b>complémentarité</b>.</p>
<p>Ce n’est pas une convention : les atomes δ+ et δ− ne s’alignent que pour ces deux paires. A en face de C, par exemple, ne colle pas.</p>
<p>Les deux brins vont aussi en sens inverse : l’un de 5′ vers 3′, l’autre de 3′ vers 5′. On dit qu’ils sont <b>antiparallèles</b>.</p>
<p>Conséquence géniale : un brin suffit pour reconstruire l’autre. C’est le principe de la copie de l’ADN.</p>`,
        y: 'Complète le brin du bas. Remarque la taille des pièces : une grande en face d’une petite.',
        k: 'A–T (2 liaisons), G–C (3 liaisons). Les deux brins sont complémentaires et antiparallèles.' },
      { scene: 'helix', t: 'La double hélice en 3D',
        b: `<p>Les deux brins s’enroulent l’un autour de l’autre en une <b>double hélice</b>. Sa structure a été décrite en 1953 par James Watson et Francis Crick, en s’appuyant notamment sur les images de diffraction aux rayons X obtenues par Rosalind Franklin.</p>
<p>Quelques mesures : environ 2 nanomètres de diamètre et un tour complet tous les 10,5 paires de bases environ, soit à peu près 3,4 nanomètres.</p>
<p>La rampe sucre-phosphate est à l’extérieur, au contact de l’eau. Les bases sont à l’intérieur, empilées comme les marches d’un escalier en colimaçon. Les deux sillons de l’hélice, un grand et un petit, permettent à certaines protéines de « lire » les bases sans ouvrir l’ADN.</p>`,
        y: 'Fais tourner l’hélice. Passe en vue de dessus pour voir l’escalier en colimaçon.',
        k: 'Rampe sucre-phosphate dehors, bases dedans. 2 nm de large, un tour tous les 10,5 paires environ.' },
      { scene: 'pack', t: '2 mètres d’ADN dans un noyau',
        b: `<p>Mis bout à bout, les 46 chromosomes d’une cellule font environ 2 mètres d’ADN. Et tout ça tient dans un noyau de quelques micromètres.</p>
<p>Le secret : l’enroulement. L’ADN fait environ deux tours autour de petites bobines de protéines, les <b>histones</b>. Chaque bobine enroulée forme un <b>nucléosome</b> : on dirait un collier de perles. Les perles se resserrent en une fibre, qui se replie encore.</p>
<p>Juste avant la division, chaque chromosome est condensé au maximum : c’est la forme en X qu’on voit au microscope, deux copies identiques collées au centre.</p>
<p>Ce rangement n’est pas qu’une question de place. Un gène très enroulé est difficile à lire : la cellule ouvre ou ferme ces zones pour allumer ou éteindre des gènes.</p>`,
        y: 'Fais défiler les niveaux d’enroulement.',
        k: 'ADN → nucléosomes → fibre → chromosome. L’enroulement range l’ADN et contrôle quels gènes sont lisibles.' },
      { scene: 'repl', t: 'Copier l’ADN avant chaque division',
        b: `<p>Avant de se diviser, une cellule doit copier tout son ADN : environ 6 milliards de bases, puisqu’elle a deux exemplaires de 3 milliards.</p>
<p>Une enzyme, l’<b>hélicase</b>, ouvre la double hélice comme une fermeture éclair. Des <b>ADN polymérases</b> lisent chaque brin et ajoutent en face la base complémentaire. On obtient deux doubles hélices identiques, chacune avec un brin ancien et un brin neuf.</p>
<p>La polymérase se relit au fur et à mesure et corrige ses erreurs, puis d’autres systèmes repassent derrière. Résultat : moins d’une erreur par milliard de bases copiées.</p>
<p>Moins d’une sur un milliard, mais sur 6 milliards de bases, il peut quand même rester quelques erreurs à chaque division. Multiplie par le nombre énorme de divisions au cours d’une vie : c’est l’une des sources des mutations, donc du cancer.</p>`,
        y: 'Observe la fourche avancer. Les erreurs en rouge sont repérées puis corrigées.',
        k: 'L’hélicase ouvre, la polymérase copie et se relit. Très fiable, mais pas parfait.' }
    ]
  });
})();
