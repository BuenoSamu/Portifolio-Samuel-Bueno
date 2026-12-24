const CONFIG = {
  bolhas: {
    quantidade: 12,
    raio: 0.1,
    afinamento: 0.7,
    seguir: 0.2,
    surgir: 0.1,
    ondulacao: 0.12,
    velocidadeOndulacao: 0.015,
    pontos: 40,
  },

  blob: {
    deformacao: 20,
    velocidade: 0.4,
  },

  digitacao: {
    palavras: [
      "Desenvolvedor Backend",
      "Desenvolvedor Frontend",
      "Estudante de tecnologia",
      "Apaixonado por tecnologia",
    ],
    escrever: 100,
    apagar: 50,
    pausaCompleta: 1500,
    pausaVazia: 400,
  },

  rolagem: {
    minimo: 900,
    maximo: 2800,
    msPorPixel: 0.6,
    respeitarMovimentoReduzido: false,
  },
};

const $ = (seletor) => document.querySelector(seletor);

function criarBlob(x, y, raio, tempo) {
  const { pontos: total, ondulacao } = CONFIG.bolhas;

  const pontos = Array.from({ length: total }, (_, i) => {
    const angulo = (i / total) * Math.PI * 2;

    const deformacao =
      1 +
      Math.sin(angulo * 3 + tempo) * ondulacao +
      Math.sin(angulo * 5 - tempo * 0.7) * (ondulacao * 0.5) +
      Math.cos(angulo * 2 + tempo * 0.5) * (ondulacao * 0.3);

    return {
      x: x + Math.cos(angulo) * raio * deformacao,
      y: y + Math.sin(angulo) * raio * deformacao,
    };
  });

  const meio = (a, b) => `${(a.x + b.x) / 2} ${(a.y + b.y) / 2}`;

  const curvas = pontos.map(
    (atual, i) =>
      `Q ${atual.x} ${atual.y} ${meio(atual, pontos[(i + 1) % total])}`,
  );

  return `M ${meio(pontos[0], pontos[total - 1])} ${curvas.join(" ")} Z`;
}

function deformarBorda(elemento, tempo) {
  const { deformacao, velocidade } = CONFIG.blob;
  const t = tempo * velocidade;

  const a = 50 + Math.sin(t) * deformacao;
  const b = 50 + Math.cos(t * 0.8) * deformacao;
  const c = 50 + Math.sin(t * 1.2) * deformacao;
  const d = 50 + Math.cos(t * 0.9) * deformacao;

  elemento.style.borderRadius =
    `${a}% ${100 - a}% ${b}% ${100 - b}% / ` +
    `${c}% ${d}% ${100 - d}% ${100 - c}%`;
}

function criarEfeito({ elemento, svg, grupo, deformaBorda = false }) {
  const bolhas = Array.from({ length: CONFIG.bolhas.quantidade }, (_, i) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
    grupo.appendChild(el);

    return { el, x: 0, y: 0, tempo: i * 0.3 };
  });

  return { elemento, svg, bolhas, deformaBorda, escala: 0 };
}

function iniciarFoto() {
  const composicao = $(".composicao-foto-perfil");
  if (!composicao) return;

  const mouse = { x: 0, y: 0, ativo: false };
  const mover = (e) =>
    Object.assign(mouse, { x: e.clientX, y: e.clientY, ativo: true });
  const sair = () => (mouse.ativo = false);

  composicao.addEventListener("pointerenter", mover);
  composicao.addEventListener("pointermove", mover);
  composicao.addEventListener("pointerleave", sair);
  composicao.addEventListener("pointercancel", sair);

  function posicaoLocal(svg) {
    const r = svg.getBoundingClientRect();
    const { width, height } = svg.viewBox.baseVal;

    return {
      x: (mouse.x - r.left) * (width / r.width),
      y: (mouse.y - r.top) * (height / r.height),
    };
  }

  const efeitos = [
    criarEfeito({
      elemento: $(".container"),
      svg: $("#reveal"),
      grupo: $("#bolhas"),
    }),
    criarEfeito({
      elemento: $(".shadow-blob"),
      svg: $("#shadow-reveal"),
      grupo: $("#shadow-bolhas"),
      deformaBorda: true,
    }),
  ];

  function animarEfeito(efeito) {
    const { svg, bolhas, elemento, deformaBorda } = efeito;
    const {
      quantidade,
      raio,
      afinamento,
      seguir,
      surgir,
      velocidadeOndulacao,
    } = CONFIG.bolhas;

    const estaDentro = mouse.ativo && elemento.matches(":hover");
    efeito.escala += ((estaDentro ? 1 : 0) - efeito.escala) * surgir;

    const raioBase = raio * svg.viewBox.baseVal.width * efeito.escala;

    let alvo = posicaoLocal(svg);

    bolhas.forEach((bolha, i) => {
      bolha.x += (alvo.x - bolha.x) * seguir;
      bolha.y += (alvo.y - bolha.y) * seguir;
      bolha.tempo += velocidadeOndulacao;

      const tamanho = raioBase * (1 - (i / quantidade) * afinamento);
      bolha.el.setAttribute(
        "d",
        criarBlob(bolha.x, bolha.y, tamanho, bolha.tempo),
      );

      alvo = bolha;
    });

    if (deformaBorda) deformarBorda(elemento, bolhas[0].tempo);
  }

  let idAnimacao = null;

  function animar() {
    efeitos.forEach(animarEfeito);
    idAnimacao = requestAnimationFrame(animar);
  }

  new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) {
      if (idAnimacao === null) animar();
    } else {
      cancelAnimationFrame(idAnimacao);
      idAnimacao = null;
    }
  }).observe(composicao);
}

function iniciarDigitacao() {
  const alvo = $(".texto-animado");
  if (!alvo) return;

  const { palavras, escrever, apagar, pausaCompleta, pausaVazia } =
    CONFIG.digitacao;
  let palavra = 0;
  let letras = 0;
  let apagando = false;

  (function digitar() {
    const texto = palavras[palavra];

    letras += apagando ? -1 : 1;
    alvo.textContent = texto.slice(0, letras);

    let espera = apagando ? apagar : escrever;

    if (!apagando && letras === texto.length) {
      apagando = true;
      espera = pausaCompleta;
    } else if (apagando && letras === 0) {
      apagando = false;
      palavra = (palavra + 1) % palavras.length;
      espera = pausaVazia;
    }

    setTimeout(digitar, espera);
  })();
}

function iniciarFiltros() {
  const botoes = document.querySelectorAll(".filtros button");

  botoes.forEach((botao) =>
    botao.addEventListener("click", () => {
      const { filtro } = botao.dataset;

      botoes.forEach((b) => b.setAttribute("aria-pressed", b === botao));
      document.querySelectorAll(".projeto").forEach((projeto) => {
        projeto.hidden =
          filtro !== "todos" &&
          !projeto.dataset.tipo.split(" ").includes(filtro);
      });
    }),
  );
}

function iniciarRolagem() {
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const { minimo, maximo, msPorPixel, respeitarMovimentoReduzido } =
    CONFIG.rolagem;
  let quadro = null;

  const suavizar = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

  const parar = () => {
    cancelAnimationFrame(quadro);
    quadro = null;
  };

  ["wheel", "touchstart", "keydown"].forEach((evento) =>
    addEventListener(evento, parar, { passive: true }),
  );

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    const alvo = link && document.getElementById(link.hash.slice(1));
    const normal = !(
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    );

    const reduzido = respeitarMovimentoReduzido && semMovimento.matches;

    if (!alvo || !normal || e.defaultPrevented || reduzido) return;
    e.preventDefault();
    parar();

    const origem = scrollY;
    const maximoDaPagina = document.documentElement.scrollHeight - innerHeight;
    const destino = Math.min(
      origem + alvo.getBoundingClientRect().top,
      maximoDaPagina,
    );
    const duracao = Math.min(
      maximo,
      Math.max(minimo, Math.abs(destino - origem) * msPorPixel),
    );
    const inicio = performance.now();

    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracao, 1);

      scrollTo({
        top: origem + (destino - origem) * suavizar(progresso),
        behavior: "instant",
      });
      quadro = progresso < 1 ? requestAnimationFrame(passo) : null;
    };

    quadro = requestAnimationFrame(passo);

    history.pushState(null, "", link.hash);
    alvo.tabIndex = -1;
    alvo.focus({ preventScroll: true });
  });
}

iniciarFoto();
iniciarDigitacao();
iniciarFiltros();
iniciarRolagem();
