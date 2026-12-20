/* Lesson and step engine: routing, scene switching, transitions. */
(() => {
  const { $, $$, reduce, makeBag } = MC;
  const LESSONS = MC.lessons;

  let seen = {};
  try { seen = JSON.parse(localStorage.getItem('mc-seen') || '{}'); } catch (error) { /* private mode */ }
  const remember = key => {
    seen[key] = 1;
    try { localStorage.setItem('mc-seen', JSON.stringify(seen)); } catch (error) { /* ignore */ }
  };

  /* Runtime of the open lesson */
  let active = null;

  const parseHash = () => {
    const match = location.hash.slice(1).match(/^([a-z]+)(?:-(\d+))?$/);
    let lessonIndex = match ? LESSONS.findIndex(l => l.id === match[1]) : 0;
    if (lessonIndex < 0) lessonIndex = 0;
    const steps = LESSONS[lessonIndex].steps.length;
    const stepIndex = Math.min(Math.max(match && match[2] ? +match[2] - 1 : 0, 0), steps - 1);
    return { lessonIndex, stepIndex };
  };

  const hashFor = (lessonIndex, stepIndex) => `#${LESSONS[lessonIndex].id}-${stepIndex + 1}`;
  MC.go = (lessonId, step = 1) => {
    const index = LESSONS.findIndex(l => l.id === lessonId);
    if (index >= 0) location.hash = hashFor(index, step - 1);
  };

  function openLesson(lessonIndex) {
    if (active) {
      active.stepBag.kill();
      Object.entries(active.scenes).forEach(([key, scene]) => {
        const def = active.lesson.scenes[key];
        if (def.leave) def.leave(scene.state);
      });
      active.lessonBag.kill();
    }
    const lesson = LESSONS[lessonIndex];
    $('#stage').innerHTML = '';
    active = {
      lesson, lessonIndex,
      scenes: {}, current: null, stepIndex: -1,
      lessonBag: makeBag(), stepBag: makeBag()
    };
    $('#nav').innerHTML = LESSONS.map((l, i) => {
      const done = l.steps.every((_, s) => seen[`${l.id}-${s}`]);
      return `<a class="chip ${i === lessonIndex ? 'on' : ''} ${done && i !== lessonIndex ? 'done' : ''}" href="${hashFor(i, 0)}" ${i === lessonIndex ? 'aria-current="page"' : ''}><b>${i + 1}</b>${l.title}</a>`;
    }).join('');
    $('#lkick').textContent = `Leçon ${lessonIndex + 1} sur ${LESSONS.length}`;
    $('#ltitle').textContent = lesson.title;
    const chip = $('.chip.on');
    if (chip) chip.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function sceneFor(key) {
    if (!active.scenes[key]) {
      const el = document.createElement('div');
      el.className = 'layer';
      $('#stage').appendChild(el);
      const state = active.lesson.scenes[key].build(el, active.lessonBag);
      active.scenes[key] = { el, state };
    }
    return active.scenes[key];
  }

  function showStep(stepIndex) {
    const { lesson, lessonIndex } = active;
    const step = lesson.steps[stepIndex];
    const forward = stepIndex >= active.stepIndex;
    active.stepIndex = stepIndex;
    remember(`${lesson.id}-${stepIndex}`);

    /* text */
    $('#dots').innerHTML = lesson.steps.map((s, i) =>
      `<a href="${hashFor(lessonIndex, i)}" class="${i === stepIndex ? 'on' : seen[`${lesson.id}-${i}`] ? 'seen' : ''}" aria-label="Étape ${i + 1} : ${s.t}" ${i === stepIndex ? 'aria-current="step"' : ''}>${i + 1}</a>`
    ).join('');
    $('#stitle').textContent = step.t;
    $('#sbody').innerHTML = step.b;
    $('#stry').hidden = !step.y;
    $('#stry').innerHTML = step.y ? `<b>À toi de jouer</b>${step.y}` : '';
    $('#skeep').hidden = !step.k;
    $('#skeep').innerHTML = step.k ? `<b>À retenir</b>${step.k}` : '';
    if (!reduce) {
      gsap.fromTo(['#stitle', '#sbody', '#stry', '#skeep'],
        { opacity: 0, x: forward ? 24 : -24 },
        { opacity: 1, x: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' });
    }

    /* pager */
    const prev = $('#prev');
    const next = $('#next');
    const lastStep = stepIndex === lesson.steps.length - 1;
    const lastLesson = lessonIndex === LESSONS.length - 1;
    prev.hidden = stepIndex === 0 && lessonIndex === 0;
    prev.textContent = stepIndex === 0 ? '← Leçon précédente' : '← Précédent';
    next.hidden = lastStep && lastLesson;
    next.textContent = lastStep ? `Leçon suivante : ${lastLesson ? '' : LESSONS[lessonIndex + 1].title} →` : 'Suivant →';

    /* scene */
    active.stepBag.kill();
    active.stepBag = makeBag();
    const previousKey = active.current;
    const scene = sceneFor(step.scene);
    const def = lesson.scenes[step.scene];
    const enter = () => def.enter(scene.state, step.mode || {}, active.stepBag);
    if (previousKey === step.scene) {
      enter();
      return;
    }
    const old = previousKey && active.scenes[previousKey];
    active.current = step.scene;
    const reveal = () => {
      if (old) {
        old.el.classList.remove('on');
        const oldDef = lesson.scenes[previousKey];
        if (oldDef.leave) oldDef.leave(old.state);
      }
      scene.el.classList.add('on');
      enter();
      if (!reduce) gsap.fromTo(scene.el, { opacity: 0, scale: 0.97, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    };
    reveal();
  }

  function route() {
    const { lessonIndex, stepIndex } = parseHash();
    const lessonChanged = !active || active.lessonIndex !== lessonIndex;
    if (lessonChanged) openLesson(lessonIndex);
    showStep(stepIndex);
    if (lessonChanged && route.ran) {
      $('nav.lessons').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    }
    route.ran = true;
  }

  const move = delta => {
    const { lessonIndex, stepIndex } = parseHash();
    const steps = LESSONS[lessonIndex].steps.length;
    if (delta > 0) {
      if (stepIndex < steps - 1) location.hash = hashFor(lessonIndex, stepIndex + 1);
      else if (lessonIndex < LESSONS.length - 1) location.hash = hashFor(lessonIndex + 1, 0);
    } else if (stepIndex > 0) {
      location.hash = hashFor(lessonIndex, stepIndex - 1);
    } else if (lessonIndex > 0) {
      location.hash = hashFor(lessonIndex - 1, 0);
    }
  };

  $('#next').onclick = () => move(1);
  $('#prev').onclick = () => move(-1);
  addEventListener('keydown', event => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  });
  addEventListener('hashchange', route);
  route();
})();
