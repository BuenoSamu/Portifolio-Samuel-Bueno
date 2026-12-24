(() => {
  const THREE_URL =
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
  const DEFAULTS = {
    screenImage: "",
    fit: "cover",
    screenBackground: "#05070a",
    width: 300,
    height: 600,
    depth: 34,
    color: "#9aa4b2",
    rotationIntensity: 20,
    animationSpeed: 1,
    floatIntensity: 8,
    respectReducedMotion: true,
  };
  let three;

  window.createPhone = function (selector, options = {}) {
    const target =
      typeof selector === "string"
        ? document.querySelector(selector)
        : selector;
    if (!target)
      throw new Error("createPhone: elemento não encontrado: " + selector);

    const cfg = { ...DEFAULTS, ...options };
    const el = (cls, parent) =>
      parent.appendChild(
        Object.assign(document.createElement("div"), { className: cls }),
      );
    const oldPosition = target.style.position;
    if (getComputedStyle(target).position === "static")
      target.style.position = "relative";
    const ruler = el("vp3d-ruler", target); // converte %, rem, vh etc. em pixels
    const root = el("vp3d", target);
    const shadow = el("vp3d-shadow", root);
    root.setAttribute("role", "img");
    root.setAttribute(
      "aria-label",
      options.label || "Smartphone 3D em movimento",
    );

    let T,
      renderer,
      scene,
      camera,
      phone,
      envRT,
      screenTex,
      sheenTex,
      resizeObs,
      viewObs;
    let raf = 0,
      dead = false,
      visible = true,
      last = 0,
      time = 0,
      imageToken = 0,
      cache = null;
    let size = { w: 300, h: 600 };
    const canvas2d = document.createElement("canvas");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    function measure() {
      const css = (v) => (typeof v === "number" ? v + "px" : v);
      ruler.style.width = css(cfg.width);
      ruler.style.height = css(cfg.height);
      const w = ruler.offsetWidth || 300;
      size = { w, h: ruler.offsetHeight || w * 2 };
      root.style.width = size.w * 1.35 + "px";
      root.style.aspectRatio = `${size.w * 1.35} / ${size.h * 1.16}`;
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

    function flat(w, h, r, material, z, y = 0) {
      const g = new T.ShapeGeometry(roundRect(w, h, r), 2);
      const p = g.attributes.position,
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++)
        uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
      const m = new T.Mesh(g, material);
      m.position.set(0, y, z);
      phone.add(m);
      return m;
    }

    function disposePhone() {
      if (!phone) return;
      phone.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      screenTex.dispose();
      sheenTex.dispose();
      scene.remove(phone);
    }

    function build() {
      disposePhone();
      const s = 10 / size.h,
        w = size.w * s,
        h = 10;
      const unit = Math.min(w, h);
      const d = Math.max(cfg.depth * s, 0.08);
      const bevel = Math.min(d * 0.28, unit * 0.035);
      const radius = unit * 0.19;
      const bezel = Math.max(unit * 0.05, bevel * 1.6);
      phone = new T.Group();
      scene.add(phone);

      const metal = new T.MeshStandardMaterial({
        color: cfg.color,
        metalness: 1,
        roughness: 0.36,
        flatShading: true,
      });
      const body = new T.ExtrudeGeometry(roundRect(w, h, radius), {
        depth: d - bevel * 2,
        curveSegments: 2,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelThickness: bevel,
        bevelOffset: -bevel,
        bevelSegments: 1,
      });
      body.translate(0, 0, -(d - bevel * 2) / 2);
      phone.add(new T.Mesh(body, metal));

      // Botões laterais: [lado, posição vertical, comprimento]
      [
        [1, 0.17, 0.13],
        [-1, 0.23, 0.09],
        [-1, 0.11, 0.09],
      ].forEach(([side, y, len]) => {
        const g = new T.ExtrudeGeometry(
          roundRect(d * 0.46, h * len, d * 0.16),
          { depth: unit * 0.04, bevelEnabled: false, curveSegments: 1 },
        );
        g.rotateY(Math.PI / 2);
        const b = new T.Mesh(g, metal.clone());
        b.position.set(
          (side * w) / 2 - (side < 0 ? unit * 0.034 : unit * 0.006),
          h * y,
          0,
        );
        phone.add(b);
      });

      // Divisórias de antena
      [-1, 1].forEach((sx) =>
        [-1, 1].forEach((sy) => {
          const line = new T.Mesh(
            new T.BoxGeometry(0.012, h * 0.007, d - bevel * 2),
            new T.MeshStandardMaterial({ color: 0x3b414a, roughness: 0.7 }),
          );
          line.position.set((sx * w) / 2, sy * h * 0.38, 0);
          phone.add(line);
        }),
      );

      const front = d / 2;
      const black = new T.MeshStandardMaterial({
        color: 0x020305,
        roughness: 0.15,
        metalness: 0.2,
        envMapIntensity: 0.35,
      });
      flat(w - bevel * 2, h - bevel * 2, radius - bevel, black, front + 0.003);

      const sw = w - bezel * 2,
        sh = h - bezel * 2;
      const k =
        Math.min(2048, renderer.capabilities.maxTextureSize) / Math.max(sw, sh);
      canvas2d.width = Math.round(sw * k);
      canvas2d.height = Math.round(sh * k);
      screenTex = new T.CanvasTexture(canvas2d);
      screenTex.colorSpace = T.SRGBColorSpace;
      screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      flat(
        sw,
        sh,
        radius - bezel,
        new T.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
        front + 0.006,
      );

      flat(
        unit * 0.28,
        unit * 0.08,
        unit * 0.04,
        black.clone(),
        front + 0.009,
        sh / 2 - unit * 0.08,
      );

      // Reflexo discreto no vidro
      const c = Object.assign(document.createElement("canvas"), {
        width: 256,
        height: 256,
      });
      const x = c.getContext("2d"),
        grad = x.createLinearGradient(0, 0, 256, 128);
      [
        [0, 0],
        [0.42, 0],
        [0.5, 1],
        [0.68, 0.15],
        [1, 0],
      ].forEach(([p, a]) => grad.addColorStop(p, `rgba(255,255,255,${a})`));
      x.fillStyle = grad;
      x.fillRect(0, 0, 256, 256);
      sheenTex = new T.CanvasTexture(c);
      flat(
        sw,
        sh,
        radius - bezel,
        new T.MeshBasicMaterial({
          map: sheenTex,
          transparent: true,
          opacity: 0.09,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
        front + 0.012,
      );

      loadImage();
    }

    function paint(img) {
      const ctx = canvas2d.getContext("2d"),
        W = canvas2d.width,
        H = canvas2d.height;
      ctx.fillStyle = cfg.screenBackground;
      ctx.fillRect(0, 0, W, H);
      if (img) {
        // SVG sem tamanho próprio assume a proporção da tela
        const iw = img.naturalWidth || W,
          ih = img.naturalHeight || H;
        const k = (cfg.fit === "contain" ? Math.min : Math.max)(W / iw, H / ih);
        ctx.drawImage(img, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
      } else {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, "#0b1f4d");
        g.addColorStop(0.55, "#3759d6");
        g.addColorStop(1, "#a9e4e0");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      screenTex.needsUpdate = true;
    }

    function loadImage() {
      const token = ++imageToken,
        src = cfg.screenImage;
      if (cache?.src === src) return paint(cache.img); // não pisca ao redimensionar
      paint(null);
      if (!src) return;
      const img = new Image();
      if (!/^(data|blob):/.test(src)) img.crossOrigin = "anonymous";
      img.onload = () => {
        if (dead || token !== imageToken) return;
        cache = { src, img };
        paint(img);
      };
      img.onerror = () =>
        console.warn(
          "createPhone: não foi possível carregar a imagem (verifique caminho, servidor local e CORS):",
          src,
        );
      img.src = src;
    }

    function environment() {
      const env = new T.Scene();
      env.background = new T.Color(0x30353d);
      // [x, y, z, largura, altura, intensidade]
      [
        [-6, 2, 3, 2, 10, 4],
        [6, 0, 2, 1.2, 9, 2.5],
        [0, 7, 2, 9, 2, 3],
        [2, -1, 8, 3, 6, 0.7],
      ].forEach(([x, y, z, w, h, i]) => {
        const m = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({
            color: new T.Color(i, i, i),
            side: T.DoubleSide,
          }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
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
      camera.updateProjectionMatrix();
    }

    function layout() {
      const before = size;
      measure();
      if (before.w !== size.w || before.h !== size.h) build();
      resize();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000 || 0, 0.05); // evita saltos ao voltar à aba
      last = now;
      if (!visible) return;
      const calm = cfg.respectReducedMotion && reduced.matches;
      time += dt * cfg.animationSpeed * (calm ? 0.4 : 1);
      const t = (time * Math.PI * 2) / 7; // ciclo principal de 7 s
      const rad = Math.PI / 180;
      const amp =
        Math.min(Math.abs(cfg.rotationIntensity), 35) * (calm ? 0.45 : 1); // limite: tela sempre visível
      phone.rotation.set(
        calm ? 0 : Math.sin(t * 0.5 + 1) * 2 * rad,
        Math.sin(t) * amp * rad,
        calm ? 0 : Math.sin(t * 0.7) * 1.2 * rad,
      );
      const lift = calm ? 0 : Math.sin(t * 1.4);
      phone.position.y =
        lift * Math.min(cfg.floatIntensity / size.h, 0.025) * 10;
      shadow.style.transform = `scale(${1 - lift * 0.07})`;
      sheenTex.offset.x = phone.rotation.y * 0.6;
      renderer.render(scene, camera);
    }

    const ready = (three ||= import(THREE_URL))
      .then((mod) => {
        if (dead) return;
        T = mod;
        renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.toneMapping = T.ACESFilmicToneMapping;
        root.appendChild(renderer.domElement);
        scene = new T.Scene();
        // Distância calculada para enquadrar 11,6 unidades de altura
        const dist = 5.8 / Math.tan((11 * Math.PI) / 180);
        camera = new T.PerspectiveCamera(22, 1, dist - 20, dist + 20);
        camera.position.z = dist;
        const key = new T.DirectionalLight(0xffffff, 1.4);
        key.position.set(-4, 6, 8);
        scene.add(key);
        environment();
        measure();
        build();
        resize();
        resizeObs = new ResizeObserver(() =>
          requestAnimationFrame(() => !dead && layout()),
        );
        resizeObs.observe(target);
        resizeObs.observe(root);
        viewObs = new IntersectionObserver(
          (entries) => (visible = entries[entries.length - 1].isIntersecting),
        );
        viewObs.observe(root);
        raf = requestAnimationFrame(frame);
      })
      .catch((err) => {
        three = undefined;
        root.textContent = "Não foi possível exibir o modelo 3D.";
        console.error("createPhone:", err);
      });

    measure();

    return {
      ready,
      setImage(src, fit = cfg.fit) {
        Object.assign(cfg, { screenImage: src, fit });
        if (phone) loadImage();
      },
      update(changes) {
        Object.assign(cfg, changes);
        if (!phone || dead) return;
        measure();
        build();
        resize();
      },
      destroy() {
        if (dead) return;
        dead = true;
        cancelAnimationFrame(raf);
        resizeObs?.disconnect();
        viewObs?.disconnect();
        disposePhone();
        envRT?.dispose();
        renderer?.dispose();
        renderer?.forceContextLoss();
        root.remove();
        ruler.remove();
        target.style.position = oldPosition;
      },
    };
  };
})();
