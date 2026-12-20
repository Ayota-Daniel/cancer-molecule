/* Lesson 7 — Mutations */
(() => {
  const { $, $$, reduce, rand, translate, AA, KRAS, BASE_COLOR, COMP } = MC;
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- scene: substitution / insertion / deletion ---------- */
  const WORDS = new Set(['TON', 'AMI', 'VIT', 'ICI']);
  const sentenceScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 230" role="img" aria-label="Phrase lue par groupes de trois lettres"><g id="sg"></g><g id="st2"></g></svg>
        <div class="ctl"><button class="btn" data-m="sub">Substitution</button><button class="btn" data-m="ins">Insertion</button><button class="btn" data-m="del">Délétion</button><button class="btn pri" data-m="reset">Phrase d’origine</button></div>
        <p class="msg" id="sm3"></p>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      let id = 0;
      let letters = [];
      const make = text => text.split('').map(c => ({ c, id: id++ }));
      const posX = i => 34 + i * 40 + Math.floor(i / 3) * 16;
      const render = (changed = -1) => {
        const groups = [];
        for (let i = 0; i < letters.length; i += 3) groups.push(letters.slice(i, i + 3).map(l => l.c).join(''));
        const g = $('#sg', el);
        const existing = new Map($$('g.lt', g).map(n => [n.dataset.id, n]));
        $('#st2', el).innerHTML = groups.map((w, k) => {
          const x = posX(k * 3) - 6;
          const ok = WORDS.has(w);
          return `<rect x="${x}" y="40" width="${w.length * 40 - 2}" height="58" rx="10" fill="${ok ? 'var(--ok)' : 'var(--acc)'}" opacity=".14"/>
            <text x="${x + (w.length * 40) / 2 - 4}" y="140" text-anchor="middle" class="lbl2" style="fill:${ok ? 'var(--ok)' : 'var(--acc)'}">${w}${ok ? '' : ' ?'}</text>`;
        }).join('');
        letters.forEach((l, i) => {
          let node = existing.get(String(l.id));
          if (!node) {
            node = document.createElementNS(NS, 'g');
            node.setAttribute('class', 'lt');
            node.dataset.id = l.id;
            node.innerHTML = `<rect x="-17" y="-24" width="34" height="48" rx="8" fill="var(--co)"/><text y="9" text-anchor="middle" class="big" style="fill:#fff;font-size:24px">${l.c}</text>`;
            g.appendChild(node);
            gsap.set(node, { x: posX(i), y: 69 });
            gsap.fromTo(node, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
          } else {
            node.querySelector('text').textContent = l.c;
            gsap.to(node, { x: posX(i), duration: reduce ? 0 : 0.6, ease: 'power2.inOut' });
          }
          node.querySelector('rect').setAttribute('fill', i === changed ? 'var(--acc)' : 'var(--co)');
          existing.delete(String(l.id));
        });
        existing.forEach(node => gsap.to(node, { scale: 0, opacity: 0, y: 30, transformOrigin: '50% 50%', duration: 0.4, onComplete: () => node.remove() }));
        gsap.fromTo($$('#st2 text', el), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.08, delay: 0.3 });
      };
      const actions = {
        reset() { $('#sg', el).innerHTML = ''; letters = make('TONAMIVITICI'); render(); $('#sm3', el).textContent = 'Lue par groupes de 3 : TON AMI VIT ICI.'; },
        sub() { actions.base(); letters[4] = { c: 'E', id: id++ }; render(4); $('#sm3', el).textContent = 'Substitution : un seul groupe est touché (AMI → AEI). Le reste se lit toujours.'; },
        ins() { actions.base(); letters.splice(3, 0, { c: 'X', id: id++ }); render(3); $('#sm3', el).textContent = 'Insertion : un X s’ajoute, tout le découpage glisse d’un cran. Tout ce qui suit devient du charabia.'; },
        del() { actions.base(); letters.splice(3, 1); render(); $('#sm3', el).textContent = 'Délétion : le A disparaît, le cadre de lecture est décalé jusqu’au bout.'; },
        base() { if (letters.map(l => l.c).join('') !== 'TONAMIVITICI') { $('#sg', el).innerHTML = ''; letters = make('TONAMIVITICI'); render(); } }
      };
      $$('.ctl button', el).forEach(b => (b.onclick = () => actions[b.dataset.m]()));
      actions.reset();
    }
  };

  /* ---------- scene: effects on the protein ---------- */
  const effectsScene = {
    build(el) {
      el.innerHTML = `<div id="ek" style="display:flex;flex-wrap:wrap;gap:8px 6px"></div>
        <div class="ctl"><button class="btn" data-x="silent">Silencieuse (codon 12)</button><button class="btn" data-x="miss">Faux-sens (codon 12)</button><button class="btn" data-x="non">Non-sens (codon 4)</button><button class="btn pri" data-x="reset">Séquence normale</button></div>
        <div style="display:flex;align-items:center;gap:14px;margin-top:12px"><b class="f" id="ekn" style="font-size:26px"></b><span id="ekm" style="font-size:16px"></span></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      let codons = KRAS.slice();
      let last = null;
      const draw = () => {
        let stopped = false;
        $('#ek', el).innerHTML = codons.map((c, i) => {
          const a = translate(c);
          const normal = translate(KRAS[i]);
          const after = stopped;
          if (a === '*') stopped = true;
          return `<div style="display:grid;justify-items:center;gap:4px;opacity:${after ? 0.25 : 1};transition:opacity .5s">
            <small class="f" style="font-size:12px;color:var(--mut)">${i + 1}</small>
            <span style="display:flex;gap:2px">${c.split('').map((b, k) => `<button class="base b${b}" data-i="${i}" data-k="${k}" style="width:24px;border:0;font-size:13px;outline:${c[k] !== KRAS[i][k] ? '3px solid var(--acc)' : 'none'}" aria-label="Codon ${i + 1}, lettre ${k + 1} : ${b}">${b}</button>`).join('')}</span>
            <span class="f" style="font-size:13px;font-weight:700;padding:2px 8px;border-radius:999px;background:${a !== normal ? 'var(--acc)' : 'var(--pan2)'};color:${a !== normal ? '#fff' : 'var(--ink)'}">${a === '*' ? 'STOP' : AA[a][0]}</span></div>`;
        }).join('');
        $$('#ek button', el).forEach(b => (b.onclick = () => {
          const i = +b.dataset.i;
          const k = +b.dataset.k;
          const order = 'GATC';
          const arr = codons[i].split('');
          arr[k] = order[(order.indexOf(arr[k]) + 1) % 4];
          codons[i] = arr.join('');
          last = i;
          draw();
        }));
        const nm = $('#ekn', el);
        const msg = $('#ekm', el);
        if (last === null || codons[last] === KRAS[last]) {
          nm.textContent = 'Normal';
          nm.style.color = 'var(--ok)';
          msg.textContent = 'Le début réel de KRAS. Touche une lettre pour la muter.';
          return;
        }
        const before = translate(KRAS[last]);
        const now = translate(codons[last]);
        if (now === before) {
          nm.textContent = 'Silencieuse';
          nm.style.color = 'var(--ok)';
          msg.textContent = `${KRAS[last]} → ${codons[last]} : toujours ${AA[now][1]}. La protéine ne change pas.`;
        } else if (now === '*') {
          nm.textContent = 'Non-sens';
          nm.style.color = 'var(--acc)';
          msg.textContent = `${KRAS[last]} → ${codons[last]} : codon stop. La protéine s’arrête après ${last} acides aminés au lieu de ≈ 190.`;
        } else {
          nm.textContent = 'Faux-sens';
          nm.style.color = 'var(--acc)';
          msg.textContent = `${KRAS[last]} → ${codons[last]} : ${AA[before][1]} remplacée par ${AA[now][1]} (${before}${last + 1}${now}).`;
        }
        gsap.fromTo(nm, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      };
      const examples = {
        reset() { codons = KRAS.slice(); last = null; },
        silent() { codons = KRAS.slice(); codons[11] = 'GGC'; last = 11; },
        miss() { codons = KRAS.slice(); codons[11] = 'GTT'; last = 11; },
        non() { codons = KRAS.slice(); codons[3] = 'TAA'; last = 3; }
      };
      $$('[data-x]', el).forEach(b => (b.onclick = () => { examples[b.dataset.x](); draw(); }));
      draw();
    }
  };

  /* ---------- scene: causes of mutations ---------- */
  const causesScene = {
    build(el) {
      const seq = 'GATTACAGGTTCAGTA'.split('');
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Causes de mutations">
          <line x1="30" y1="150" x2="610" y2="150" stroke="var(--ink)" stroke-width="5"/><line x1="30" y1="230" x2="610" y2="230" stroke="var(--ink)" stroke-width="5"/>
          ${seq.map((b, i) => `<g class="rg" data-i="${i}"><line class="ru" x1="${50 + i * 36}" y1="152" x2="${50 + i * 36}" y2="188" stroke="${BASE_COLOR[b]}" stroke-width="9"/><line x1="${50 + i * 36}" y1="192" x2="${50 + i * 36}" y2="228" stroke="${BASE_COLOR[COMP[b]]}" stroke-width="9"/>
            <text x="${50 + i * 36}" y="140" text-anchor="middle" class="lbl">${b}</text></g>`).join('')}
          <g id="fx"></g>
        </svg>
        <div class="ctl"><button class="btn" data-c="copy">Erreur de copie</button><button class="btn" data-c="uv">UV du soleil</button><button class="btn" data-c="smoke">Fumée de tabac</button><button class="btn" data-c="inherit">Héritée</button></div>
        <p class="msg" id="cm3"></p>`;
      return { el, seq };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const fx = $('#fx', el);
      const rungs = $$('.rg', el);
      const reset = () => {
        bag.kill();
        fx.innerHTML = '';
        rungs.forEach((r, i) => {
          gsap.set(r, { x: 0, rotation: 0 });
          r.querySelector('.ru').setAttribute('stroke', BASE_COLOR[state.seq[i]]);
        });
      };
      const say = text => { $('#cm3', el).textContent = text; };
      const causes = {
        copy() {
          reset();
          const r = rungs[9].querySelector('.ru');
          fx.innerHTML = `<ellipse id="pol" cx="-60" cy="190" rx="34" ry="26" fill="var(--co)" opacity=".35"/>`;
          const t = bag.tl();
          t.to('#pol', { attr: { cx: 374 }, duration: reduce ? 0 : 1.6, ease: 'none' })
            .add(() => { r.setAttribute('stroke', 'var(--acc)'); say('La polymérase place une mauvaise base et la relecture la rate : la nouvelle copie porte une mutation.'); })
            .fromTo(rungs[9], { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' })
            .to('#pol', { attr: { cx: 700 }, duration: 1.2, ease: 'none' });
        },
        uv() {
          reset();
          fx.innerHTML = `<circle cx="140" cy="40" r="26" fill="#f2c200"/>${[0, 1, 2].map(k => `<line class="ray" x1="${150 + k * 12}" y1="70" x2="${150 + k * 12}" y2="70" stroke="#f2c200" stroke-width="4" stroke-linecap="round"/>`).join('')}`;
          const t = bag.tl();
          t.to($$('.ray', el), { attr: { x2: 132, y2: 146 }, stagger: 0.12, duration: 0.5 })
            .add(() => { [2, 3].forEach(i => rungs[i].querySelector('.ru').setAttribute('stroke', 'var(--acc)')); })
            .to(rungs[2], { rotation: 14, svgOrigin: `${50 + 2 * 36} 190`, duration: 0.4 })
            .to(rungs[3], { rotation: -14, svgOrigin: `${50 + 3 * 36} 190`, duration: 0.4 }, '<')
            .add(() => say('Les UV soudent deux T voisins entre eux (un « dimère »). L’ADN se tord, et la copie suivante risque de se tromper à cet endroit.'));
        },
        smoke() {
          reset();
          fx.innerHTML = Array.from({ length: 14 }, (_, k) => `<circle class="sm" cx="${560 + rand(-30, 30)}" cy="${40 + rand(-20, 20)}" r="${rand(5, 10)}" fill="var(--mut)" opacity=".5"/>`).join('') +
            '<g id="add" opacity="0"><circle cx="338" cy="110" r="16" fill="#5c5f6e"/><circle cx="356" cy="100" r="11" fill="#5c5f6e"/><circle cx="322" cy="98" r="10" fill="#5c5f6e"/></g>';
          const t = bag.tl();
          t.to($$('.sm', el), { attr: { cx: () => rand(200, 500), cy: () => rand(60, 120) }, opacity: 0.25, duration: 1.6, stagger: 0.04, ease: 'sine.inOut' })
            .to('#add', { opacity: 1, duration: 0.4 })
            .add(() => { rungs[8].querySelector('.ru').setAttribute('stroke', 'var(--acc)'); })
            .to(rungs[8], { x: 6, duration: 0.06, yoyo: true, repeat: 5 })
            .add(() => say('Certaines substances de la fumée se collent à une base (souvent un G) et la déforment : la polymérase se trompe en la copiant.'));
        },
        inherit() {
          reset();
          fx.innerHTML = `<g id="cells3">${[0, 1, 2, 3, 4].map(k => `<g><circle cx="${90 + k * 115}" cy="60" r="34" fill="var(--cell)" stroke="#d98aa8" stroke-width="3"/><circle cx="${90 + k * 115}" cy="60" r="12" fill="#a04a76"/><circle class="mk" cx="${100 + k * 115}" cy="52" r="7" fill="var(--acc)"/></g>`).join('')}</g>`;
          rungs[5].querySelector('.ru').setAttribute('stroke', 'var(--acc)');
          const t = bag.tl();
          t.fromTo('#cells3 > g', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.12, duration: 0.5, ease: 'back.out(2)' })
            .fromTo($$('.mk', el), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.08, duration: 0.3, ease: 'back.out(4)' })
            .add(() => say('Une mutation héritée d’un parent est présente dès la naissance, dans toutes les cellules du corps. Elle donne une étape d’avance, pas un cancer certain.'));
        }
      };
      $$('[data-c]', el).forEach(b => (b.onclick = () => {
        $$('[data-c]', el).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        causes[b.dataset.c]();
      }));
      reset();
      say('Choisis une cause de mutation.');
      bag.later(() => $('[data-c=uv]', el).click(), 600);
    }
  };

  /* ---------- scene: repair ---------- */
  const repairScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 220" role="img" aria-label="Réparation de l’ADN">
          <line x1="20" y1="90" x2="620" y2="90" stroke="var(--ink)" stroke-width="5"/><line x1="20" y1="150" x2="620" y2="150" stroke="var(--ink)" stroke-width="5"/>
          ${Array.from({ length: 30 }, (_, i) => `<line x1="${30 + i * 20}" y1="92" x2="${30 + i * 20}" y2="148" stroke="${BASE_COLOR['ATGC'[i % 4]]}" stroke-width="7" opacity=".55"/>`).join('')}
          <g id="dm"></g><g id="rp"></g>
        </svg>
        <div class="ctl"><button class="btn" id="rb" aria-pressed="false">Réparation en panne</button></div>
        <div class="figs"><div><b id="r1">0</b><span>dégâts apparus</span></div><div><b id="r2">0</b><span>réparés</span></div><div><b id="r3">0</b><span>devenus des mutations</span></div></div>`;
      return { el };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const damages = [];
      let made = 0;
      let fixed = 0;
      let missed = 0;
      let broken = false;
      const dm = $('#dm', el);
      const rp = $('#rp', el);
      const enzymes = [0, 1].map(k => {
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = '<path d="M0 0 L22 -14 A26 26 0 1 0 22 14 Z" fill="var(--ok)" transform="scale(-1 1)"/>';
        rp.appendChild(g);
        gsap.set(g, { x: 100 + k * 300, y: 60 });
        return { g, busy: false };
      });
      const count = () => {
        $('#r1', el).textContent = made;
        $('#r2', el).textContent = fixed;
        $('#r3', el).textContent = missed;
      };
      bag.every(() => {
        const x = 30 + Math.floor(rand(0, 30)) * 20;
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', x);
        dot.setAttribute('cy', 120);
        dot.setAttribute('r', 10);
        dot.setAttribute('fill', 'var(--acc)');
        dm.appendChild(dot);
        gsap.fromTo(dot, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
        const d = { x, dot, state: 'open', born: performance.now() };
        damages.push(d);
        made++;
        count();
      }, reduce ? 500 : 900);
      bag.every(() => {
        damages.filter(d => d.state === 'open' && performance.now() - d.born > (broken ? 0 : 3800)).forEach(d => {
          if (broken || Math.random() < 0.08) {
            d.state = 'missed';
            d.dot.setAttribute('fill', '#7a0a35');
            gsap.to(d.dot, { attr: { r: 7 }, duration: 0.3 });
            missed++;
            count();
          }
        });
        if (broken) return;
        enzymes.filter(e => !e.busy).forEach(e => {
          const target = damages.find(d => d.state === 'open');
          if (!target) return;
          target.state = 'taken';
          e.busy = true;
          gsap.timeline({ onComplete: () => { e.busy = false; } })
            .to(e.g, { x: target.x + 2, y: 120, duration: reduce ? 0 : 0.7, ease: 'power2.inOut' })
            .to(e.g, { rotation: 20, duration: 0.12, yoyo: true, repeat: 3 })
            .add(() => {
              gsap.to(target.dot, { scale: 0, transformOrigin: '50% 50%', duration: 0.3, onComplete: () => target.dot.remove() });
              target.state = 'fixed';
              fixed++;
              count();
            })
            .to(e.g, { y: 60, duration: 0.4 });
        });
      }, 300);
      $('#rb', el).onclick = () => {
        broken = !broken;
        $('#rb', el).setAttribute('aria-pressed', String(broken));
        enzymes.forEach(e => gsap.to(e.g, { opacity: broken ? 0.2 : 1, duration: 0.4 }));
      };
      count();
    }
  };

  /* ---------- scene: the KRAS G12 lab ---------- */
  const labScene = {
    build(el) {
      el.innerHTML = `<div id="lc" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px"></div>
        <p class="cap">Touche une lettre du codon 12 pour la changer (G → A → T → C).</p>
        <div class="ctl" id="lp">${[['GGT', 'Normal'], ['GTT', 'G12V'], ['GAT', 'G12D'], ['TGT', 'G12C'], ['GGC', 'Silencieuse']].map(([c, l]) => `<button class="btn" data-c="${c}">${l}</button>`).join('')}</div>
        <div style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 16px;align-items:center;margin-top:12px"><b class="f" id="ln" style="font-size:clamp(30px,4vw,42px)"></b><span id="lv" style="font-size:16px"></span></div>
        <span id="ls" style="display:inline-block;margin-top:10px;padding:6px 14px;border-radius:999px;font:600 14px Outfit,sans-serif;background:var(--pan2)"></span>
        <div id="lg" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:12px;min-height:60px;align-content:flex-start"></div>
        <style>@media(max-width:560px){#lc{grid-template-columns:repeat(3,minmax(0,1fr))!important}#lc .edge{display:none!important}}</style>`;
      return { el, c12: ['G', 'G', 'T'] };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const draw = () => {
        const codon = state.c12.join('');
        const a = translate(codon);
        const box = (p, c, edit) => `<div class="${p === 10 || p === 14 ? 'edge' : ''}" style="display:grid;justify-items:center;gap:6px;padding:8px 4px;border-radius:12px;background:var(--pan2);${edit ? 'outline:2px solid var(--acc)' : ''}">
            <small class="f" style="font-size:12px;color:var(--mut)">${p}</small>
            <span style="display:flex;gap:2px">${(edit ? state.c12 : c.split('')).map((b, k) => edit
              ? `<button class="base b${b}" data-k="${k}" style="width:32px;border:0;font-size:16px" aria-label="Lettre ${k + 1} : ${b}">${b}</button>`
              : MC.tile(b, 22)).join('')}</span>
            <b class="f" style="font-size:14px">${AA[edit ? a : translate(c)][0]}</b></div>`;
        $('#lc', el).innerHTML = box(10, 'GGA') + box(11, 'GCT') + box(12, codon, true) + box(13, 'GGC') + box(14, 'GTA');
        $$('#lc button', el).forEach(b => (b.onclick = () => {
          const k = +b.dataset.k;
          const order = 'GATC';
          state.c12[k] = order[(order.indexOf(state.c12[k]) + 1) % 4];
          draw();
        }));
        let locked = false;
        const nm = $('#ln', el);
        const vd = $('#lv', el);
        if (a === 'G') {
          nm.textContent = codon === 'GGT' ? 'G12' : 'G12G';
          nm.style.color = 'var(--ok)';
          vd.textContent = codon === 'GGT' ? 'Séquence normale : GGT donne une glycine.' : `Mutation silencieuse : ${codon} donne toujours une glycine.`;
        } else if (a === '*') {
          nm.textContent = 'G12*';
          nm.style.color = 'var(--acc)';
          vd.textContent = 'Codon stop : KRAS est tronqué, donc détruit plutôt que suractivé. Ce n’est pas ce qu’on observe dans ces cancers.';
        } else {
          locked = true;
          nm.textContent = `G12${a}`;
          nm.style.color = 'var(--acc)';
          vd.textContent = 'ACDRSV'.includes(a)
            ? `La glycine devient ${AA[a][1]}. Mutation retrouvée dans des cancers : la chaîne latérale gêne GAP, KRAS reste sur ON.`
            : `La glycine devient ${AA[a][1]}. Pas parmi les plus fréquentes, mais toute chaîne latérale à cette place gêne le frein.`;
        }
        gsap.fromTo(nm, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
        const pill = $('#ls', el);
        pill.textContent = locked ? 'Interrupteur KRAS : bloqué sur ON' : 'Interrupteur KRAS : s’allume puis s’éteint';
        pill.style.background = locked ? 'var(--acc)' : 'var(--pan2)';
        pill.style.color = locked ? '#fff' : '';
        bag.kill();
        const grid = $('#lg', el);
        grid.innerHTML = '<i></i>'.repeat(6);
        const style = i => { i.style.cssText = `width:16px;height:16px;border-radius:50%;background:${locked ? 'var(--acc)' : 'var(--co)'};display:block`; };
        $$('i', grid).forEach(style);
        if (locked) {
          let k = 6;
          bag.every(() => {
            if (k >= 90) return;
            k++;
            const dot = document.createElement('i');
            style(dot);
            grid.appendChild(dot);
            gsap.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' });
          }, reduce ? 60 : 220);
        }
      };
      $$('#lp button', el).forEach(b => (b.onclick = () => { state.c12 = b.dataset.c.split(''); draw(); }));
      draw();
    }
  };

  /* ---------- scene: several hits over years ---------- */
  const hitsScene = {
    build(el) {
      el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="Accumulation de mutations au fil des années">
          <line x1="30" y1="262" x2="610" y2="262" stroke="var(--line)" stroke-width="4"/><path d="M600 254 l12 8 l-12 8" fill="none" stroke="var(--line)" stroke-width="4"/>
          <text x="30" y="290" class="lbl">naissance</text><text x="610" y="290" text-anchor="end" class="lbl">des années plus tard</text>
          <circle id="hp" cx="30" cy="262" r="9" fill="var(--co)"/>
          <g id="hs"></g>
        </svg>
        <div class="ctl"><button class="btn pri" id="hplay">Lancer</button><button class="btn" id="hinh" aria-pressed="false">Avec une mutation héritée</button></div>
        <p class="msg" id="hm"></p>`;
      return { el, inherited: false };
    },
    enter(state, mode, bag) {
      const el = state.el;
      const cell = (x, y, r, hits) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hits >= 3 ? 'var(--bad)' : 'var(--cell)'}" stroke="${hits >= 2 ? 'var(--acc)' : '#d98aa8'}" stroke-width="2.5"/>` +
        Array.from({ length: hits }, (_, k) => `<circle cx="${x - r * 0.35 + k * r * 0.35}" cy="${y - r * 0.25}" r="${Math.max(3, r * 0.16)}" fill="var(--acc)"/>`).join('');
      const STAGES = [
        { t: 'Une cellule normale.', hits: 0, draw: (x, h) => cell(x, 180, 26, h) },
        { t: '1ʳᵉ mutation conductrice (par exemple KRAS) : la cellule se divise un peu plus.', hits: 1, draw: (x, h) => cell(x, 180, 26, h) },
        { t: '2ᵉ mutation (par exemple p53 perdue) : les freins lâchent, le petit clone grossit.', hits: 2, draw: (x, h) => [[-16, 0], [16, 0], [0, -26]].map(([dx, dy]) => cell(x + dx, 180 + dy, 17, h)).join('') },
        { t: '3ᵉ mutation : le clone échappe aux contrôles restants.', hits: 3, draw: (x, h) => Array.from({ length: 7 }, (_, k) => cell(x + 24 * Math.cos(k), 175 + 24 * Math.sin(k) * 0.9, 14, h)).join('') },
        { t: 'Une tumeur : des milliards de cellules, toutes issues de la même cellule de départ.', hits: 4, draw: (x, h) => Array.from({ length: 16 }, (_, k) => cell(x + (k % 4) * 20 - 30, 130 + Math.floor(k / 4) * 22 + (k % 2) * 6, 12, Math.min(h, 3))).join('') }
      ];
      const play = () => {
        bag.kill();
        const inh = state.inherited;
        const list = inh ? STAGES.slice(1) : STAGES;
        const xs = inh ? [70, 175, 280, 385] : [70, 200, 320, 440, 560];
        $('#hs', el).innerHTML = list.map((s, i) => `<g class="hst" opacity="0">${s.draw(xs[i], s.hits)}</g>`).join('');
        const groups = $$('.hst', el);
        const t = bag.tl();
        t.set('#hp', { attr: { cx: 30 } });
        list.forEach((s, i) => {
          t.to('#hp', { attr: { cx: xs[i] }, duration: reduce ? 0 : i ? 1 : 0.3, ease: 'power1.inOut' })
            .to(groups[i], { opacity: 1, duration: 0.2 })
            .fromTo(groups[i], { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, '<')
            .add(() => { $('#hm', el).textContent = i === 0 && inh ? 'Mutation héritée : dès la naissance, chaque cellule porte déjà une mutation. Une étape d’avance.' : s.t; })
            .to({}, { duration: 1.1 });
        });
        t.add(() => {
          if (inh) $('#hm', el).textContent = 'Avec une étape d’avance, la tumeur arrive plus tôt sur la ligne du temps.';
        });
      };
      $('#hplay', el).onclick = play;
      $('#hinh', el).onclick = () => {
        state.inherited = !state.inherited;
        $('#hinh', el).setAttribute('aria-pressed', String(state.inherited));
        play();
      };
      play();
    }
  };

  MC.lessons.push({
    id: 'mutations',
    title: 'Les mutations',
    scenes: { sentence: sentenceScene, effects: effectsScene, causes: causesScene, repair: repairScene, lab: labScene, cascade: MC.cascadeScene(), hits: hitsScene },
    steps: [
      { scene: 'sentence', t: 'Trois façons de changer une lettre',
        b: `<p>Une <b>mutation</b> est un changement dans la séquence de l’ADN. Pour en voir l’effet, lis la phrase par mots de trois lettres, comme le ribosome lit les codons.</p>
<ul><li><b>Substitution</b> : une lettre est remplacée par une autre. Un seul mot change.</li><li><b>Insertion</b> : une lettre est ajoutée.</li><li><b>Délétion</b> : une lettre est supprimée.</li></ul>
<p>Avec une insertion ou une délétion, tout le découpage en groupes de trois est décalé : les mots suivants deviennent du charabia. C’est un <b>décalage du cadre de lecture</b>, souvent désastreux pour la protéine.</p>
<p>Il existe aussi de bien plus grandes mutations : des morceaux de chromosome perdus, dupliqués ou déplacés. Elles sont fréquentes dans les cellules cancéreuses.</p>`,
        y: 'Essaie les trois types de mutation et lis le résultat.',
        k: 'Substitution : un codon change. Insertion ou délétion : tout ce qui suit est décalé.' },
      { scene: 'effects', t: 'Quel effet sur la protéine ?',
        b: `<p>Une substitution peut avoir trois effets, selon le codon obtenu :</p>
<ul><li><b>silencieuse</b> : le nouveau codon donne le même acide aminé, grâce à la redondance du code ;</li><li><b>faux-sens</b> : un acide aminé est remplacé par un autre. L’effet va de nul à catastrophique, selon l’endroit ;</li><li><b>non-sens</b> : le codon devient un codon stop. La protéine est coupée court et, le plus souvent, ne fonctionne plus.</li></ul>
<p>Pour le cancer, les deux derniers comptent : un faux-sens peut <b>suractiver</b> une protéine d’accélération, un non-sens peut <b>détruire</b> une protéine de freinage.</p>`,
        y: 'Touche n’importe quelle lettre pour la changer, ou essaie les trois exemples.',
        k: 'Silencieuse : rien ne change. Faux-sens : un acide aminé change. Non-sens : la protéine est tronquée.' },
      { scene: 'causes', t: 'D’où viennent les mutations ?',
        b: `<p>Les changements génétiques qui mènent au cancer ont trois grandes origines :</p>
<ul><li><b>des erreurs de copie</b> lors des divisions cellulaires. C’est la cause la plus banale : elle touche tout le monde ;</li><li><b>l’environnement</b> : les rayons UV du soleil soudent deux bases voisines, des substances de la fumée de tabac se collent à l’ADN et le déforment ;</li><li><b>l’hérédité</b> : certaines mutations sont transmises par un parent et présentes dans toutes les cellules dès la naissance.</li></ul>
<p>Le cancer lui-même ne se transmet pas des parents aux enfants. Ce qui peut l’être, c’est une mutation qui augmente le risque. La grande majorité des cancers viennent de mutations acquises au cours de la vie.</p>`,
        y: 'Déclenche chaque cause et regarde ce qu’elle fait à l’ADN.',
        k: 'Erreurs de copie, environnement (UV, tabac…), hérédité. La plupart des mutations sont acquises au cours de la vie.' },
      { scene: 'repair', t: 'La cellule répare (presque) tout',
        b: `<p>L’ADN est abîmé en permanence, mais la cellule a des équipes de réparation. Elles patrouillent, repèrent les bases endommagées ou mal appariées et les remplacent, en se servant de l’autre brin comme modèle.</p>
<p>Si les dégâts sont trop importants, la protéine <b>p53</b> stoppe la division pour laisser le temps de réparer, ou déclenche l’apoptose. On la surnomme « la gardienne du génome » : elle sera la vedette du chapitre 2.</p>
<p>Problème : les gènes de réparation peuvent eux-mêmes être mutés. Les mutations héritées des gènes <b>BRCA1</b> et <b>BRCA2</b>, qui servent à réparer l’ADN, augmentent fortement le risque de cancer du sein et de l’ovaire. Sans réparation, les mutations s’accumulent beaucoup plus vite.</p>`,
        y: 'Regarde les enzymes réparer, puis mets la réparation en panne.',
        k: 'La réparation corrige l’immense majorité des dégâts. Si elle tombe en panne, les mutations s’accumulent.' },
      { scene: 'lab', t: 'KRAS G12 : une lettre, un interrupteur bloqué',
        b: `<p>Retour au codon 12 de KRAS : normalement <b>GGT</b>, qui donne une glycine. Une seule lettre changée, GGT → GTT, et c’est une valine. Cette mutation s’appelle <b>G12V</b> : glycine (G), position 12, devenue valine (V). Il existe aussi G12D, G12C et d’autres.</p>
<p>La glycine est minuscule. Une chaîne latérale plus grosse à cette place gêne GAP, la protéine qui aide KRAS à couper son GTP. KRAS reste alors bloqué sur <b>ON</b>.</p>
<p>Les mutations des codons 12, 13 et 61 de KRAS sont fréquentes dans les cancers du pancréas, du côlon et du poumon. Un gène comme KRAS, qui pousse à la croissance quand il est suractivé, s’appelle un <b>oncogène</b>.</p>`,
        y: 'Change les lettres du codon 12 ou essaie les mutations connues, puis regarde les cellules.',
        k: 'Faux-sens au codon 12 → KRAS bloqué sur ON. Un gène d’accélération suractivé est un oncogène.' },
      { scene: 'cascade', mode: { stuck: true }, t: 'Le relais qui ne s’arrête plus',
        b: `<p>Voici le même relais qu’à la leçon 6, mais avec KRAS G12V. Plus besoin de facteur de croissance : KRAS est allumé en permanence, et GAP n’arrive plus à l’éteindre.</p>
<p>RAF, MEK et ERK reçoivent le signal sans arrêt. Le noyau reçoit l’ordre « divise-toi » encore et encore.</p>
<p>C’est le premier trait des cellules cancéreuses vu à la leçon 1 : se diviser sans attendre de signal. Tu sais maintenant pourquoi, au niveau des molécules.</p>
<p>Longtemps, KRAS a été jugé « impossible à cibler ». Depuis 2021, des médicaments visant précisément KRAS G12C, comme le sotorasib, sont autorisés pour certains cancers du poumon.</p>`,
        y: 'Compare avec la leçon 6 : ici, personne n’envoie de signal, et le compteur grimpe quand même.',
        k: 'KRAS bloqué sur ON = ordre de division permanent.' },
      { scene: 'hits', t: 'Un cancer, c’est plusieurs erreurs',
        b: `<p>Une seule mutation, même sur KRAS, ne suffit généralement pas. Le corps a d’autres freins : p53, l’apoptose, le système immunitaire… Un cancer apparaît quand plusieurs changements s’accumulent dans la même lignée de cellules, souvent sur de nombreuses années.</p>
<p>Chaque mutation utile à la cellule lui donne un petit avantage. Ses filles en héritent, se multiplient un peu plus, et l’une d’elles finit par acquérir la mutation suivante.</p>
<ul><li>Les mutations qui font avancer le cancer sont dites <b>conductrices</b> (en anglais, <i>drivers</i>) ;</li><li>la plupart des autres sont des <b>passagères</b>, sans effet.</li></ul>
<p>C’est pour ça que le risque augmente avec l’âge, et qu’une mutation héritée, qui donne une étape d’avance, fait souvent apparaître le cancer plus tôt.</p>`,
        y: 'Lance la chronologie, puis recommence avec une mutation héritée.',
        k: 'Cancer = accumulation de plusieurs mutations conductrices dans une même lignée de cellules, au fil des années.' }
    ]
  });
})();
