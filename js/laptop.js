(() => {
  const THREE_URL =
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
  const DEFAULTS = {
    screenImage: "",
    fit: "cover",
    screenBackground: "#05070a",
    width: 700,
    height: 480,
    depth: 30,
    color: "#a7afba",
    openAngle: 105,
    tilt: 18,
    rotationIntensity: 12,
    animationSpeed: 1,
    floatIntensity: 8,
    respectReducedMotion: true,
  };

  const W = 10;
  const SW = 9.66;
  const SH = SW / 1.6;
  const LID_H = SH + 0.64;
  const D = LID_H + 0.1;
  const LID_T = 0.15;
  const GAP = 0.1;
  const RAD = Math.PI / 180;

  const keys = (s) => s.split(" ").map((k) => [k, 1]);
  const ROWS = [
    keys("esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ⏻").map(([k]) => [
      k,
      15 / 14,
    ]),
    [...keys("` 1 2 3 4 5 6 7 8 9 0 - ="), ["⌫", 2]],
    [["tab", 1.5], ...keys("Q W E R T Y U I O P [ ]"), ["\\", 1.5]],
    [["caps", 1.75], ...keys("A S D F G H J K L ; '"), ["enter", 2.25]],
    [["shift", 2.25], ...keys("Z X C V B N M , . /"), ["shift", 2.75]],
    [
      ...keys("fn ctrl alt"),
      ["cmd", 1.25],
      ["", 5.5],
      ["cmd", 1.25],
      ["alt", 1],
      ...keys("◀ ▲▼ ▶"),
    ],
  ];
  let three;

  window.createLaptop = function (selector, options = {}) {
    const target =
      typeof selector === "string"
        ? document.querySelector(selector)
        : selector;
    if (!target)
      throw new Error("createLaptop: elemento não encontrado: " + selector);

    const cfg = { ...DEFAULTS, ...options };
    const el = (cls, parent) =>
      parent.appendChild(
        Object.assign(document.createElement("div"), { className: cls }),
      );
    const oldPosition = target.style.position;
    if (getComputedStyle(target).position === "static")
      target.style.position = "relative";
    const ruler = el("laptop3d-ruler", target);
    const root = el("laptop3d", target);
    const shadow = el("laptop3d-shadow", root);
    root.setAttribute("role", "img");
    const describe = () =>
      root.setAttribute("aria-label", cfg.label || "Notebook 3D em movimento");
    describe();

    let T, renderer, scene, camera, laptop, envRT, screenTex, sheenTex;
    let resizeObs, viewObs, cache, corners;
    let raf = 0,
      dead = false,
      visible = true,
      last = 0,
      time = 0,
      imageToken = 0;
    let size = { w: 700, h: 480 };
    const canvas2d = document.createElement("canvas");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const calm = () => cfg.respectReducedMotion && reduced.matches;
    const amplitude = () =>
      Math.min(Math.abs(cfg.rotationIntensity), 30) * (calm() ? 0.45 : 1);
    const lift = () => Math.min(Math.abs(cfg.floatIntensity), 30) * 0.02;

    function measure() {
      const css = (v) => (typeof v === "number" ? v + "px" : v);
      ruler.style.width = css(cfg.width);
      ruler.style.height = css(cfg.height);
      const w = ruler.offsetWidth || 700;
      size = { w, h: ruler.offsetHeight || w * 0.68 };
      ruler.style.width = ruler.style.height = "0";
      root.style.width = size.w + "px";
      root.style.aspectRatio = `${size.w} / ${size.h}`;
    }

    function roundRect(w, h, r) {
      const s = new T.Shape(),
        x = w / 2,
        y = h / 2;
      r = Math.min(r, x, y);
      s.moveTo(-x + r, -y);
      s.lineTo(x - r, -y);
      s.quadraticCurveTo(x, -y, x, -y + r);
      s.lineTo(x, y - r);
      s.quadraticCurveTo(x, y, x - r, y);
      s.lineTo(-x + r, y);
      s.quadraticCurveTo(-x, y, -x, y - r);
      s.lineTo(-x, -y + r);
      s.quadraticCurveTo(-x, -y, -x + r, -y);
      return s;
    }

    function slab(w, h, r, t, bevel) {
      const g = new T.ExtrudeGeometry(roundRect(w, h, r), {
        depth: t - bevel * 2,
        curveSegments: 8,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelOffset: -bevel,
        bevelSegments: 3,
      });
      return g.translate(0, 0, -(t - bevel * 2) / 2);
    }

    function add(parent, geometry, material, x = 0, y = 0, z = 0) {
      const m = new T.Mesh(geometry, material);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    }

    function flat(parent, w, h, r, material, x, y, z) {
      const g = new T.ShapeGeometry(roundRect(w, h, r), 6);
      const p = g.attributes.position,
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++)
        uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
      return add(parent, g, material, x, y, z);
    }

    function deck(parent, w, d, r, material, x, y, z) {
      const m = flat(parent, w, d, r, material, x, y, z);
      m.rotation.x = -Math.PI / 2;
      return m;
    }

    const standard = (color, roughness, metalness = 0, extra = {}) =>
      new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });

    function canvasTexture(canvas) {
      const t = new T.CanvasTexture(canvas);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    }

    function disposeLaptop() {
      if (!laptop) return;
      laptop.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      scene.remove(laptop);
      laptop = null;
    }

    function buildKeyboard(body, z0) {
      const width = 8.8,
        unit = width / 15,
        gap = 0.07;
      const depths = [0.32, 0.56, 0.56, 0.56, 0.56, 0.56];
      const total = depths.reduce((a, b) => a + b);
      deck(
        body,
        width + 0.12,
        total + 0.12,
        0.12,
        standard(0x171a20, 0.7, 0.3, { envMapIntensity: 0.4 }),
        0,
        0.003,
        z0 + total / 2,
      );

      const legend = document.createElement("canvas");
      const k = 1600 / width;
      legend.width = 1600;
      legend.height = Math.round(total * k);
      const ctx = legend.getContext("2d");
      ctx.fillStyle = "#d5d9e0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const material = standard(0x0b0d11, 0.55, 0.15, {
        envMapIntensity: 0.3,
      });
      const shapes = new Map();
      const key = (label, x, z, w, d) => {
        const id = w.toFixed(3) + "/" + d.toFixed(3);
        if (!shapes.has(id))
          shapes.set(id, slab(w, d, 0.06, 0.07, 0.018).rotateX(-Math.PI / 2));
        add(body, shapes.get(id), material, x, 0.04, z0 + z);
        const small = label.length > 1 || d < 0.3;
        ctx.font = `500 ${small ? 28 : 44}px system-ui, sans-serif`;
        ctx.fillText(label, (x + width / 2) * k, z * k);
      };

      let z = 0;
      ROWS.forEach((row, i) => {
        const d = depths[i];
        let x = -width / 2;
        row.forEach(([label, units]) => {
          const w = units * unit,
            cx = x + w / 2;
          if (label === "▲▼") {
            const half = d / 2 - gap / 2;
            key("▲", cx, z + half / 2 + gap / 4, w - gap, half - gap / 3);
            key("▼", cx, z + d - half / 2 - gap / 4, w - gap, half - gap / 3);
          } else key(label, cx, z + d / 2, w - gap, d - gap);
          x += w;
        });
        z += d;
      });

      deck(
        body,
        width,
        total,
        0,
        new T.MeshBasicMaterial({
          map: canvasTexture(legend),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          opacity: 0.95,
        }),
        0,
        0.078,
        z0 + total / 2,
      );
    }

    function buildSpeakers(body, z0) {
      const cols = 4,
        rows = 34;
      const dots = new T.InstancedMesh(
        new T.CircleGeometry(0.022, 8).rotateX(-Math.PI / 2),
        standard(0x22262d, 0.8),
        cols * rows * 2,
      );
      const m = new T.Matrix4();
      let i = 0;
      [-1, 1].forEach((side) => {
        for (let c = 0; c < cols; c++)
          for (let r = 0; r < rows; r++)
            dots.setMatrixAt(
              i++,
              m.makeTranslation(
                side * (4.58 + c * 0.085),
                0.004,
                z0 + 0.1 + r * 0.088,
              ),
            );
      });
      body.add(dots);
    }

    function build() {
      disposeLaptop();
      const thick = Math.min(Math.max((cfg.depth / size.w) * W, 0.22), 0.8);
      const lean = (Math.min(Math.max(cfg.openAngle, 80), 130) - 90) * RAD;
      const hingeZ = -D / 2 + 0.1,
        hingeY = 0.06;

      laptop = new T.Group();
      const body = new T.Group();
      laptop.add(body);
      scene.add(laptop);

      const metal = standard(cfg.color, 0.38, 0.92);
      const dark = standard(0x262a31, 0.45, 0.8);
      const black = standard(0x020305, 0.2, 0.2, { envMapIntensity: 0.35 });

      const baseGeo = slab(W, D, 0.34, thick, Math.min(thick * 0.3, 0.09));
      add(body, baseGeo.rotateX(-Math.PI / 2), metal, 0, -thick / 2, 0);

      const z0 = -D / 2 + 0.55;
      buildKeyboard(body, z0);
      buildSpeakers(body, z0);

      deck(body, 4.14, 2.44, 0.17, dark, 0, 0.003, D / 2 - 1.42);
      deck(
        body,
        4.1,
        2.4,
        0.15,
        standard(new T.Color(cfg.color).multiplyScalar(0.94), 0.42, 0.85),
        0,
        0.006,
        D / 2 - 1.42,
      );

      flat(
        body,
        1.6,
        thick * 0.3,
        thick * 0.15,
        dark,
        0,
        -thick * 0.17,
        D / 2 + 0.002,
      );
      [-1, 1].forEach((side) =>
        [-2, -1.4, -0.85].forEach((z, i) => {
          const port = flat(
            body,
            i ? 0.38 : 0.26,
            thick * 0.28,
            thick * 0.14,
            black,
            side * (W / 2 + 0.002),
            -thick / 2,
            z,
          );
          port.rotation.y = (side * Math.PI) / 2;
        }),
      );

      const barrel = new T.CylinderGeometry(0.1, 0.1, W * 0.76, 32);
      add(body, barrel.rotateZ(Math.PI / 2), dark, 0, hingeY, hingeZ);

      const lid = new T.Group();
      lid.position.set(0, hingeY, hingeZ);
      lid.rotation.x = -lean;
      body.add(lid);
      const cy = GAP + LID_H / 2,
        front = LID_T / 2;
      add(lid, slab(W, LID_H, 0.3, LID_T, 0.045), metal, 0, cy, 0);
      flat(lid, W - 0.08, LID_H - 0.08, 0.27, black, 0, cy, front + 0.003);

      const screenY = GAP + 0.42 + SH / 2;
      const px = Math.min(2048, renderer.capabilities.maxTextureSize);
      canvas2d.width = px;
      canvas2d.height = Math.round(px / 1.6);
      screenTex = canvasTexture(canvas2d);
      flat(
        lid,
        SW,
        SH,
        0.08,
        new T.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
        0,
        screenY,
        front + 0.006,
      );

      const camY = GAP + LID_H - 0.11;
      flat(
        lid,
        0.09,
        0.09,
        0.045,
        standard(0x1d2b45, 0.1, 0.8),
        0,
        camY,
        front + 0.008,
      );

      const c = Object.assign(document.createElement("canvas"), {
        width: 256,
        height: 256,
      });
      const x = c.getContext("2d"),
        grad = x.createLinearGradient(0, 0, 256, 128);
      [
        [0, 0],
        [0.42, 0],
        [0.52, 1],
        [0.7, 0.15],
        [1, 0],
      ].forEach(([p, a]) => grad.addColorStop(p, `rgba(255,255,255,${a})`));
      x.fillStyle = grad;
      x.fillRect(0, 0, 256, 256);
      sheenTex = canvasTexture(c);
      flat(
        lid,
        SW,
        SH,
        0.08,
        new T.MeshBasicMaterial({
          map: sheenTex,
          transparent: true,
          opacity: 0.07,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        0,
        screenY,
        front + 0.012,
      );

      const top = GAP + LID_H,
        topY = hingeY + top * Math.cos(lean),
        topZ = hingeZ - top * Math.sin(lean);
      const center = new T.Vector3(0, (topY - thick) / 2, (D / 2 + topZ) / 2);
      body.position.copy(center).negate();
      corners = [-W / 2, W / 2].flatMap((cx) =>
        [
          [0, D / 2],
          [-thick, D / 2],
          [0, -D / 2],
          [-thick, -D / 2],
          [topY, topZ],
        ].map(([y, z]) => new T.Vector3(cx, y, z).sub(center)),
      );

      loadImage();
    }

    function paint(img) {
      const ctx = canvas2d.getContext("2d"),
        cw = canvas2d.width,
        ch = canvas2d.height;
      ctx.fillStyle = cfg.screenBackground;
      ctx.fillRect(0, 0, cw, ch);
      if (img) {
        const iw = img.naturalWidth || cw,
          ih = img.naturalHeight || ch;
        const k = (cfg.fit === "contain" ? Math.min : Math.max)(
          cw / iw,
          ch / ih,
        );
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(
          img,
          (cw - iw * k) / 2,
          (ch - ih * k) / 2,
          iw * k,
          ih * k,
        );
      } else {
        const g = ctx.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, "#0b1f4d");
        g.addColorStop(0.55, "#3759d6");
        g.addColorStop(1, "#a9e4e0");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, cw, ch);
      }
      screenTex.needsUpdate = true;
    }

    function loadImage() {
      const token = ++imageToken,
        src = cfg.screenImage;
      if (src && cache?.src === src) return paint(cache.img);
      paint(src ? cache?.img : null);
      if (!src) return void (cache = null);
      const img = new Image();
      if (!/^(data|blob):/.test(src)) img.crossOrigin = "anonymous";
      img.onload = () => {
        if (dead || token !== imageToken) return;
        cache = { src, img };
        paint(img);
      };
      img.onerror = () => {
        if (dead || token !== imageToken) return;
        cache = null;
        paint(null);
        console.warn(
          "createLaptop: não foi possível carregar a imagem (verifique caminho, servidor local e CORS):",
          src,
        );
      };
      img.src = src;
    }

    function environment() {
      const env = new T.Scene();
      env.background = new T.Color(0x3a4049);
      [
        [-7, 2, 3, 2, 10, 4],
        [7, 1, 2, 1.5, 9, 2.5],
        [0, 8, -2, 10, 3, 2.2],
        [0, 5, 7, 8, 2, 0.9],
      ].forEach(([x, y, z, w, h, i]) => {
        const m = add(
          env,
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({
            color: new T.Color(i, i, i),
            side: T.DoubleSide,
          }),
          x,
          y,
          z,
        );
        m.lookAt(0, 0, 0);
      });
      const pmrem = new T.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(env, 0.04);
      env.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      pmrem.dispose();
      scene.environment = envRT.texture;
    }

    function resize() {
      const w = root.clientWidth,
        h = root.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const tanV = Math.tan((camera.fov / 2) * RAD),
        tanH = tanV * camera.aspect;
      const amp = amplitude() * RAD;
      const euler = new T.Euler(),
        v = new T.Vector3();
      const points = [-amp, -amp / 2, 0, amp / 2, amp].flatMap((yaw) => {
        euler.set(cfg.tilt * RAD, yaw, 0);
        return corners.map((c) => v.copy(c).applyEuler(euler).clone());
      });
      const ys = points.map((p) => p.y);
      const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
      const dist =
        1.07 *
        Math.max(
          ...points.map((p) =>
            Math.max(
              p.z + Math.abs(p.x) / tanH,
              p.z + (Math.abs(p.y - midY) + lift()) / tanV,
            ),
          ),
        );
      camera.position.set(0, midY, dist);
      camera.near = Math.max(dist - 20, 0.1);
      camera.far = dist + 20;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();

      const low = Math.min(...points.map((p) => v.copy(p).project(camera).y));
      shadow.style.bottom = `${Math.max((low + 1) * 50 - 8, 0)}%`;
      renderer.render(scene, camera);
    }

    function layout() {
      const before = size.w;
      measure();
      if (before !== size.w) build();
      resize();
    }

    function animate(dt) {
      const still = calm();
      time += dt * cfg.animationSpeed * (still ? 0.4 : 1);
      const t = (time * Math.PI * 2) / 7;
      laptop.rotation.set(
        (cfg.tilt + (still ? 0 : Math.sin(t * 0.5 + 1) * 1.2)) * RAD,
        Math.sin(t) * amplitude() * RAD,
        still ? 0 : Math.sin(t * 0.7) * 0.8 * RAD,
      );
      const up = still ? 0 : Math.sin(t * 1.4);
      laptop.position.y = up * lift();
      shadow.style.transform = `scale(${1 - up * 0.06})`;
      shadow.style.opacity = 1 - up * 0.15;
      sheenTex.offset.x = laptop.rotation.y * 0.8;
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      animate(dt);
      renderer.render(scene, camera);
    }

    function play() {
      if (raf || dead || !visible) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }
    function pause() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    const onMotionChange = () => laptop && resize();

    function release() {
      pause();
      resizeObs?.disconnect();
      viewObs?.disconnect();
      reduced.removeEventListener("change", onMotionChange);
      disposeLaptop();
      envRT?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
      renderer = envRT = cache = null;
    }

    measure();

    const ready = (three ||= import(THREE_URL).catch((err) => {
      three = undefined;
      throw err;
    }))
      .then((mod) => {
        if (dead) return;
        T = mod;
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.toneMapping = T.ACESFilmicToneMapping;
        root.appendChild(renderer.domElement);
        scene = new T.Scene();
        camera = new T.PerspectiveCamera(24, 1, 0.1, 100);
        const sun = new T.DirectionalLight(0xffffff, 1.3);
        sun.position.set(-4, 7, 8);
        const rim = new T.DirectionalLight(0xbfd4ff, 0.6);
        rim.position.set(6, 3, -5);
        scene.add(sun, rim);
        environment();
        measure();
        build();
        animate(0);
        resize();
        resizeObs = new ResizeObserver(() =>
          requestAnimationFrame(() => !dead && laptop && layout()),
        );
        resizeObs.observe(target);
        resizeObs.observe(root);
        viewObs = new IntersectionObserver((entries) => {
          visible = entries[entries.length - 1].isIntersecting;
          visible ? play() : pause();
        });
        viewObs.observe(root);
        reduced.addEventListener("change", onMotionChange);
        play();
      })
      .catch((err) => {
        if (dead) return;
        release();
        root.classList.add("laptop3d-error");
        root.textContent = "Não foi possível exibir o modelo 3D.";
        console.error("createLaptop:", err);
      });

    return {
      ready,
      setImage(src, fit = cfg.fit) {
        Object.assign(cfg, { screenImage: src, fit });
        if (laptop && !dead) loadImage();
      },
      update(changes) {
        Object.assign(cfg, changes);
        describe();
        if (!laptop || dead) return;
        const before = size.w;
        measure();

        const rebuild =
          before !== size.w ||
          ["depth", "color", "openAngle"].some((k) => k in changes);
        rebuild ? build() : loadImage();
        animate(0);
        resize();
      },
      destroy() {
        if (dead) return;
        dead = true;
        release();
        root.remove();
        ruler.remove();
        target.style.position = oldPosition;
      },
    };
  };
})();
