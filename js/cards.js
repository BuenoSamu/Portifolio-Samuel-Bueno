// Leva cada card à sua página de detalhes.
// Ordem de identificação: data-projeto, link do GitHub, título do card.
document.querySelectorAll(".projeto").forEach((card) => {
  const titulo = card.querySelector("h3")?.textContent.trim();
  const repo = card.querySelector("a.projeto-link")?.getAttribute("href");
  const lista = Object.entries(PROJETOS);
  const achado =
    lista.find(([, p]) => repo && p.repositorio === repo) ||
    lista.find(([, p]) => p.titulo === titulo);
  const id = card.dataset.projeto || achado?.[0];
  if (!id) return console.warn("Card sem página de detalhes:", titulo);

  const url = `projeto.html?id=${encodeURIComponent(id)}`;
  const link = Object.assign(document.createElement("a"), {
    className: "projeto-link",
    href: url,
    textContent: "Ver detalhes",
  });
  card.querySelector(".projeto-corpo").appendChild(link);
  card.style.cursor = "pointer";
  card.addEventListener("click", (e) => {
    if (!e.target.closest("a")) location.href = url;
  });
});
