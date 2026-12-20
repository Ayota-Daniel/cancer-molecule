/* Lesson 8 — Recap and quiz */
(() => {
  const { $, $$, reduce } = MC;

  const recapScene = {
    build(el) {
      const nodes = [
        ['Atomes', 'C, H, O, N, P, S', `<circle r="9" fill="var(--acc)"/><circle r="22" fill="none" stroke="var(--line)" stroke-width="2"/><circle cx="22" r="5" fill="var(--co)"/>`],
        ['Molécules', 'liaisons covalentes et hydrogène', `<circle cx="-10" r="11" fill="#e03131"/><circle cx="10" cy="-10" r="7" fill="#eef0f4" stroke="#8b93ad"/><circle cx="10" cy="10" r="7" fill="#eef0f4" stroke="#8b93ad"/>`],
        ['ADN', 'A–T, G–C', `<path d="M-14 -24 C14 -12 -14 12 14 24 M14 -24 C-14 -12 14 12 -14 24" fill="none" stroke="var(--ink)" stroke-width="3"/><line x1="-8" y1="-14" x2="8" y2="-14" stroke="var(--A)" stroke-width="4"/><line x1="-8" y1="14" x2="8" y2="14" stroke="var(--G)" stroke-width="4"/>`],
        ['ARN', 'transcription', `<path d="M-20 0 Q-10 -14 0 0 T20 0" fill="none" stroke="var(--acc)" stroke-width="4"/>`],
        ['Protéine', 'traduction, repliement', `${[0, 1, 2, 3, 4, 5].map(k => `<circle cx="${14 * Math.cos(k)}" cy="${14 * Math.sin(k * 1.3)}" r="7" fill="var(--co)"/>`).join('')}`],
        ['Cellule', 'signaux, division', `<circle r="24" fill="var(--cell)" stroke="#d98aa8" stroke-width="3"/><circle r="8" fill="#a04a76"/>`]
      ];
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Résumé du chapitre">
          <path id="rpth" d="M60 120 L580 120" stroke="var(--co)" stroke-width="4" fill="none"/>
          ${nodes.map(([n, s, icon], i) => `<g class="rn"><circle cx="${60 + i * 104}" cy="120" r="38" fill="var(--pan2)" stroke="var(--co)" stroke-width="3"/>
            <g transform="translate(${60 + i * 104} 120)">${icon}</g>
            <text x="${60 + i * 104}" y="186" text-anchor="middle" class="lbl2">${n}</text>
            <text x="${60 + i * 104}" y="${i % 2 ? 230 : 208}" text-anchor="middle" class="lbl" style="font-size:12px">${s}</text></g>`).join('')}
          <circle id="rpz" cx="60" cy="120" r="8" fill="var(--acc)" opacity="0"/>
        </svg>
        <div class="ctl"><button class="btn pri" id="rr">Rejouer</button></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const play = () => {
        bag.kill();
        const path = $('#rpth', el);
        const t = bag.tl();
        t.fromTo(path, { attr: { 'stroke-dasharray': '520 520' }, strokeDashoffset: 520 }, { strokeDashoffset: 0, duration: reduce ? 0 : 2.2, ease: 'none' })
          .fromTo($$('.rn', el), { scale: 0, transformOrigin: '50% 30%' }, { scale: 1, stagger: 0.37, duration: 0.5, ease: 'back.out(2.5)' }, 0)
          .set('#rpz', { opacity: 1, attr: { cx: 60 } })
          .to('#rpz', { attr: { cx: 580 }, duration: 2, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.6 });
      };
      $('#rr', el).onclick = play;
      play();
    }
  };

  const QUESTIONS = [
    ['Combien de liaisons covalentes forme un atome de carbone ?', ['4', '2', '1', '3'], 0, 'Il lui manque 4 électrons sur sa couche externe.'],
    ['Une liaison hydrogène, c’est…', ['une attraction faible entre δ+ et δ−', 'un partage solide d’électrons', 'un lien entre deux noyaux'], 0, 'Faible et réversible : parfaite pour coller les deux brins de l’ADN.'],
    ['Pourquoi les membranes se forment-elles toutes seules dans l’eau ?', ['Les queues hydrophobes fuient l’eau et se regroupent', 'Une enzyme les assemble', 'Les têtes se repoussent'], 0, 'C’est l’effet hydrophobe.'],
    ['Dans l’ADN, G s’apparie avec…', ['C', 'T', 'A', 'U'], 0, 'G–C, avec 3 liaisons hydrogène.'],
    ['Pourquoi la double hélice garde-t-elle une largeur constante ?', ['Une purine fait toujours face à une pyrimidine', 'Les histones la serrent', 'Toutes les bases ont la même taille'], 0, 'Grande + petite = toujours la même longueur.'],
    ['Que fait l’ARN polymérase ?', ['Elle copie un gène en ARN messager', 'Elle assemble les acides aminés', 'Elle répare l’ADN'], 0, 'C’est la transcription. Le ribosome, lui, assemble les acides aminés.'],
    ['Combien de codons différents existe-t-il ?', ['64', '20', '61', '3'], 0, '4 × 4 × 4 = 64 : 61 pour des acides aminés, 3 stops.'],
    ['Qu’est-ce qui pousse surtout une protéine à se replier ?', ['L’effet hydrophobe', 'La chaleur du corps', 'Le ribosome qui la plie'], 0, 'Les acides aminés hydrophobes se cachent au cœur.'],
    ['Une mutation non-sens…', ['crée un codon stop', 'ne change pas l’acide aminé', 'ajoute une lettre'], 0, 'La protéine est coupée court.'],
    ['Que veut dire KRAS G12V ?', ['Position 12 : la glycine devient valine', 'La valine 12 devient glycine', '12 copies de KRAS sont perdues'], 0, 'Lettre de départ, position, lettre d’arrivée.'],
    ['Pourquoi KRAS G12V reste-t-il sur ON ?', ['La valine gêne GAP, qui l’aide à couper son GTP', 'Il ne peut plus fixer de GTP', 'Il est détruit par la cellule'], 0, 'Sans frein, le relais tourne en boucle.'],
    ['Une seule mutation suffit-elle en général à causer un cancer ?', ['Non, plusieurs s’accumulent', 'Oui, toujours'], 0, 'Il faut plusieurs mutations conductrices dans une même lignée.']
  ];
  const quizScene = {
    build(el) {
      el.innerHTML = `<p class="big f" id="qs" style="margin:0 0 12px"></p><div id="qq"></div>
        <div class="ctl"><button class="btn" id="qr">Recommencer</button></div>
        <style>.qz{background:var(--pan2);border-radius:14px;padding:14px;margin-bottom:10px}.qz p{margin:0 0 8px;font-weight:700}.qz .o{display:flex;flex-wrap:wrap;gap:6px}.qz .o button{min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font-size:15px;text-align:left}.qz .o button.right{border-color:var(--ok);background:var(--ok);color:#fff}.qz .o button.wrong{border-color:var(--acc);color:var(--acc)}.qz .ex{margin:8px 0 0;font-size:15px;color:var(--mut);font-weight:400}</style>`;
      return { el };
    },
    enter(state) {
      const el = state.el;
      const got = {};
      const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
      const score = () => {
        const n = Object.keys(got).length;
        const ok = Object.values(got).filter(Boolean).length;
        $('#qs', el).textContent = n === QUESTIONS.length
          ? `Score final : ${ok} / ${QUESTIONS.length}${ok >= 10 ? ' — prêt pour le chapitre 2 !' : ' — relis les leçons des questions manquées.'}`
          : `Score : ${ok} / ${QUESTIONS.length}`;
      };
      const render = () => {
        Object.keys(got).forEach(k => delete got[k]);
        $('#qq', el).innerHTML = QUESTIONS.map(([q, opts, right], i) => {
          const order = shuffle(opts.map((o, j) => j));
          return `<div class="qz" data-i="${i}"><p>${i + 1}. ${q}</p><div class="o">${order.map(j => `<button data-j="${j}">${opts[j]}</button>`).join('')}</div><p class="ex" hidden></p></div>`;
        }).join('');
        $$('.qz', el).forEach(box => {
          const i = +box.dataset.i;
          const [, , right, why] = QUESTIONS[i];
          $$('button', box).forEach(b => (b.onclick = () => {
            if (i in got) return;
            const j = +b.dataset.j;
            got[i] = j === right;
            b.classList.add(j === right ? 'right' : 'wrong');
            box.querySelector(`button[data-j="${right}"]`).classList.add('right');
            const ex = box.querySelector('.ex');
            ex.hidden = false;
            ex.textContent = (j === right ? 'Exact. ' : 'Pas tout à fait. ') + why;
            gsap.fromTo(box, { scale: 0.98 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
            score();
          }));
        });
        gsap.fromTo($$('.qz', el), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4 });
        score();
      };
      $('#qr', el).onclick = render;
      render();
    }
  };

  MC.lessons.push({
    id: 'bilan',
    title: 'Bilan et quiz',
    scenes: { recap: recapScene, quiz: quizScene },
    steps: [
      { scene: 'recap', t: 'Toute la chaîne, en une image',
        b: `<p>Tu as remonté toute la chaîne, du plus petit au plus grand :</p>
<ol><li>Six atomes et deux types de liaisons : covalentes (la charpente) et hydrogène (le velcro).</li><li>L’eau et l’effet hydrophobe, qui assemblent les membranes et replient les protéines.</li><li>L’ADN : un texte de quatre lettres, A–T et G–C, copié avant chaque division.</li><li>Gène → ARN → protéine : transcription, épissage, traduction, trois lettres par acide aminé.</li><li>La forme d’une protéine fait sa fonction, et les protéines se passent des signaux.</li><li>Une mutation peut bloquer un interrupteur comme KRAS, mais il en faut plusieurs pour un cancer.</li></ol>
<p><b>Chapitre 2 : la cellule et son cycle.</b> Comment une cellule décide de se diviser, ses points de contrôle, et p53, « la gardienne du génome ».</p>`,
        k: 'Le cancer, c’est d’abord des molécules qui ne font plus leur travail.' },
      { scene: 'quiz', t: 'Quiz : 12 questions',
        b: `<p>Teste ce que tu as retenu. Chaque réponse est expliquée. Si tu rates une question, retourne à la leçon correspondante : les points numérotés sous chaque titre te ramènent à l’étape voulue.</p>
<p>Visé : au moins 10 sur 12 avant d’attaquer le chapitre 2.</p>`,
        y: 'Réponds aux 12 questions. Les choix sont mélangés à chaque essai.' }
    ]
  });
})();
