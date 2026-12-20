/* Shared helpers: DOM, animation bags, genetic code, 3D viewers. */
window.MC = (() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (min, max) => min + Math.random() * (max - min);
  const pickOne = list => list[Math.floor(Math.random() * list.length)];

  /* A bag collects everything a scene starts, so one call stops it all. */
  function makeBag() {
    const stoppers = [];
    return {
      tl(options) {
        const timeline = gsap.timeline(options);
        stoppers.push(() => timeline.kill());
        return timeline;
      },
      to(target, vars) {
        const tween = gsap.to(target, vars);
        stoppers.push(() => tween.kill());
        return tween;
      },
      every(fn, ms) {
        const id = setInterval(fn, ms);
        stoppers.push(() => clearInterval(id));
        return id;
      },
      later(fn, ms) {
        const id = setTimeout(fn, ms);
        stoppers.push(() => clearTimeout(id));
        return id;
      },
      tick(fn) {
        gsap.ticker.add(fn);
        stoppers.push(() => gsap.ticker.remove(fn));
      },
      add(fn) {
        stoppers.push(fn);
      },
      kill() {
        while (stoppers.length) {
          try { stoppers.pop()(); } catch (error) { /* already stopped */ }
        }
      }
    };
  }

  /* ---------- genetic code ---------- */
  const BASES = 'TCAG';
  const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const translate = codon => {
    const dna = codon.replace(/U/g, 'T');
    const index = BASES.indexOf(dna[0]) * 16 + BASES.indexOf(dna[1]) * 4 + BASES.indexOf(dna[2]);
    return CODE[index];
  };
  const AA = {
    A: ['Ala', 'alanine'], R: ['Arg', 'arginine'], N: ['Asn', 'asparagine'], D: ['Asp', 'acide aspartique'],
    C: ['Cys', 'cystéine'], E: ['Glu', 'acide glutamique'], Q: ['Gln', 'glutamine'], G: ['Gly', 'glycine'],
    H: ['His', 'histidine'], I: ['Ile', 'isoleucine'], L: ['Leu', 'leucine'], K: ['Lys', 'lysine'],
    M: ['Met', 'méthionine'], F: ['Phe', 'phénylalanine'], P: ['Pro', 'proline'], S: ['Ser', 'sérine'],
    T: ['Thr', 'thréonine'], W: ['Trp', 'tryptophane'], Y: ['Tyr', 'tyrosine'], V: ['Val', 'valine'],
    '*': ['Stop', 'codon stop']
  };
  const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
  /* Real start of the human KRAS coding sequence, codons 1–13 */
  const KRAS = ['ATG', 'ACT', 'GAA', 'TAT', 'AAA', 'CTT', 'GTG', 'GTA', 'GTT', 'GGA', 'GCT', 'GGT', 'GGC'];
  const BASE_COLOR = { A: 'var(--A)', T: 'var(--T)', U: 'var(--T)', G: 'var(--G)', C: 'var(--C)' };
  const tile = (letter, size = 26) =>
    `<span class="base b${letter}" style="width:${size}px;font-size:${Math.round(size * 0.55)}px">${letter}</span>`;

  /* ---------- 3D ---------- */
  const ATOM_STYLE = {
    H: ['#eef0f4', 0.25], C: ['#4a5068', 0.4], O: ['#e03131', 0.4],
    N: ['#2f74e0', 0.4], P: ['#f08c00', 0.46], S: ['#f2c200', 0.46]
  };
  const has3D = (() => {
    try {
      const canvas = document.createElement('canvas');
      return !!(window.THREE && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (error) {
      return false;
    }
  })();

  function Viewer3D(host, { autoRotate = true } = {}) {
    host.classList.add('v3d');
    if (!has3D) {
      host.innerHTML = '<p class="cap" style="padding:20px">La 3D ne peut pas s’afficher sur cet appareil.</p>';
      return null;
    }
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 500);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x404860, 0.95));
    const sun = new THREE.DirectionalLight(0xffffff, 0.75);
    sun.position.set(6, 9, 12);
    scene.add(sun);
    const root = new THREE.Group();
    scene.add(root);
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.autoRotate = autoRotate && !reduce;
    controls.autoRotateSpeed = 1.4;

    let running = false;
    let frameId = 0;
    const onFrame = [];
    const resize = () => {
      const width = host.clientWidth || 300;
      const height = host.clientHeight || 300;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const frame = () => {
      if (!running) return;
      controls.update();
      onFrame.forEach(fn => fn());
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(frame);
    };

    return {
      root, camera, controls, onFrame,
      fit(radius) {
        const distance = radius / Math.sin((camera.fov * Math.PI) / 360) * 1.1;
        camera.position.set(0, radius * 0.15, distance);
        controls.target.set(0, 0, 0);
        controls.minDistance = distance * 0.45;
        controls.maxDistance = distance * 2.2;
        controls.update();
      },
      clear() {
        onFrame.length = 0;
        root.rotation.set(0, 0, 0);
        while (root.children.length) {
          const child = root.children.pop();
          child.traverse(node => {
            if (node.geometry) node.geometry.dispose();
            if (node.material) node.material.dispose();
          });
        }
      },
      start() {
        if (running) return;
        running = true;
        resize();
        frame();
      },
      stop() {
        running = false;
        cancelAnimationFrame(frameId);
      },
      dispose() {
        this.stop();
        this.clear();
        observer.disconnect();
        controls.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }

  const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, transparent: true });

  function cylinderBetween(from, to, radius, color) {
    const direction = new THREE.Vector3().subVectors(to, from);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, direction.length(), 12), material(color));
    mesh.position.copy(from).addScaledVector(direction, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  /* Ball-and-stick molecule from window.MOLS */
  function buildMol(viewer, key) {
    viewer.clear();
    const data = window.MOLS[key];
    const atoms = [];
    const bonds = [];
    let radius = 1;
    data.a.forEach(([element, x, y, z, group]) => {
      const [color, size] = ATOM_STYLE[element];
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(size, 28, 20), material(color));
      sphere.position.set(x, y, z);
      sphere.userData = { group, color };
      viewer.root.add(sphere);
      atoms.push(sphere);
      radius = Math.max(radius, Math.hypot(x, y, z) + 0.8);
    });
    data.b.forEach(([i, j, order]) => {
      const a = atoms[i].position;
      const b = atoms[j].position;
      const offsets = order === 2 ? [-0.09, 0.09] : [0];
      let side = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3(0, 0, 1));
      side = side.length() < 1e-3 ? new THREE.Vector3(1, 0, 0) : side.normalize();
      offsets.forEach(offset => {
        const shift = side.clone().multiplyScalar(offset);
        const stick = cylinderBetween(a.clone().add(shift), b.clone().add(shift), order === 2 ? 0.07 : 0.1, '#9aa1b8');
        stick.userData = { ends: [atoms[i].userData.group, atoms[j].userData.group] };
        viewer.root.add(stick);
        bonds.push(stick);
      });
    });
    viewer.fit(radius);
    if (!reduce) {
      atoms.concat(bonds).forEach((mesh, index) => {
        mesh.scale.setScalar(0.001);
        gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.55, delay: index * 0.012, ease: 'back.out(2)' });
      });
      viewer.root.rotation.y = -1.2;
      gsap.to(viewer.root.rotation, { y: 0, duration: 1.4, ease: 'power3.out' });
    }

    /* Dim every atom outside `group`, or paint groups with their own colors. */
    const paint = (mesh, color, opacity) => {
      const target = new THREE.Color(color);
      gsap.to(mesh.material.color, { r: target.r, g: target.g, b: target.b, duration: 0.5 });
      gsap.to(mesh.material, { opacity, duration: 0.5 });
    };
    return {
      highlight(group, color) {
        atoms.forEach(atom => {
          const inside = !group || atom.userData.group === group;
          paint(atom, inside && group && color ? color : atom.userData.color, inside ? 1 : 0.14);
        });
        bonds.forEach(bond => {
          const inside = !group || bond.userData.ends.every(g => g === group);
          paint(bond, '#9aa1b8', inside ? 1 : 0.1);
        });
      },
      paintGroups(colors) {
        atoms.forEach(atom => paint(atom, colors[atom.userData.group] || atom.userData.color, 1));
        bonds.forEach(bond => paint(bond, '#9aa1b8', 1));
      }
    };
  }

  /* Procedural B-DNA: 10.5 base pairs per turn, strands about 2 nm apart. */
  function buildHelix(viewer, sequence) {
    viewer.clear();
    const rise = 0.34 * 3;
    const radius = 1.0 * 3;
    const turn = (2 * Math.PI) / 10.5;
    const groove = 2.3;
    const height = (sequence.length - 1) * rise;
    const strand = (offset, color) => {
      const points = [];
      for (let t = 0; t <= sequence.length - 1; t += 0.25) {
        const angle = t * turn + offset;
        points.push(new THREE.Vector3(radius * Math.cos(angle), t * rise - height / 2, radius * Math.sin(angle)));
      }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 240, 0.28, 10, false), material(color));
      viewer.root.add(tube);
    };
    strand(0, '#2b3a6e');
    strand(groove, '#7a86b8');
    const rungs = [];
    sequence.split('').forEach((base, i) => {
      const y = i * rise - height / 2;
      const a1 = i * turn;
      const a2 = a1 + groove;
      const p1 = new THREE.Vector3(radius * Math.cos(a1), y, radius * Math.sin(a1));
      const p2 = new THREE.Vector3(radius * Math.cos(a2), y, radius * Math.sin(a2));
      const middle = p1.clone().lerp(p2, 0.5);
      const colors = { A: '#1f9a57', T: '#e07a00', G: '#7a4cc2', C: '#1c7ed6' };
      const half1 = cylinderBetween(p1, middle.clone().lerp(p1, 0.06), 0.22, colors[base]);
      const half2 = cylinderBetween(p2, middle.clone().lerp(p2, 0.06), 0.22, colors[COMP[base]]);
      [p1, p2].forEach(p => {
        const phosphate = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), material('#f08c00'));
        phosphate.position.copy(p);
        viewer.root.add(phosphate);
      });
      viewer.root.add(half1, half2);
      rungs.push(half1, half2);
    });
    viewer.fit(height / 2 + 2);
    viewer.camera.position.set(0, 0, viewer.camera.position.z);
    viewer.root.rotation.z = 0.12;
    if (!reduce) {
      rungs.forEach((rung, index) => {
        rung.scale.set(0.001, 0.001, 0.001);
        gsap.to(rung.scale, { x: 1, y: 1, z: 1, duration: 0.4, delay: 0.3 + index * 0.025, ease: 'back.out(2)' });
      });
    }
    return { rungs };
  }

  /* A bead chain that can morph between shapes (stretched, helix, folded). */
  function buildChain(viewer, pattern) {
    viewer.clear();
    const count = pattern.length;
    const shapes = {
      line: pattern.split('').map((_, i) => new THREE.Vector3((i - count / 2) * 1.05, Math.sin(i * 0.9) * 0.35, 0)),
      helix: pattern.split('').map((_, i) => {
        const angle = (i * 100 * Math.PI) / 180;
        return new THREE.Vector3(1.6 * Math.cos(angle), (i - count / 2) * 0.38, 1.6 * Math.sin(angle));
      }),
      globule: pattern.split('').map((type, i) => {
        const longitude = i * 1.15;
        const latitude = -1.25 + (2.5 * i) / (count - 1);
        const r = type === 'H' ? 1.35 : 2.7;
        return new THREE.Vector3(r * Math.cos(latitude) * Math.cos(longitude), r * Math.sin(latitude), r * Math.cos(latitude) * Math.sin(longitude));
      })
    };
    const beads = pattern.split('').map((type, i) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), material(type === 'H' ? '#e07a00' : '#1c7ed6'));
      bead.position.copy(shapes.line[i]);
      viewer.root.add(bead);
      return bead;
    });
    const links = beads.slice(1).map(() => {
      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 8), material('#9aa1b8'));
      viewer.root.add(link);
      return link;
    });
    const up = new THREE.Vector3(0, 1, 0);
    const syncLinks = () => {
      links.forEach((link, i) => {
        const a = beads[i].position;
        const b = beads[i + 1].position;
        const direction = new THREE.Vector3().subVectors(b, a);
        link.position.copy(a).addScaledVector(direction, 0.5);
        link.scale.set(1, direction.length(), 1);
        link.quaternion.setFromUnitVectors(up, direction.normalize());
      });
    };
    syncLinks();
    viewer.onFrame.push(syncLinks);
    viewer.fit(count * 0.55);
    const zoom = { line: 1, helix: 1.45, globule: 2.4 };
    return {
      morph(shape) {
        const z = zoom[shape];
        gsap.to(viewer.root.scale, { x: z, y: z, z, duration: reduce ? 0 : 1.6, ease: 'power2.inOut' });
        beads.forEach((bead, i) => {
          const target = shapes[shape][i];
          gsap.to(bead.position, {
            x: target.x, y: target.y, z: target.z,
            duration: reduce ? 0 : 1.6, delay: reduce ? 0 : i * 0.02, ease: 'power2.inOut'
          });
        });
      }
    };
  }

  /* Generic scene: a 3D viewer with buttons that switch molecules or highlight groups. */
  function molScene() {
    return {
      build(el, lessonBag) {
        el.innerHTML = '<div class="holder"></div><div class="ctl" data-k="mols"></div><div class="ctl" data-k="groups"></div><p class="msg" data-k="msg"></p><p class="cap">Fais glisser pour tourner, pince ou molette pour zoomer.</p>';
        const viewer = Viewer3D($('.holder', el));
        if (viewer) lessonBag.add(() => viewer.dispose());
        return { el, viewer, current: null, mol: null };
      },
      enter(state, mode) {
        const { el, viewer } = state;
        const molsRow = $('[data-k=mols]', el);
        const groupsRow = $('[data-k=groups]', el);
        const msg = $('[data-k=msg]', el);
        const show = key => {
          if (!viewer) return;
          state.current = key;
          state.mol = buildMol(viewer, key);
          $$('button', molsRow).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
          msg.innerHTML = (mode.notes && mode.notes[key]) || '';
          if (mode.paint) state.mol.paintGroups(mode.paint);
          $$('button', groupsRow).forEach(b => b.setAttribute('aria-pressed', 'false'));
        };
        molsRow.innerHTML = mode.mols.length > 1
          ? mode.mols.map(([label, key]) => `<button class="btn" data-key="${key}">${label}</button>`).join('')
          : '';
        groupsRow.innerHTML = (mode.groups || [])
          .map(([label, group, color]) => `<button class="btn" data-group="${group}" data-color="${color || ''}">${label}</button>`).join('');
        $$('button', molsRow).forEach(b => (b.onclick = () => show(b.dataset.key)));
        $$('button', groupsRow).forEach(b => (b.onclick = () => {
          if (!state.mol) return;
          const group = b.dataset.group || null;
          state.mol.highlight(group, b.dataset.color || null);
          $$('button', groupsRow).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          if (mode.groupNotes) msg.innerHTML = mode.groupNotes[b.dataset.group] || '';
        }));
        if (viewer) viewer.start();
        show(mode.start || mode.mols[0][1]);
      },
      leave(state) {
        if (state.viewer) state.viewer.stop();
      }
    };
  }

  return {
    $, $$, reduce, rand, pickOne, makeBag,
    translate, AA, COMP, KRAS, BASE_COLOR, tile,
    has3D, Viewer3D, buildMol, buildHelix, buildChain, molScene,
    lessons: [],
    go: () => {}
  };
})();
