/* Lesson 3 — Water and the four families of molecules */
(() => {
  const { $, $$, reduce, rand } = MC;

  /* ---------- scene: a cell is mostly water ---------- */
  const cellScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 340" role="img" aria-label="Composition d’une cellule">
          <defs><clipPath id="cc"><circle cx="190" cy="170" r="140"/></clipPath></defs>
          <circle cx="190" cy="170" r="140" fill="var(--pan2)"/>
          <g clip-path="url(#cc)"><path id="wv" fill="var(--water)"/></g>
          <circle cx="190" cy="170" r="140" fill="none" stroke="#d98aa8" stroke-width="6"/>
          <text id="wp" x="190" y="186" text-anchor="middle" class="big" style="font-size:44px">0 %</text>
          <text x="190" y="218" text-anchor="middle" class="lbl2">d’eau</text>
          <g id="fams">${[['Protéines', 'var(--co)'], ['Acides nucléiques', 'var(--G)'], ['Lipides', 'var(--C)'], ['Glucides', 'var(--T)'], ['Ions et petites molécules', 'var(--mut)']]
            .map(([n, c], i) => `<g class="fm"><circle cx="390" cy="${70 + i * 52}" r="14" fill="${c}"/><text x="414" y="${76 + i * 52}" class="lbl2">${n}</text></g>`).join('')}</g>
          <text x="390" y="34" class="lbl">Les 30 % restants</text>
        </svg>
        <div class="ctl"><button class="btn pri" id="wr">Rejouer</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const water = { level: 0, phase: 0 };
      const draw = () => {
        water.phase += reduce ? 0 : 0.06;
        const top = 310 - water.level * 2.8;
        let d = `M40,${top}`;
        for (let x = 40; x <= 340; x += 10) d += ` L${x},${(top + 6 * Math.sin(x / 22 + water.phase)).toFixed(1)}`;
        $('#wv', el).setAttribute('d', `${d} L340,320 L40,320 Z`);
        $('#wp', el).textContent = `${Math.round(water.level)} %`;
      };
      const play = () => {
        bag.kill();
        bag.tick(draw);
        water.level = 0;
        const t = bag.tl();
        t.to(water, { level: 70, duration: reduce ? 0 : 2.4, ease: 'power2.out', delay: 0.3 })
          .fromTo($$('.fm', el), { opacity: 0, x: 30 }, { opacity: 1, x: 0, stagger: 0.15, duration: 0.5, ease: 'back.out(2)' });
      };
      $('#wr', el).onclick = play;
      play();
    }
  };

  /* ---------- scene: hydrophobic effect ---------- */
  const oilScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 320" role="img" aria-label="Particules hydrophiles et hydrophobes dans l’eau">
          <rect x="10" y="10" width="620" height="300" rx="18" fill="var(--water)"/>
          <g id="op"></g>
        </svg>
        <div class="ctl"><button class="btn pri" id="om">Mélanger</button>
          <span class="cap" style="margin:0"><span style="color:var(--C)">●</span> hydrophile · <span style="color:var(--T)">●</span> hydrophobe</span></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const parts = Array.from({ length: 44 }, (_, i) => ({ oil: i % 2 === 0, x: 0, y: 0 }));
      $('#op', el).innerHTML = parts.map(p => `<circle r="${p.oil ? 11 : 8}" fill="${p.oil ? 'var(--T)' : 'var(--C)'}"/>`).join('');
      const dots = $$('#op circle', el);
      const shake = () => parts.forEach(p => { p.x = rand(30, 610); p.y = rand(30, 290); });
      const step = () => {
        const oils = parts.filter(p => p.oil);
        parts.forEach((p, i) => {
          if (!reduce) {
            p.x += rand(-1.6, 1.6);
            p.y += rand(-1.6, 1.6);
            if (p.oil) {
              const near = oils.filter(o => o !== p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 4);
              near.forEach(o => {
                const d = Math.hypot(o.x - p.x, o.y - p.y) || 1;
                const pull = d > 23 ? 0.012 : -0.05;
                p.x += (o.x - p.x) * pull;
                p.y += (o.y - p.y) * pull;
              });
            }
          }
          p.x = Math.min(615, Math.max(25, p.x));
          p.y = Math.min(295, Math.max(25, p.y));
          dots[i].setAttribute('cx', p.x.toFixed(1));
          dots[i].setAttribute('cy', p.y.toFixed(1));
        });
      };
      shake();
      bag.tick(step);
      $('#om', el).onclick = () => {
        shake();
        gsap.fromTo(dots, { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, stagger: 0.005, ease: 'back.out(3)' });
      };
    }
  };

  /* ---------- scene: condensation and hydrolysis ---------- */
  const polymerScene = {
    build(el) {
      const hex = (x, y) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => `${(x + 26 * Math.cos(k * Math.PI / 3)).toFixed(1)},${(y + 26 * Math.sin(k * Math.PI / 3)).toFixed(1)}`).join(' ')}" fill="var(--T)" stroke="var(--pan2)" stroke-width="3"/>`;
      el.innerHTML = `<svg viewBox="0 0 640 260" role="img" aria-label="Monomères qui s’assemblent en polymère">
          ${Array.from({ length: 6 }, (_, i) => `<g class="mo">${hex(70 + i * 100, 150)}</g>`).join('')}
          ${Array.from({ length: 5 }, (_, i) => `<g class="w" opacity="0"><circle cx="${120 + i * 100}" cy="150" r="12" fill="#e03131"/><circle cx="${110 + i * 100}" cy="140" r="7" fill="#eef0f4" stroke="#8b93ad"/><circle cx="${130 + i * 100}" cy="140" r="7" fill="#eef0f4" stroke="#8b93ad"/></g>`).join('')}
          <text id="pl" x="320" y="240" text-anchor="middle" class="lbl2"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="pj">Assembler</button><button class="btn" id="ps">Découper</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const monomers = $$('.mo', el);
      const waters = $$('.w', el);
      const label = text => () => { $('#pl', el).textContent = text; };
      const reset = () => {
        gsap.set(monomers, { x: 0 });
        gsap.set(waters, { opacity: 0, x: 0, y: 0 });
      };
      const join = () => {
        bag.kill();
        reset();
        const t = bag.tl();
        t.add(label('Condensation : chaque jonction libère une molécule d’eau.'));
        monomers.forEach((m, i) => {
          if (!i) return;
          t.to(monomers.slice(i), { x: `-=${48}`, duration: reduce ? 0 : 0.45, ease: 'power2.inOut' })
            .set(waters[i - 1], { opacity: 1, x: -(i * 48) + 24 })
            .fromTo(waters[i - 1], { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(3)' })
            .to(waters[i - 1], { y: -110, opacity: 0, duration: 0.8, ease: 'power1.in' }, '>-0.05');
        });
        t.add(label('Un polymère : 6 briques, 5 molécules d’eau libérées.'));
      };
      const split = () => {
        bag.kill();
        const t = bag.tl();
        gsap.set(monomers, { x: i => -i * 48 });
        t.add(label('Hydrolyse : une molécule d’eau entre à chaque jonction et coupe la chaîne.'));
        waters.forEach((w, i) => {
          t.set(w, { x: -((i + 1) * 48) + 24, y: -110, opacity: 0, scale: 1 })
            .to(w, { y: 0, opacity: 1, duration: 0.5, ease: 'power1.out' })
            .to(w, { scale: 0, transformOrigin: '50% 50%', duration: 0.2 })
            .to(monomers.slice(i + 1), { x: `+=${48}`, duration: reduce ? 0 : 0.35, ease: 'back.out(2)' });
        });
      };
      $('#pj', el).onclick = join;
      $('#ps', el).onclick = split;
      join();
    }
  };

  /* ---------- scene: phospholipids self-assemble ---------- */
  const membraneScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 340" role="img" aria-label="Phospholipides qui forment une membrane">
          <rect x="10" y="10" width="620" height="320" rx="18" fill="var(--water)"/>
          <g id="lp">${Array.from({ length: 44 }, () => `<g class="lip"><path d="M-4 6 C-6 20 -2 30 -5 42 M4 6 C6 20 2 30 5 42" fill="none" stroke="var(--T)" stroke-width="4" stroke-linecap="round"/><circle r="9" fill="var(--C)"/></g>`).join('')}</g>
        </svg>
        <div class="ctl"><button class="btn" id="ms">Disperser</button><button class="btn pri" id="mb">Former une bicouche</button><button class="btn" id="mc">Refermer en cellule</button></div>
        <p class="cap"><span style="color:var(--C)">●</span> tête hydrophile · <span style="color:var(--T)">〰</span> queues hydrophobes</p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const lips = $$('.lip', state.el);
      const half = lips.length / 2;
      /* Each lipid keeps its own position; the head (local 0,0) is the rotation centre. */
      const poses = lips.map(() => ({ x: rand(40, 600), y: rand(40, 300), r: rand(0, 360) }));
      const apply = i => lips[i].setAttribute('transform', `translate(${poses[i].x.toFixed(1)} ${poses[i].y.toFixed(1)}) rotate(${poses[i].r.toFixed(1)})`);
      lips.forEach((_, i) => apply(i));
      const to = (positions, duration = 1.6) => {
        lips.forEach((l, i) => {
          const [x, y, r] = positions(i);
          gsap.killTweensOf(poses[i]);
          gsap.to(poses[i], { x, y, r, duration: reduce ? 0 : duration, delay: reduce ? 0 : i * 0.015, ease: 'power3.inOut', onUpdate: () => apply(i) });
        });
      };
      const scatter = () => to(() => [rand(40, 600), rand(40, 300), rand(0, 360)], 1);
      const bilayer = () => to(i => {
        const top = i < half;
        const k = top ? i : i - half;
        return [32 + k * 26.5, top ? 128 : 220, top ? 0 : 180];
      });
      const cellShape = () => to(i => {
        const top = i < half;
        const k = top ? i : i - half;
        const a = (k / half) * Math.PI * 2;
        const r = top ? 150 : 60;
        return [320 + r * Math.cos(a), 170 + r * Math.sin(a), (a * 180) / Math.PI + (top ? 90 : -90)];
      });
      $('#ms', state.el).onclick = scatter;
      $('#mb', state.el).onclick = bilayer;
      $('#mc', state.el).onclick = cellShape;
      bag.later(bilayer, 700);
    }
  };

  /* ---------- scene: the four families ---------- */
  const FAMS = [
    { n: 'Glucides', u: 'sucres simples → amidon, glycogène', r: 'Le carburant de la cellule, et une réserve d’énergie.',
      c: 'Beaucoup de cellules cancéreuses consomment énormément de glucose : c’est ce que révèle le TEP-scan.', col: 'var(--T)' },
    { n: 'Lipides', u: 'acides gras → membranes', r: 'Ils forment la membrane de chaque cellule et stockent de l’énergie.',
      c: 'Pour se diviser sans arrêt, une cellule cancéreuse doit fabriquer sans cesse de la membrane neuve.', col: 'var(--C)' },
    { n: 'Protéines', u: '20 acides aminés → protéine', r: 'Les ouvrières : elles construisent, transportent, transmettent des signaux et accélèrent les réactions.',
      c: 'Une protéine déréglée exécute les mauvais ordres. La plupart des médicaments ciblés visent une protéine précise.', col: 'var(--co)' },
    { n: 'Acides nucléiques', u: 'nucléotides → ADN, ARN', r: 'Le manuel d’instructions (ADN) et ses copies de travail (ARN).',
      c: 'C’est là que le cancer prend racine : des erreurs, les mutations, s’accumulent dans l’ADN.', col: 'var(--G)' }
  ];
  const famScene = {
    build(el) {
      el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">${FAMS.map((f, i) =>
        `<button class="fc" data-i="${i}" aria-pressed="false" style="text-align:left;padding:14px;border-radius:14px;border:2px solid transparent;background:var(--pan2);color:var(--ink)">
          <span style="display:block;width:38px;height:38px;border-radius:50%;background:${f.col};margin-bottom:8px"></span>
          <b class="f" style="font-size:19px">${f.n}</b><span style="display:block;font-size:14px;color:var(--mut)">${f.u}</span></button>`).join('')}</div>
        <div id="fd" style="margin-top:12px;padding:14px;border-radius:14px;background:var(--pan2)"></div>`;
      return { el };
    },
    enter(state) {
      const el = state.el;
      const cards = $$('.fc', el);
      const choose = i => {
        cards.forEach(c => {
          const on = +c.dataset.i === i;
          c.setAttribute('aria-pressed', String(on));
          c.style.borderColor = on ? 'var(--co)' : 'transparent';
        });
        $('#fd', el).innerHTML = `<p style="margin:0 0 6px"><b>${FAMS[i].n}</b> — ${FAMS[i].r}</p><p style="margin:0"><b style="color:var(--acc)">Lien avec le cancer :</b> ${FAMS[i].c}</p>`;
        gsap.fromTo('#fd', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 });
      };
      cards.forEach(c => (c.onclick = () => choose(+c.dataset.i)));
      gsap.fromTo(cards, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'back.out(2)' });
      choose(3);
    }
  };

  MC.lessons.push({
    id: 'familles',
    title: 'L’eau et les quatre familles',
    scenes: { cell: cellScene, oil: oilScene, polymer: polymerScene, mol3d: MC.molScene(), membrane: membraneScene, fam: famScene },
    steps: [
      { scene: 'cell', t: 'Une cellule, c’est surtout de l’eau',
        b: `<p>Avant les grandes molécules, il y a l’eau. Elle représente environ 70 % de la masse d’une cellule, et toute la chimie de la vie se passe dans l’eau.</p>
<p>Le reste, environ 30 %, est fait surtout de quatre familles de grandes molécules : les <b>protéines</b> (la part la plus importante), les <b>acides nucléiques</b> (ADN et ARN), les <b>lipides</b> et les <b>glucides</b>. S’y ajoutent des ions, comme le sodium ou le potassium, et de petites molécules.</p>
<p>Ces familles sont presque toutes construites sur une charpente de carbone, avec les atomes de la leçon précédente.</p>`,
        y: 'Regarde la cellule se remplir.',
        k: 'Une cellule : environ 70 % d’eau. Le reste : quatre familles de molécules, bâties sur le carbone.' },
      { scene: 'oil', t: 'Ce qui aime l’eau, et ce qui la fuit',
        b: `<p>Grâce à sa polarité, l’eau attire tout ce qui est chargé ou polaire : sel, sucre, ions… Ces molécules se dissolvent. On les dit <b>hydrophiles</b>, « qui aiment l’eau ».</p>
<p>Les molécules sans charge, faites surtout de carbone et d’hydrogène comme l’huile, ne peuvent pas former de liaisons hydrogène avec l’eau. Elles sont <b>hydrophobes</b>, « qui craignent l’eau ». Les molécules d’eau préfèrent rester entre elles et les poussent à se regrouper.</p>
<p>C’est l’<b>effet hydrophobe</b>. Il paraît anodin, mais il explique deux choses essentielles : pourquoi les membranes se forment toutes seules, et pourquoi les protéines se replient.</p>`,
        y: 'Appuie sur « Mélanger » et regarde les gouttes orange se regrouper.',
        k: 'Hydrophile : se mélange à l’eau. Hydrophobe : fuit l’eau et se regroupe. Ce tri spontané construit les membranes et replie les protéines.' },
      { scene: 'polymer', t: 'Petites briques, longues chaînes',
        b: `<p>Les grandes molécules du vivant sont des <b>polymères</b> : de longues chaînes faites de petites briques répétées, les <b>monomères</b>.</p>
<p>Pour accrocher deux briques, la cellule retire une molécule d’eau à la jonction : c’est une <b>condensation</b>. Pour les séparer, elle en remet une : c’est une <b>hydrolyse</b>. La digestion, par exemple, est une longue série d’hydrolyses.</p>
<ul><li>sucres simples → glucides complexes (amidon, glycogène) ;</li><li>acides aminés → protéines ;</li><li>nucléotides → ADN et ARN.</li></ul>
<p>Les lipides font exception : ce ne sont pas de vraies chaînes répétées, mais des assemblages plus petits.</p>`,
        y: 'Assemble la chaîne et regarde partir les molécules d’eau. Puis découpe-la.',
        k: 'Monomère + monomère → polymère + eau. Le vivant fabrique ses grandes molécules avec quelques types de briques.' },
      { scene: 'mol3d', t: 'Glucides et lipides : énergie et frontières',
        mode: { mols: [['Glucose', 'glucose'], ['Acide gras', 'palmitique']],
          notes: { glucose: 'Ses nombreux groupes OH le rendent très hydrophile : il se dissout dans le sang.', palmitique: 'Acide palmitique : 16 carbones. Une petite tête polaire (les oxygènes rouges), une longue queue qui fuit l’eau.' } },
        b: `<p>Le <b>glucose</b> est le carburant principal des cellules. En le décomposant, elles fabriquent de l’ATP, la molécule qui sert de « monnaie d’énergie ». Le corps stocke le glucose en longues chaînes : le glycogène.</p>
<p>Beaucoup de cellules cancéreuses consomment énormément de glucose. Les médecins s’en servent : le <b>TEP-scan</b> injecte un sucre légèrement radioactif, qui s’accumule là où les cellules en consomment le plus, et révèle ainsi certaines tumeurs.</p>
<p>Un <b>acide gras</b> est une longue chaîne de carbones et d’hydrogènes : hydrophobe sur presque toute sa longueur, avec une petite tête polaire au bout. C’est la base des lipides.</p>`,
        y: 'Compare le glucose, couvert d’oxygènes rouges, et l’acide gras, presque uniquement fait de C et de H.',
        k: 'Glucose = carburant, très hydrophile. Acide gras = longue queue hydrophobe.' },
      { scene: 'membrane', t: 'La membrane se construit toute seule',
        b: `<p>Les lipides des membranes, les <b>phospholipides</b>, ont une tête hydrophile et deux queues hydrophobes. Dans l’eau, ils s’arrangent spontanément : têtes vers l’eau, queues cachées au milieu. Ils forment une <b>bicouche</b>, qui se referme sur elle-même.</p>
<p>C’est la membrane, l’enveloppe de chaque cellule. Elle laisse passer certaines molécules et en bloque d’autres. Des protéines plantées dedans servent de portes et d’antennes pour recevoir des signaux.</p>
<p>Lien avec le cancer : pour se diviser sans arrêt, une cellule cancéreuse doit fabriquer en permanence de la membrane neuve, donc beaucoup de lipides.</p>`,
        y: 'Forme la bicouche, puis referme-la en cellule. Disperse et recommence.',
        k: 'Têtes dehors, queues dedans : la membrane s’assemble seule grâce à l’effet hydrophobe.' },
      { scene: 'fam', t: 'Les quatre familles face au cancer',
        b: `<p>Récapitulons. Les glucides fournissent l’énergie, les lipides forment les membranes. Mais pour le cancer, deux familles jouent les premiers rôles :</p>
<ul><li>les <b>acides nucléiques</b> portent les instructions : c’est là qu’apparaissent les erreurs ;</li><li>les <b>protéines</b> exécutent ces instructions : ce sont elles qui, déréglées, font proliférer la cellule. La plupart des médicaments ciblés visent une protéine précise.</li></ul>
<p>Les prochaines leçons leur sont consacrées.</p>`,
        y: 'Touche chaque famille pour voir son rôle et son lien avec le cancer.',
        k: 'Acides nucléiques = instructions. Protéines = ouvrières. Le cancer naît d’erreurs dans les premières et agit à travers les secondes.' }
    ]
  });
})();
