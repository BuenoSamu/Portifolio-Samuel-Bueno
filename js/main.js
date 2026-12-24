// =========================================================
// CONFIGURAÇÕES: para mudar o comportamento, altere só aqui
// =========================================================
const CONFIG = {
  bolhas: {
    quantidade: 12, // bolhas no rastro do cursor
    raio: 0.1, // tamanho (fração da largura da foto)
    afinamento: 0.7, // quanto a cauda encolhe (0 = não encolhe)
    seguir: 0.2, // velocidade com que seguem o cursor (0 a 1)
    surgir: 0.1, // velocidade para aparecer e sumir (0 a 1)
    ondulacao: 0.12, // força da deformação
    velocidadeOndulacao: 0.015,
    pontos: 40, // pontos do contorno (mais = mais suave)
  },

  blob: {
    deformacao: 20, // quanto o formato se afasta do círculo
    velocidade: 0.4, // velocidade da mudança de formato
  },

  digitacao: {
    palavras: [
      "Desenvolvedor Backend",
      "Desenvolvedor Frontend",
      "Estudante de tecnologia",
      "Apaixonado por tecnologia",
    ],
    escrever: 100, // ms por letra
    apagar: 50, // ms por letra
    pausaCompleta: 1500, // espera antes de apagar
    pausaVazia: 400, // espera antes da próxima palavra
  },

  rolagem: {
    minimo: 900, // duração mínima do trajeto (ms)
    maximo: 2800, // duração máxima do trajeto (ms)
    msPorPixel: 0.6, // quanto mais longe, mais demora (dentro dos limites)
    respeitarMovimentoReduzido: false, // true = pula direto se o sistema pedir menos movimento
  },
};

const $ = (seletor) => document.querySelector(seletor);

// =========================================================
// Foto: rastro de bolhas que segue o cursor
// =========================================================

// Gera o "d" de um path com formato orgânico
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

// Deixa a borda do blob colorido com formato que muda aos poucos
function deformarBorda(elemento, tempo) {
  const { deformacao, velocidade } = CONFIG.blob;
  const t = tempo * velocidade;

  const a = 50 + Math.sin(t) * deformacao;
  const b = 50 + Math.cos(t * 0.8) * deformacao;
  const c = 50 + Math.sin(t * 1.2) * deformacao;
  const d = 50 + Math.cos(t * 0.9) * deformacao;

  // cada lado soma 100%, então nunca sobra trecho reto
  elemento.style.borderRadius =
    `${a}% ${100 - a}% ${b}% ${100 - b}% / ` +
    `${c}% ${d}% ${100 - d}% ${100 - c}%`;
}

// Cria o rastro de bolhas de um elemento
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

  // O cursor só conta enquanto está sobre a foto ou o blob
  const mouse = { x: 0, y: 0, ativo: false };
  const mover = (e) =>
    Object.assign(mouse, { x: e.clientX, y: e.clientY, ativo: true });
  const sair = () => (mouse.ativo = false);

  composicao.addEventListener("pointerenter", mover);
  composicao.addEventListener("pointermove", mover);
  composicao.addEventListener("pointerleave", sair);
  composicao.addEventListener("pointercancel", sair);

  // Converte a posição do cursor para as coordenadas de um SVG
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
    // altera o próprio objeto: a escala precisa se acumular entre os quadros
    const { svg, bolhas, elemento, deformaBorda } = efeito;
    const {
      quantidade,
      raio,
      afinamento,
      seguir,
      surgir,
      velocidadeOndulacao,
    } = CONFIG.bolhas;

    // Cresce quando o cursor está sobre o elemento, encolhe quando sai
    const estaDentro = mouse.ativo && elemento.matches(":hover");
    efeito.escala += ((estaDentro ? 1 : 0) - efeito.escala) * surgir;

    const raioBase = raio * svg.viewBox.baseVal.width * efeito.escala;

    // A primeira bolha segue o cursor; cada uma das outras segue a anterior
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

  // Só anima enquanto a foto está visível na tela (poupa CPU ao rolar a página)
  new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) {
      if (idAnimacao === null) animar();
    } else {
      cancelAnimationFrame(idAnimacao);
      idAnimacao = null;
    }
  }).observe(composicao);
}

// =========================================================
// Efeito de digitação
// =========================================================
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

// =========================================================
// Filtro da seção de projetos
// =========================================================
function iniciarFiltros() {
  const botoes = document.querySelectorAll(".filtros button");
  const projetos = document.querySelectorAll(".projeto");

  botoes.forEach((botao) =>
    botao.addEventListener("click", () => {
      const { filtro } = botao.dataset;

      botoes.forEach((b) => b.setAttribute("aria-pressed", b === botao));
      projetos.forEach((projeto) => {
        projeto.hidden =
          filtro !== "todos" &&
          !projeto.dataset.tipo.split(" ").includes(filtro);
      });
    }),
  );
}

// =========================================================
// Rolagem suave entre as seções (menu, "Voltar ao topo" etc.)
// =========================================================
function iniciarRolagem() {
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
  const { minimo, maximo, msPorPixel, respeitarMovimentoReduzido } =
    CONFIG.rolagem;
  let quadro = null;

  // Começa e termina devagar, com aceleração branda no meio (easeInOutSine)
  const suavizar = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

  const parar = () => {
    cancelAnimationFrame(quadro);
    quadro = null;
  };

  // Se a pessoa mexer na página durante o trajeto, ela assume o controle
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

    // Mantém o endereço e o foco do teclado na seção, como um link normal
    history.pushState(null, "", link.hash);
    alvo.tabIndex = -1;
    alvo.focus({ preventScroll: true });
  });
}

iniciarFoto();
iniciarDigitacao();
iniciarFiltros();
iniciarRolagem();
