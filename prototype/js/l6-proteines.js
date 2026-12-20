/* Lesson 6 — Proteins: shape makes function */
(() => {
  const { $, $$, reduce, rand } = MC;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- scene: linking amino acids ---------- */
  const SIDE = [
    { n: 'Met', len: 34, col: 'var(--T)' }, { n: 'Gly', len: 6, col: 'var(--mut)' }, { n: 'Ala', len: 14, col: 'var(--T)' },
    { n: 'Lys', len: 42, col: 'var(--C)' }, { n: 'Val', len: 22, col: 'var(--T)' }, { n: 'Asp', len: 24, col: 'var(--acc)' }
  ];
  const peptideScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Acides aminés reliés par des liaisons peptidiques">
          ${SIDE.map((s, i) => `<g class="aa"><line x1="${60 + i * 104}" y1="150" x2="${60 + i * 104}" y2="${150 - 16 - s.len}" stroke="${s.col}" stroke-width="10" stroke-linecap="round"/>
            <circle cx="${60 + i * 104}" cy="${150 - 22 - s.len}" r="9" fill="${s.col}"/>
            <rect x="${60 + i * 104 - 26}" y="138" width="52" height="24" rx="12" fill="var(--co)"/>
            <text x="${60 + i * 104 - 18}" y="155" class="lbl" style="fill:#fff">N</text><text x="${60 + i * 104 + 12}" y="155" class="lbl" style="fill:#fff">C</text>
            <text x="${60 + i * 104}" y="196" text-anchor="middle" class="lbl2">${s.n}</text></g>`).join('')}
          ${SIDE.slice(1).map((_, i) => `<g class="wt" opacity="0"><circle cx="${112 + i * 104}" cy="150" r="11" fill="#e03131"/><circle cx="${103 + i * 104}" cy="141" r="6" fill="#eef0f4" stroke="#8b93ad"/><circle cx="${121 + i * 104}" cy="141" r="6" fill="#eef0f4" stroke="#8b93ad"/></g>`).join('')}
          <text id="nt" x="20" y="260" class="lbl2" opacity="0" style="fill:var(--co)">N-terminal</text>
          <text id="ct" x="620" y="260" text-anchor="end" class="lbl2" opacity="0" style="fill:var(--co)">C-terminal</text>
          <text id="ptl" x="320" y="290" text-anchor="middle" class="lbl"></text>
        </svg>
        <div class="ctl"><button class="btn pri" id="pl">Relier</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const aas = $$('.aa', el);
      const waters = $$('.wt', el);
      const play = () => {
        bag.kill();
        gsap.set(aas, { x: 0 });
        gsap.set(waters, { opacity: 0, x: 0, y: 0 });
        gsap.set(['#nt', '#ct'], { opacity: 0 });
        const t = bag.tl({ delay: 0.3 });
        aas.forEach((a, i) => {
          if (!i) return;
          const shift = -i * 48;
          t.to(aas.slice(i), { x: `-=48`, duration: reduce ? 0 : 0.4, ease: 'power2.inOut' })
            .set(waters[i - 1], { opacity: 1, x: shift + 24 })
            .to(waters[i - 1], { y: -120, opacity: 0, duration: 0.7, ease: 'power1.in' }, '>-0.05');
        });
        t.to(aas, { x: `+=${(5 * 48) / 2}`, duration: 0.6, ease: 'power2.out' })
          .to(['#nt', '#ct'], { opacity: 1, duration: 0.4 })
          .add(() => { $('#ptl', el).textContent = 'Une chaîne de 6 acides aminés : 5 liaisons peptidiques, 5 molécules d’eau libérées.'; });
      };
      $('#pl', el).onclick = play;
      play();
    }
  };

  /* ---------- scene: folding in 3D ---------- */
  const foldScene = {
    build(el, lessonBag) {
      el.innerHTML = `<div class="holder"></div>
        <div class="ctl" id="fb"><button class="btn" data-s="line">Étirée</button><button class="btn" data-s="helix">Hélice</button><button class="btn" data-s="globule">Repliée</button></div>
        <p class="cap"><span style="color:var(--T)">●</span> acide aminé hydrophobe · <span style="color:var(--C)">●</span> hydrophile. Modèle simplifié, une bille par acide aminé.</p>`;
      const viewer = MC.Viewer3D($('.holder', el));
      if (viewer) lessonBag.add(() => viewer.dispose());
      return { el, viewer, chain: null };
    },
    enter(state, mode) {
      const { el, viewer } = state;
      if (!viewer) return;
      if (!state.chain) state.chain = MC.buildChain(viewer, 'PHPPHHPHPPHHPHPPHPHHPPHPHPPHHP');
      viewer.start();
      const go = shape => {
        state.chain.morph(shape);
        $$('#fb button', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === shape)));
      };
      $$('#fb button', el).forEach(b => (b.onclick = () => go(b.dataset.s)));
      setTimeout(() => go(mode.shape), 400);
    },
    leave(state) {
      if (state.viewer) state.viewer.stop();
    }
  };

  /* ---------- scene: an enzyme at work ---------- */
  const enzymeScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Enzyme et substrat">
          <path id="enz" d="M200 250 C120 250 110 120 190 80 C240 55 300 70 330 110 L300 140 L340 170 L330 190 C320 250 260 250 200 250 Z" fill="var(--co)"/>
          <text x="210" y="200" class="lbl2" style="fill:#fff">enzyme</text>
          <g id="sub"><circle cx="0" cy="-14" r="16" fill="var(--T)"/><circle cx="0" cy="16" r="16" fill="var(--A)"/><line x1="0" y1="-2" x2="0" y2="4" stroke="var(--ink)" stroke-width="5"/></g>
          <text x="560" y="40" text-anchor="end" class="lbl2">réactions : <tspan id="en">0</tspan></text>
          <text id="el2" x="320" y="290" text-anchor="middle" class="lbl"></text>
        </svg>
        <div class="ctl"><button class="btn" id="eb" aria-pressed="false">Déformer la poche (mutation)</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      let count = 0;
      let broken = false;
      const sub = $('#sub', el);
      const parts = sub.children;
      const pocketOk = 'M200 250 C120 250 110 120 190 80 C240 55 300 70 330 110 L300 140 L340 170 L330 190 C320 250 260 250 200 250 Z';
      const pocketBad = 'M200 250 C120 250 110 120 190 80 C240 55 300 70 330 110 L345 140 L345 170 L330 190 C320 250 260 250 200 250 Z';
      const cycle = () => {
        const t = bag.tl({ onComplete: cycle });
        gsap.set(sub, { x: 600, y: 140, rotation: 0, opacity: 1 });
        gsap.set(parts, { x: 0, y: 0, opacity: 1 });
        t.to(sub, { x: 360, y: 155, duration: reduce ? 0 : 1.1, ease: 'power2.out' });
        if (broken) {
          t.add(() => { $('#el2', el).textContent = 'La poche est déformée : le substrat ne rentre plus.'; })
            .to(sub, { x: 400, duration: 0.25, ease: 'power2.out' })
            .to(sub, { x: 372, duration: 0.25, yoyo: true, repeat: 2 })
            .to(sub, { x: 640, y: 60, opacity: 0, duration: 0.8 });
        } else {
          t.to(sub, { x: 322, duration: 0.35, ease: 'back.out(2)' })
            .add(() => { $('#el2', el).textContent = 'Le substrat se loge dans le site actif…'; })
            .to('#enz', { scaleY: 0.94, scaleX: 1.03, svgOrigin: '230 160', duration: 0.2, yoyo: true, repeat: 1 })
            .add(() => { count++; $('#en', el).textContent = count; $('#el2', el).textContent = '…il est coupé en deux produits, qui repartent.'; })
            .to(parts[0], { x: 260, y: -120, opacity: 0, duration: 0.9, ease: 'power1.in' })
            .to(parts[1], { x: 260, y: 110, opacity: 0, duration: 0.9, ease: 'power1.in' }, '<')
            .to(parts[2], { opacity: 0, duration: 0.2 }, '<');
        }
      };
      $('#eb', el).onclick = () => {
        broken = !broken;
        $('#eb', el).setAttribute('aria-pressed', String(broken));
        gsap.to('#enz', { attr: { d: broken ? pocketBad : pocketOk }, duration: 0.6, ease: 'elastic.out(1,0.5)' });
      };
      cycle();
    }
  };

  /* ---------- scene: signalling relay (shared with lesson 7) ---------- */
  MC.cascadeScene = () => ({
    build(el) {
      const nodes = [['KRAS', 200], ['RAF', 300], ['MEK', 390], ['ERK', 480]];
      el.innerHTML = `<svg viewBox="0 0 640 330" role="img" aria-label="Relais de signalisation KRAS">
          <rect x="70" y="20" width="36" height="290" rx="10" fill="#f4a261" opacity=".55"/>
          <text x="88" y="324" text-anchor="middle" class="lbl">membrane</text>
          <text x="24" y="60" class="lbl">dehors</text>
          <path id="rc" d="M60 150 h60 v40 h-60 z" fill="var(--G)"/><text x="90" y="215" text-anchor="middle" class="lbl">récepteur</text>
          <circle id="gf" cx="-30" cy="170" r="14" fill="#f2c200"/>
          ${nodes.map(([n, x], i) => `<line x1="${i ? nodes[i - 1][1] + 32 : 122}" y1="170" x2="${x - 32}" y2="170" stroke="var(--line)" stroke-width="4"/>`).join('')}
          <line x1="512" y1="170" x2="548" y2="170" stroke="var(--line)" stroke-width="4"/>
          ${nodes.map(([n, x]) => `<g class="nd" data-n="${n}"><circle cx="${x}" cy="170" r="32" fill="var(--pan2)" stroke="var(--mut)" stroke-width="3"/><text x="${x}" y="176" text-anchor="middle" class="lbl2">${n}</text></g>`).join('')}
          <text id="kt" x="200" y="228" text-anchor="middle" class="lbl2">GDP · OFF</text>
          <g id="gap" opacity="0"><ellipse cx="0" cy="0" rx="24" ry="16" fill="var(--A)"/><text y="5" text-anchor="middle" class="lbl" style="fill:#fff">GAP</text></g>
          <path d="M640 40 A150 150 0 0 0 640 300" fill="#c9b8f0" opacity=".6"/><text x="600" y="160" text-anchor="middle" class="lbl2">noyau</text>
          <text id="nd2" x="600" y="185" text-anchor="middle" class="lbl2" style="fill:var(--acc)"></text>
          <circle id="pz" r="9" fill="#f2c200" opacity="0"/>
        </svg>
        <div class="ctl"><button class="btn pri" id="cs">Envoyer un facteur de croissance</button></div>
        <div class="figs"><div><b id="c1">0</b><span>signaux reçus</span></div><div><b id="c2">0</b><span>ordres « divise-toi »</span></div><div><b id="c3">—</b><span>état de KRAS</span></div></div>
        <p class="msg" id="cm2"></p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const stuck = mode.stuck;
      const nodes = $$('.nd', el);
      let signals = 0;
      let orders = 0;
      const setNode = (node, on) => {
        const c = node.querySelector('circle');
        c.setAttribute('fill', on ? (stuck && node.dataset.n === 'KRAS' ? 'var(--acc)' : 'var(--co)') : 'var(--pan2)');
        c.setAttribute('stroke', on ? 'var(--co)' : 'var(--mut)');
        node.querySelector('text').style.fill = on ? '#fff' : '';
      };
      const kras = on => {
        setNode(nodes[0], on);
        $('#kt', el).textContent = on ? 'GTP · ON' : 'GDP · OFF';
        $('#c3', el).textContent = on ? 'ON' : 'OFF';
      };
      const relay = t => {
        t.set('#pz', { attr: { cx: 200, cy: 170 }, opacity: 1 });
        [300, 390, 480].forEach((x, i) => {
          t.to('#pz', { attr: { cx: x }, duration: reduce ? 0 : 0.4, ease: 'power1.inOut' })
            .add(() => setNode(nodes[i + 1], true))
            .fromTo(nodes[i + 1], { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, '<');
        });
        t.to('#pz', { attr: { cx: 580 }, duration: 0.4 })
          .to('#pz', { opacity: 0, duration: 0.2 })
          .add(() => { orders++; $('#c2', el).textContent = orders; $('#nd2', el).textContent = 'Divise-toi !'; })
          .fromTo('#nd2', { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
          .add(() => nodes.slice(1).forEach(n => setNode(n, false)), '+=0.5');
      };
      const send = () => {
        bag.kill();
        signals++;
        $('#c1', el).textContent = signals;
        $('#nd2', el).textContent = '';
        const t = bag.tl();
        t.set('#gf', { attr: { cx: -30 }, opacity: 1 })
          .to('#gf', { attr: { cx: 46 }, duration: reduce ? 0 : 0.7, ease: 'power2.out' })
          .fromTo('#rc', { scaleY: 1 }, { scaleY: 1.15, svgOrigin: '90 170', duration: 0.15, yoyo: true, repeat: 1 })
          .add(() => { kras(true); $('#cm2', el).textContent = 'KRAS échange son GDP contre un GTP : ON. Le relais démarre.'; })
          .fromTo(nodes[0], { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
        relay(t);
        t.set('#gap', { x: 200, y: 300, opacity: 1 })
          .to('#gap', { y: 232, duration: 0.6, ease: 'power2.out' })
          .add(() => { kras(false); $('#cm2', el).textContent = 'GAP aide KRAS à couper son GTP en GDP : KRAS repasse sur OFF. Fin du signal.'; })
          .to('#gap', { y: 320, opacity: 0, duration: 0.6 }, '+=0.4')
          .to('#gf', { attr: { cx: -30 }, duration: 0.6 }, '<');
      };
      const stuckLoop = () => {
        kras(true);
        $('#cm2', el).textContent = 'KRAS muté reste sur ON, même sans facteur de croissance. GAP n’y peut rien : le relais tourne en boucle.';
        const loop = () => {
          const t = bag.tl({ onComplete: loop });
          relay(t);
          t.set('#gap', { x: 200, y: 300, opacity: 1 })
            .to('#gap', { y: 236, duration: 0.4 })
            .to('#gap', { y: 250, duration: 0.15, yoyo: true, repeat: 1 })
            .to('#gap', { y: 320, opacity: 0, duration: 0.4 });
        };
        loop();
      };
      nodes.forEach(n => setNode(n, false));
      gsap.set('#gap', { opacity: 0 });
      gsap.set('#gf', { opacity: 0 });
      $('#c1', el).textContent = '0';
      $('#c2', el).textContent = '0';
      $('#nd2', el).textContent = '';
      kras(false);
      const button = $('#cs', el);
      if (stuck) {
        button.style.display = 'none';
        stuckLoop();
      } else {
        button.style.display = '';
        button.onclick = send;
        $('#cm2', el).textContent = 'Au repos, KRAS tient un GDP : il est éteint.';
        bag.later(send, 900);
      }
    }
  });

  MC.lessons.push({
    id: 'proteines',
    title: 'Les protéines',
    scenes: { mol3d: MC.molScene(), peptide: peptideScene, fold: foldScene, enzyme: enzymeScene, cascade: MC.cascadeScene() },
    steps: [
      { scene: 'mol3d', t: 'Les acides aminés : une charpente commune, une partie variable',
        mode: { mols: [['Glycine', 'glycine'], ['Alanine', 'alanine'], ['Valine', 'valine']],
          groups: [['Tout', '', ''], ['Charpente', 'chaine', '#1b3db4'], ['Chaîne latérale', 'laterale', '#d10f58']],
          notes: { glycine: 'Glycine (Gly, G) : la plus petite. Sa chaîne latérale est un simple hydrogène.', alanine: 'Alanine (Ala, A) : chaîne latérale CH₃.', valine: 'Valine (Val, V) : chaîne latérale ramifiée, plus grosse et hydrophobe.' },
          groupNotes: { '': '', chaine: 'La charpente commune : amine (N), carbone central, acide (C et deux O).', laterale: 'La chaîne latérale : la seule partie qui change d’un acide aminé à l’autre.' } },
        b: `<p>Les protéines sont des chaînes d’<b>acides aminés</b>. Il en existe 20 sortes dans les protéines humaines, et tous partagent la même charpente :</p>
<ul><li>un groupe <b>amine</b>, avec un azote, d’un côté ;</li><li>un groupe <b>acide</b>, avec deux oxygènes, de l’autre ;</li><li>au centre, un carbone qui porte la <b>chaîne latérale</b>, notée R.</li></ul>
<p>C’est la chaîne latérale qui fait la différence : petite ou grande, hydrophile ou hydrophobe, chargée ou non. Ces 20 « lettres » chimiques donnent aux protéines une immense variété.</p>
<p>Compare la <b>glycine</b>, dont la chaîne latérale n’est qu’un atome d’hydrogène, et la <b>valine</b>, avec un groupe ramifié plus volumineux. Retiens ce duo : c’est exactement la différence entre KRAS normal et KRAS G12V.</p>`,
        y: 'Isole la chaîne latérale de la glycine, puis celle de la valine.',
        k: 'Acide aminé = charpente commune + chaîne latérale (R) qui change. 20 sortes.' },
      { scene: 'peptide', t: 'La liaison peptidique',
        b: `<p>Les acides aminés s’accrochent par une <b>liaison peptidique</b> : le groupe acide de l’un se lie au groupe amine du suivant, en libérant une molécule d’eau. C’est la condensation de la leçon 3.</p>
<p>La chaîne a donc un sens : un début avec une amine libre, l’extrémité <b>N-terminale</b>, et une fin avec un acide libre, la <b>C-terminale</b>. Le ribosome la fabrique toujours de N vers C.</p>
<p>Une protéine typique compte quelques centaines d’acides aminés. KRAS en a environ 190 ; la titine, une protéine du muscle, plus de 30 000.</p>`,
        y: 'Relie les acides aminés et regarde les chaînes latérales dépasser de la charpente.',
        k: 'Liaison peptidique : acide + amine, avec perte d’une molécule d’eau. La chaîne va de N vers C.' },
      { scene: 'fold', mode: { shape: 'helix' }, t: 'Premier repliement : hélices et feuillets',
        b: `<p>Une chaîne d’acides aminés ne reste pas étirée. Des liaisons hydrogène se forment entre des atomes de la charpente, quelques acides aminés plus loin.</p>
<p>Elles créent deux motifs très fréquents, les <b>structures secondaires</b> :</p><ul><li>l’<b>hélice alpha</b>, un ressort d’environ 3,6 acides aminés par tour ;</li><li>le <b>feuillet bêta</b>, des segments étirés posés côte à côte comme une feuille plissée.</li></ul>
<p>On nomme les niveaux : la séquence des acides aminés est la structure <b>primaire</b> ; les hélices et feuillets, la structure <b>secondaire</b>.</p>`,
        y: 'Passe de la chaîne étirée à l’hélice. Fais tourner pour voir le ressort.',
        k: 'Structure primaire = la séquence. Secondaire = hélices et feuillets, tenus par des liaisons hydrogène.' },
      { scene: 'fold', mode: { shape: 'globule' }, t: 'Le repliement final : une forme unique',
        b: `<p>Ensuite, toute la chaîne se replie en une forme compacte : la structure <b>tertiaire</b>. Le moteur principal est l’effet hydrophobe de la leçon 3 : les acides aminés hydrophobes (orange) se cachent au cœur, les hydrophiles (bleus) restent en surface, au contact de l’eau.</p>
<p>Ce repliement est dicté par la séquence : même séquence, même forme. Certaines protéines s’assemblent ensuite à plusieurs, c’est la structure <b>quaternaire</b> (l’hémoglobine compte 4 chaînes).</p>
<p>Conséquence directe : changer un seul acide aminé peut modifier la forme, donc le travail de la protéine. C’est le cœur de la leçon suivante.</p>`,
        y: 'Replie la chaîne et observe où vont les billes orange.',
        k: 'Hydrophobes au centre, hydrophiles dehors. La séquence décide de la forme.' },
      { scene: 'enzyme', t: 'La forme fait la fonction : les enzymes',
        b: `<p>Beaucoup de protéines sont des <b>enzymes</b> : elles accélèrent des réactions chimiques, souvent des millions de fois. Sans elles, la plupart des réactions de la cellule seraient beaucoup trop lentes.</p>
<p>Chaque enzyme a un <b>site actif</b>, une poche dont la forme correspond à sa molécule cible, le <b>substrat</b>. Le substrat s’y loge, la réaction a lieu, les produits repartent, et l’enzyme recommence.</p>
<p>Si une mutation déforme la poche, le substrat ne rentre plus : l’enzyme ne fonctionne plus. À l’inverse, beaucoup de médicaments anticancer sont conçus pour boucher la poche d’une protéine précise.</p>`,
        y: 'Regarde l’enzyme travailler, puis déforme sa poche.',
        k: 'Site actif = poche à la forme du substrat. Forme changée → fonction perdue.' },
      { scene: 'cascade', mode: { stuck: false }, t: 'Des protéines qui se passent le message',
        b: `<p>Une cellule normale ne se divise pas d’elle-même : elle attend un <b>facteur de croissance</b> venu de l’extérieur. Le message traverse la cellule comme un relais :</p>
<ol><li>le facteur se fixe sur un <b>récepteur</b> planté dans la membrane ;</li><li>le récepteur active <b>KRAS</b>, qui échange son GDP contre un GTP et passe sur ON ;</li><li>KRAS active <b>RAF</b>, qui active <b>MEK</b>, qui active <b>ERK</b> ;</li><li>ERK agit dans le noyau et allume les gènes de la division.</li></ol>
<p>Puis KRAS s’éteint : il coupe son GTP en GDP, aidé par une protéine partenaire, <b>GAP</b>. Le relais s’arrête jusqu’au prochain signal.</p>
<p>C’est l’une des voies de signalisation les plus étudiées en cancérologie.</p>`,
        y: 'Envoie plusieurs facteurs de croissance : un signal = un ordre de division, pas plus.',
        k: 'Facteur → récepteur → KRAS → RAF → MEK → ERK → noyau. KRAS s’éteint après chaque signal : c’est le frein.' }
    ]
  });
})();
