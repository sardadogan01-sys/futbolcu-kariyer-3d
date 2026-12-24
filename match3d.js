/* =====================================================================
   MATCH3D.JS — Three.js Hibrit 3D Kritik An & Penaltı Motoru
   WebGL/CDN erişilemezse otomatik olarak 2D fallback döndürür.
   ===================================================================== */
'use strict';

window.Match3D = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function fallback2D(opts) {
    return new Promise(resolve => {
      const o = document.querySelector('#overlay');
      const W = 320, H = 180;
      o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="icon">${opts.mode === 'penalty' ? '🥅' : '⚡'}</div>
        <h3>${opts.title}</h3>
        <div class="body">
          <p class="small">${opts.prompt}</p>
          <canvas id="m3dFallback" width="${W}" height="${H}" style="width:100%;border-radius:12px;border:1px solid #24392c;background:#134e2a;display:block;margin:8px 0"></canvas>
          <div class="row" style="justify-content:center">
            <button class="btn sm" data-dir="left">⬅️ Sol</button>
            <button class="btn sm" data-dir="center">⬆️ Orta</button>
            <button class="btn sm" data-dir="right">➡️ Sağ</button>
          </div>
        </div>
      </div>`;
      o.classList.add('show');
      const cvs = o.querySelector('#m3dFallback');
      const ctx = cvs.getContext('2d');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.strokeRect(70, 18, 180, 56);
      ctx.fillStyle = '#ffcf4a';
      ctx.beginPath(); ctx.arc(160, 56, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(160, 152, 7, 0, Math.PI * 2); ctx.fill();

      o.querySelectorAll('[data-dir]').forEach(b => {
        b.onclick = () => {
          const dir = b.dataset.dir;
          const base = opts.skill ?? 70;
          const ok = Math.random() < clamp(0.45 + (base - 65) * 0.01 + (dir !== 'center' ? 0.08 : 0), 0.15, 0.9);
          o.classList.remove('show');
          o.innerHTML = '';
          resolve({ ok, msg: ok ? (opts.isKeeper ? '3D Kurtarış! Kaleyi gole kapattın!' : '3D GOOOOL! Köşeye harika vuruş!') : (opts.isKeeper ? 'Top ağlara gitti...' : 'Direk / kaleci engelledi!') });
        };
      });
    });
  }

  async function play(opts) {
    const THREE = window.THREE;
    if (!THREE || !THREE.WebGLRenderer) return fallback2D(opts);

    return new Promise(resolve => {
      const o = document.querySelector('#overlay');
      const weather = opts.weather || 'Açık';
      o.innerHTML = `<div class="modal" role="dialog" aria-modal="true">
        <div class="icon">🏟️</div>
        <h3>${opts.title} <span class="pill gold">${weather}</span></h3>
        <div class="body">
          <p class="small">${opts.prompt}</p>
          <div id="m3dStage" style="width:100%;height:220px;border-radius:12px;overflow:hidden;border:1px solid #24392c;background:#081610;touch-action:none;position:relative"></div>
          <div class="row" style="justify-content:center;margin-top:8px">
            <button class="btn sm" data-dir="left">⬅️ Sol Üst/Köşe</button>
            <button class="btn sm" data-dir="center">⬆️ Orta</button>
            <button class="btn sm" data-dir="right">➡️ Sağ Üst/Köşe</button>
          </div>
        </div>
      </div>`;
      o.classList.add('show');

      const host = o.querySelector('#m3dStage');
      let renderer, raf = null, done = false, shot = false;

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(host.clientWidth || 360, host.clientHeight || 220);
        host.appendChild(renderer.domElement);
      } catch (e) {
        o.classList.remove('show');
        o.innerHTML = '';
        return resolve(fallback2D(opts));
      }

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(weather === 'Yağmurlu' ? 0x1b2d2b : 0x0b1d14, 0.022);

      const camera = new THREE.PerspectiveCamera(48, (host.clientWidth || 360) / (host.clientHeight || 220), 0.1, 120);
      camera.position.set(0, 4.2, 16.5);
      camera.lookAt(0, 1.4, -4);

      const hemi = new THREE.HemisphereLight(0xffffff, 0x1b4332, 1.15);
      scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xfff4d6, 1.25);
      dir.position.set(8, 16, 10);
      scene.add(dir);

      // Saha
      const pitch = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 34),
        new THREE.MeshStandardMaterial({ color: 0x1f6f3a, roughness: 0.85 })
      );
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.set(0, 0, -2);
      scene.add(pitch);

      // Kale direkleri
      const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.3 });
      const goalZ = -11.5, goalW = 7.32, goalH = 2.44;
      const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, goalH, 12), postMat);
      leftPost.position.set(-goalW / 2, goalH / 2, goalZ);
      const rightPost = leftPost.clone();
      rightPost.position.x = goalW / 2;
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, goalW + 0.22, 12), postMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.set(0, goalH, goalZ);
      scene.add(leftPost, rightPost, crossbar);

      // Kale ağı (tel kafes)
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(goalW, goalH, 2.1),
        new THREE.MeshBasicMaterial({ color: 0xd1fae5, wireframe: true, transparent: true, opacity: 0.25 })
      );
      net.position.set(0, goalH / 2, goalZ - 1.05);
      scene.add(net);

      // Kaleci
      const keeper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.36, 1.05, 6, 10),
        new THREE.MeshStandardMaterial({ color: 0xffcf4a, roughness: 0.4 })
      );
      keeper.position.set(0, 0.9, goalZ + 0.45);
      scene.add(keeper);

      // Savunma duvarı (kritik anda)
      const wall = [];
      if (opts.mode !== 'penalty') {
        [-1.3, 0, 1.3].forEach((x, idx) => {
          const m = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.34, 1.0, 6, 10),
            new THREE.MeshStandardMaterial({ color: 0xff5d67, roughness: 0.5 })
          );
          m.position.set(x, 0.85, -3.5 - (idx % 2) * 0.6);
          scene.add(m);
          wall.push(m);
        });
      }

      // Top
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
      );
      ball.position.set(0, 0.28, 7.5);
      scene.add(ball);

      // Hedef imleci
      const target = new THREE.Mesh(
        new THREE.RingGeometry(0.22, 0.36, 20),
        new THREE.MeshBasicMaterial({ color: 0xb7f34a, side: THREE.DoubleSide })
      );
      target.position.set(0, 1.0, goalZ + 0.05);
      scene.add(target);

      let aimX = 0, aimY = 1.0, keeperTargetX = 0, t = 0, okResult = false;
      let dragStart = null;

      function launch(dir) {
        if (shot || done) return;
        shot = true;
        aimX = dir === 'left' ? -2.7 : dir === 'right' ? 2.7 : 0;
        aimY = dir === 'center' ? 1.55 : 1.05;
        target.position.set(aimX, aimY, goalZ + 0.05);

        const aiDir = ['left', 'center', 'right'][Math.floor(Math.random() * 3)];
        keeperTargetX = aiDir === 'left' ? -2.5 : aiDir === 'right' ? 2.5 : 0;

        const skillBonus = ((opts.skill || 70) - 65) * 0.008;
        if (opts.isKeeper) {
          keeperTargetX = aimX;
          okResult = Math.random() < clamp(0.76 + skillBonus, 0.35, 0.95);
        } else {
          const beaten = Math.abs(keeperTargetX - aimX) > 1.3;
          okResult = beaten ? Math.random() < clamp(0.84 + skillBonus, 0.5, 0.97) : Math.random() < clamp(0.32 + skillBonus, 0.15, 0.72);
        }
      }

      const dom = renderer.domElement;
      dom.onpointerdown = e => { dragStart = { x: e.clientX, y: e.clientY }; };
      dom.onpointerup = e => {
        if (!dragStart) return;
        const dx = e.clientX - dragStart.x;
        dragStart = null;
        launch(dx < -22 ? 'left' : dx > 22 ? 'right' : 'center');
      };
      o.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => launch(b.dataset.dir));

      function finish() {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        renderer.dispose();
        setTimeout(() => {
          o.classList.remove('show');
          o.innerHTML = '';
          resolve({
            ok: okResult,
            msg: okResult
              ? (opts.isKeeper ? '3D Kurtarış! Kaleyi gole kapattın!' : '3D GOOOOL! Köşeye harika vuruş!')
              : (opts.isKeeper ? 'Top ağlara gitti...' : 'Direk / kaleci engelledi!')
          });
        }, 550);
      }

      function animate() {
        raf = requestAnimationFrame(animate);
        wall.forEach((m, i) => {
          m.position.x = Math.sin(performance.now() * 0.002 + i) * 1.4;
        });
        if (shot && !done) {
          t = Math.min(1, t + 0.032);
          const curve = Math.sin(t * Math.PI) * 2.2;
          ball.position.x = THREE.MathUtils.lerp(0, aimX, t) + (aimX < 0 ? -0.35 : aimX > 0 ? 0.35 : 0) * Math.sin(t * Math.PI);
          ball.position.y = THREE.MathUtils.lerp(0.28, okResult ? aimY : 2.85, t) + curve * 0.35;
          ball.position.z = THREE.MathUtils.lerp(7.5, okResult ? goalZ - 0.6 : goalZ + 0.1, t);
          ball.rotation.x += 0.35;
          keeper.position.x = THREE.MathUtils.lerp(keeper.position.x, keeperTargetX, 0.14);
          if (t >= 1) finish();
        }
        renderer.render(scene, camera);
      }
      animate();
    });
  }

  return { play };
})();
