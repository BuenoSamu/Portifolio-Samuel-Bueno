const criar = (tag, pai, texto, props = {}) => {
  const el = Object.assign(document.createElement(tag), props);
  if (texto) el.textContent = texto;
  pai.appendChild(el);
  return el;
};

function criarCard(id, { compacto = false } = {}) {
  const p = PROJETOS[id];
  const { texto, tom, imagem } = p.capa;
  const destaque = p.destaque && !compacto;
  const url = `projeto.html?id=${encodeURIComponent(id)}`;

  const card = Object.assign(document.createElement("li"), {
    className: destaque ? "projeto projeto-destaque" : "projeto",
  });
  card.dataset.tipo = p.filtro;

  const capa = criar("div", card, "", {
    className: tom ? `capa capa-${tom}` : "capa",
  });
  criar("span", capa, texto, { className: "capa-logo", ariaHidden: "true" });
  criar("img", capa, "", {
    className: imagem ? "capa-preview" : "capa-preview capa-preview-logo",
    src: imagem || p.tela,
    alt: `${imagem ? "Prévia do projeto" : "Logo do"} ${p.titulo}`,
  });

  if (destaque)
    criar("img", card, "", {
      className: "selo",
      src: "assets/icons/estrela.svg",
      alt: "Projeto em destaque",
    });

  const corpo = criar("div", card, "", { className: "projeto-corpo" });
  criar("h3", corpo, p.titulo);
  criar("p", corpo, p.cartao.contexto, { className: "projeto-contexto" });
  criar("p", corpo, p.cartao.texto);
  const tags = criar("ul", corpo, "", { className: "tags" });
  p.tags.forEach((tag) => criar("li", tags, tag));

  if (!compacto && p.repositorio)
    criar("a", corpo, "Ver o repositório no GitHub", {
      className: "projeto-link",
      href: p.repositorio,
      target: "_blank",
      rel: "noopener noreferrer",
    });
  criar("a", corpo, "Ver detalhes", { className: "projeto-link", href: url });

  card.addEventListener("click", (e) => {
    if (!e.target.closest("a")) location.href = url;
  });
  return card;
}

document.querySelectorAll("[data-lista]").forEach((grade) =>
  Object.keys(PROJETOS)
    .filter((id) => PROJETOS[id].lista.includes(grade.dataset.lista))
    .forEach((id) => grade.appendChild(criarCard(id))),
);
