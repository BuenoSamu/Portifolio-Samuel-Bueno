(() => {
  const raiz = document.getElementById("detalhe-projeto");
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const rascunho = params.has("rascunho");

  if (!Object.hasOwn(PROJETOS, id))
    return void criar("h1", raiz, "Projeto não encontrado");

  const p = PROJETOS[id];
  document.title = `${p.titulo} | Samuel Bueno`;

  const topo = criar("header", raiz, "", {
    className: p.notebook ? "pj-topo pj-topo-notebook" : "pj-topo",
  });
  const texto = criar("div", topo);

  criar("h1", texto, p.titulo);
  criar("img", texto, "", {
    className: "pj-rabisco",
    src: "assets/icons/rabisco.svg",
    alt: "",
  });
  criar("p", texto, p.contexto, { className: "pj-contexto" });
  criar("p", texto, p.resumo, { className: "pj-resumo" });

  if (p.site) {
    criar(
      "a",
      criar("p", texto, "", { className: "pj-links" }),
      "Acessar o projeto",
      {
        href: p.site,
        className: "botao",
        target: "_blank",
        rel: "noopener noreferrer",
      },
    );
  }

  const palco = criar("div", topo, "", { className: "pj-palco" });

  const ficha = criar("div", raiz, "", { className: "pj-ficha" });

  [
    ["Meu papel", p.papel],
    ["Tipo", p.tipo],
    ["Duração", p.duracao],
    ["Status", p.status],
  ].forEach(([rotulo, valor]) => {
    if (!valor && !rascunho) return;

    const comGithub = rotulo === "Tipo" && p.repositorio;
    const pai = comGithub
      ? criar("div", ficha, "", { className: "pj-tipo-github" })
      : ficha;
    const item = criar("dl", pai, "", { className: "pj-ficha-item" });

    criar("dt", item, rotulo);
    criar("dd", item, valor || "A preencher", {
      className: valor ? "" : "pj-rascunho",
    });

    if (comGithub) {
      const github = criar("a", pai, "Ver no GitHub", {
        href: p.repositorio,
        className: "pj-github botao",
        target: "_blank",
        rel: "noopener noreferrer",
      });
      github.prepend(
        Object.assign(new Image(), { src: "assets/icons/github.svg", alt: "" }),
      );
    }
  });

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

    const secao = criar("section", raiz, "", { className: "pj-secao" });
    criar("h2", secao, titulo);
    const corpo = criar("div", secao);

    if (!itens?.length)
      return void criar(
        "p",
        corpo,
        `Preencha o campo "${campo}" em dados-projetos.js.`,
        { className: "pj-rascunho" },
      );

    if (formato === "galeria") {
      corpo.className = "pj-galeria";
      itens.forEach((src, i) =>
        criar("img", corpo, "", {
          src,
          alt: `Tela ${i + 1} de ${p.titulo}`,
          loading: "lazy",
        }),
      );
    } else if (formato) {
      const lista = criar("ul", corpo, "", {
        className: formato === "tags" ? "tags" : "",
      });
      itens.forEach((t) => criar("li", lista, t));
    } else itens.forEach((t) => criar("p", corpo, t));
  });

  const outros = criar("section", raiz, "", { className: "pj-outros" });
  criar("h2", outros, "Outros projetos");
  const grade = criar("ul", outros, "", { className: "grade-projetos" });
  const ids = Object.keys(PROJETOS);
  const pos = ids.indexOf(id);

  [...ids.slice(pos + 1), ...ids.slice(0, pos)]
    .slice(0, 2)
    .forEach((outro) =>
      grade.appendChild(criarCard(outro, { compacto: true })),
    );

  const comum = {
    screenImage: typeof p.notebook === "string" ? p.notebook : p.tela,
    screenBackground: p.fundoTela || "#fff7ef",
    fit: p.ajusteTela || "contain",
    color: "#3b6085",
    respectReducedMotion: true,
  };

  if (p.notebook)
    createLaptop(palco, {
      ...comum,
      label: `Notebook exibindo ${p.titulo}`,
      width: 540,
      height: 420,
      depth: 22,
      rotationIntensity: 18,
      animationSpeed: 1.5,
    });
  else
    createPhone(palco, {
      ...comum,
      label: `Celular exibindo ${p.titulo}`,
      width: 230,
      height: 470,
      depth: 26,
      rotationIntensity: 35,
      animationSpeed: 2,
    });
})();
