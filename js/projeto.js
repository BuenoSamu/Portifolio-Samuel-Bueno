// Monta a página a partir do ?id=. Com &rascunho no endereço, mostra as seções vazias.
(() => {
  const raiz = document.getElementById("detalhe-projeto");
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const rascunho = params.has("rascunho");
  const p = Object.hasOwn(PROJETOS, id) ? PROJETOS[id] : null;

  const criar = (tag, pai, texto, attrs = {}) => {
    const el = Object.assign(document.createElement(tag), attrs);
    if (texto) el.textContent = texto;
    pai.appendChild(el);
    return el;
  };

  if (!p) return void criar("h1", raiz, "Projeto não encontrado");

  document.title = `${p.titulo} | Samuel Bueno`;

  // Cabeçalho do projeto
  const topo = criar("header", raiz, "", { className: "pj-topo" });
  const texto = criar("div", topo);

  criar("h1", texto, p.titulo);

  criar("img", texto, "", {
    className: "pj-rabisco",
    src: "assets/icons/rabisco.svg",
    alt: "",
  });

  criar("p", texto, p.contexto, { className: "pj-contexto" });
  criar("p", texto, p.resumo, { className: "pj-resumo" });

  // Link para acessar o projeto
  const links = criar("p", texto, "", { className: "pj-links" });

  if (p.site) {
    criar("a", links, "Acessar o projeto", {
      href: p.site,
      className: "botao",
      target: "_blank",
      rel: "noopener noreferrer",
    });
  }

  // Ficha técnica do projeto
  const ficha = criar("dl", raiz, "", { className: "pj-ficha" });

  [
    ["Meu papel", p.papel],
    ["Tipo", p.tipo],
    ["Duração", p.duracao],
    ["Status", p.status],
  ].forEach(([rotulo, valor]) => {
    if (!valor && !rascunho) return;

    // Cartão da informação
    const item = criar("div", ficha, "", {
      className: "pj-ficha-item",
    });

    criar("dt", item, rotulo);

    criar("dd", item, valor || "A preencher", {
      className: valor ? "" : "pj-rascunho",
    });

    // Botão GitHub ao lado do cartão Tipo
    if (rotulo === "Tipo" && p.repositorio) {
      const grupo = criar("div", ficha, "", {
        className: "pj-tipo-github",
      });

      // Move o cartão Tipo para o grupo visualmente transparente
      grupo.appendChild(item);

      const github = criar("a", grupo, "Ver no GitHub", {
        href: p.repositorio,
        className: "pj-github botao",
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": "Ver projeto no GitHub",
      });

      // Ícone SVG do GitHub
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("pj-github-icone");

      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );

      path.setAttribute(
        "d",
        "M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.36 3.33 1.8.1-.73.4-1.23.69-1.51-2.47-.28-5.07-1.24-5.07-5.5 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.27-2.6 5.21-5.08 5.49.4.34.75 1.02.75 2.06V22c0 .29.2.63.76.52A11.1 11.1 0 0 0 12 .9Z",
      );

      svg.appendChild(path);
      github.prepend(svg);
    }
  });

  // Palco do celular
  const celular = criar("div", topo, "", { className: "pj-palco" });

  // Seções do projeto
  // [título, campo em dados-projetos.js, formato]
  [
    ["Tecnologias", "tags", "tags"],
    ["Contexto", "sobre"],
    ["Problema", "problema"],
    ["Processo", "processo"],
    ["Solução", "solucao"],
    ["Funcionalidades", "funcionalidades", "lista"],
    ["Desafios", "desafios"],
    ["Resultados", "resultados", "lista"],
    ["Aprendizados", "aprendizados"],
    ["Galeria", "galeria", "galeria"],
  ].forEach(([titulo, campo, formato]) => {
    const itens = p[campo];

    if (!itens?.length && !rascunho) return;

    const secao = criar("section", raiz, "", {
      className: "pj-secao",
    });

    criar("h2", secao, titulo);

    const corpo = criar("div", secao);

    if (!itens?.length) {
      return void criar(
        "p",
        corpo,
        `Preencha o campo "${campo}" em dados-projetos.js.`,
        { className: "pj-rascunho" },
      );
    }

    if (formato === "galeria") {
      corpo.className = "pj-galeria";

      itens.forEach((src, i) =>
        criar("img", corpo, "", {
          src,
          alt: `Tela ${i + 1} de ${p.titulo}`,
          loading: "lazy",
        }),
      );
    } else if (formato === "tags") {
      const ul = criar("ul", corpo, "", { className: "tags" });
      itens.forEach((t) => criar("li", ul, t));
    } else if (formato === "lista") {
      const ul = criar("ul", corpo);
      itens.forEach((t) => criar("li", ul, t));
    } else {
      itens.forEach((t) => criar("p", corpo, t));
    }
  });

  // Outros projetos: gera dois cards usando os dados de PROJETOS
  const outros = criar("section", raiz, "", {
    className: "pj-outros",
  });

  criar("h2", outros, "Outros projetos");

  const grade = criar("ul", outros, "", {
    className: "grade-projetos",
  });

  const ids = Object.keys(PROJETOS);
  const pos = ids.indexOf(id);

  const outrosIds = [...ids.slice(pos + 1), ...ids.slice(0, pos)].slice(0, 2);

  outrosIds.forEach((outro) => {
    const o = PROJETOS[outro];
    const c = o.capa || {};

    const card = criar("li", grade, "", {
      className: "projeto",
    });

    card.dataset.projeto = outro;

    const capa = criar("div", card, "", {
      className: c.tom ? `capa capa-${c.tom}` : "capa",
    });

    criar("span", capa, c.texto || o.titulo, {
      className: "capa-logo",
    });

    capa.firstChild.setAttribute("aria-hidden", "true");

    criar("img", capa, "", {
      className: c.imagem ? "capa-preview" : "capa-preview capa-preview-logo",
      src: c.imagem || o.tela,
      alt: `Prévia do projeto ${o.titulo}`,
    });

    const corpo = criar("div", card, "", {
      className: "projeto-corpo",
    });

    criar("h3", corpo, o.titulo);

    criar("p", corpo, o.contexto, {
      className: "projeto-contexto",
    });

    criar("p", corpo, o.resumo);

    const tags = criar("ul", corpo, "", {
      className: "tags",
    });

    o.tags?.forEach((t) => criar("li", tags, t));
  });

  // Carrega o script responsável pelos cards
  criar("script", document.body, "", {
    src: "js/cards.js",
  });

  // Modelo 3D do celular
  createPhone(celular, {
    screenImage: p.tela,
    screenBackground: p.fundoTela || "#fff7ef",
    fit: p.ajusteTela || "contain",
    label: `Celular exibindo ${p.titulo}`,
    width: 230,
    height: 470,
    depth: 26,
    color: "#3b6085",
    rotationIntensity: 35,
    animationSpeed: 2,
    respectReducedMotion: true,
  });
})();
