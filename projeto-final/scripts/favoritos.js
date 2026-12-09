import { lerFavoritos, alternarFavorito } from "./favoritos.mjs";

const lista = document.querySelector("#lista-favoritos");

const nomesTipo = {
    roupa: "Roupas",
    comida: "Comidas",
    lugar: "Lugares"
};

function mostrarFavoritos() {
    const favoritos = lerFavoritos();

    if (favoritos.length === 0) {
        lista.innerHTML = `<p class="vazio">Você ainda não adicionou itens ao favoritos. Visite a página de <a href="sugestoes.html">sugestões</a> e clique no coração.</p>`;
        return;
    }

    lista.innerHTML = Object.entries(nomesTipo).map(([tipo, nome]) => {
        const itens = favoritos.filter((item) => item.tipo === tipo);

        if (itens.length === 0) return "";

        return `
            <section class="grupo-favoritos">
                <h2>${nome}</h2>
                <ul>
                    ${itens.map((item) => `
                        <li>
                            <button type="button" class="favoritar" data-link="${item.link}"
                                aria-label="Remover ${item.titulo} dos favoritos">
                                <img src="./imagens/coracao-cheio.svg" alt="">
                            </button>
                            <a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.titulo}</a>
                            <p>${item.descricao}</p>
                        </li>
                    `).join("")}
                </ul>
            </section>
        `;
    }).join("");
}

lista.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".favoritar");

    if (!botao) return;

    const item = lerFavoritos().find((favorito) => favorito.link === botao.dataset.link);

    alternarFavorito(item);
    mostrarFavoritos();
});

document.addEventListener("favoritos-atualizados", mostrarFavoritos);

mostrarFavoritos();