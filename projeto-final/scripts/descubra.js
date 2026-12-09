import { alternarFavorito, pFavorito } from "./favoritos.mjs";
import { classificarClima, lerClima } from "./clima.mjs";


const formulario = document.querySelector("#estilo-form");
const resultado = document.querySelector("#resultado");
const contResultado = document.querySelector("#conteudo-result");



const QUANTIDADE = 15;
const PONTOS_MAXIMOS = 8;

const rotulos = {
    inverno: "dias frios",
    outono: "dias frescos",
    primavera: "dias amenos",
    verao: "dias quentes"
};

let roupas = null;
let estacoesInfo = null;
let pecasAtuais = [];



async function carregarDados() {
    if (roupas && estacoesInfo) return;

    const [respRoupas, respEstacoes] = await Promise.all([
        fetch("./dados/roupas.json"),
        fetch("./dados/projeto.json")
    ]);

    if (!respRoupas.ok || !respEstacoes.ok) {
        throw new Error("Erro ao carregar os dados");
    }

    const dadosRoupas = await respRoupas.json();

   
    roupas = Object.entries(dadosRoupas).map(([id, peca]) => ({ id, ...peca }));

    estacoesInfo = await respEstacoes.json();
}




function pontuar(item, { estacao, estilo, ocasiao, cores }) {
    let pontos = 0;
    if (item.estacoes.includes(estacao)) pontos += 3;
    if (item.estilo.includes(estilo)) pontos += 2;
    if (item.ocasiao.includes(ocasiao)) pontos += 2;
    if (item.cores.includes(cores)) pontos += 1;
    return pontos;
}



function pontuarTodas(lista, preferencias) {
    return lista
        .map((item) => ({
            ...item,
            pontos: pontuar(item, preferencias),
            link: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(item.titulo)}`
        }))
        .sort((a, b) => b.pontos - a.pontos);
}



function escolherLook(ordenadas, estacao) {
    const melhor = (categorias) =>
        ordenadas.find((p) => categorias.includes(p.categoria));

    const vestido = melhor(["Vestido"]);
    const baixo = melhor(["Calça", "Saia", "Short", "Bermuda"]);
    const blusa = melhor(["Blusa"]);
    const calcado = melhor(["Calçado"]);
    const casaco = ["outono", "inverno"].includes(estacao) ? melhor(["Casaco"]) : null;

    const base = vestido && vestido.pontos > baixo.pontos ? [vestido] : [blusa, baixo];

    return [...base, calcado, casaco].filter(Boolean);
}


function montarLook(lista, preferencias) {
    const ordenadas = pontuarTodas(lista, preferencias);
    const look = escolherLook(ordenadas, preferencias.estacao);
    const outras = ordenadas
        .filter((p) => !look.includes(p))
        .slice(0, QUANTIDADE - look.length);
    
    return { look, outras, todas: [...look, ...outras] };
}





function criarCartao(item, indice, compacto = false) {
    const favorito = pFavorito(item.link);
    const compat = Math.round((item.pontos / PONTOS_MAXIMOS) * 100);

    const detalhes = compacto ? "" : `
        <ul class="detalhes">
            <li><strong>Estilo:</strong> ${item.estilo.join(", ")}</li>
            <li><strong>Ocasião:</strong> ${item.ocasiao.join(", ")}</li>
            <li><strong>Cores:</strong> ${item.cores.join(", ")}</li>
        </ul>`;

    return `
        <article class="cartao-look ${compacto ? "compacto" : ""}">
            <img class="foto-roupa" src="${item.imagem}" alt="${item.titulo}"
                 width="400" height="400" loading="lazy"
                 onerror="this.onerror=null; this.src='./imagens/logo.png'">
            <button type="button" class="favoritar" data-indice="${indice}"
                aria-label="Favoritar ${item.titulo}" aria-pressed="${favorito}">
                <img src="./imagens/${favorito ? "coracao-cheio.svg" : "coracao.svg"}" alt="">
            </button>
            <h4>${item.titulo}</h4>
            <p class="categoria">${item.categoria}</p>
            <p>${item.descricao}</p>
            ${detalhes}
            <p class="compat">Compatibilidade: ${compat}%</p>
        </article>
    `;
}




function mostrarResultado({ estilo, ocasiao, cores }, clima, estacao, { look, outras }) {
    const paleta = estacoesInfo[estacao];

    contResultado.innerHTML = `
        <p><strong>Veja o seu resultado:</strong> <br><br>Look <strong>${estilo}</strong> para <strong>${ocasiao}</strong>, em tons
           <strong>${cores}</strong>, pensado para <strong>${clima.cidade}</strong>
           (${Math.round(clima.temp)}°C, ${rotulos[estacao]}).</p>

        <div class="grade-look">
            ${look.map((item, i) => criarCartao(item, i)).join("")}
        </div>

        <h3>Paleta de cores da estação</h3>
        <ul class="paleta">
            ${paleta.cores.map((c) => `
                <li>
                    <span class="amostra" style="background-color:${c.cor}"></span>
                    ${c.nome}
                </li>
            `).join("")}
        </ul>

        <details class="mais-opcoes">
            <summary>Ver mais ${outras.length} opções de peças</summary>
            <div class="grade-look">
                ${outras.map((item, i) => criarCartao(item, look.length + i, true)).join("")}
            </div>
        </details>
    `;

    resultado.hidden = false;
    resultado.scrollIntoView({ behavior: "smooth", block: "start" });
}




function mostrarAviso(mensagem) {
    contResultado.innerHTML = mensagem;
    resultado.hidden = false;
}



formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const campos = new FormData(formulario);
    const preferencias = {
        estilo: campos.get("estilo"),
        ocasiao: campos.get("ocasiao"),
        cores: campos.get("cores")
    };

    const clima = lerClima();

    if (!clima) {
        mostrarAviso(`<p>Consulte o clima de uma cidade na página <a href="index.html">Início</a> para montar o seu look.</p>`);
        return;
    }

    try {
        await carregarDados();
        const estacao = classificarClima(clima.temp);

        const montagem = montarLook(roupas, { ...preferencias, estacao });
        pecasAtuais = montagem.todas;
        mostrarResultado(preferencias, clima, estacao, montagem);
    } catch (erro) {
        console.error(erro);
        mostrarAviso("<p>Não foi possível montar o look agora. Tente novamente.</p>");
    }
});



contResultado.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".favoritar");

    if (!botao) return;

    const { id, titulo, descricao, link } = pecasAtuais[botao.dataset.indice];
    const favoritado = alternarFavorito({ id, titulo, descricao, link, tipo: "roupa" });

    botao.setAttribute("aria-pressed", favoritado);
    botao.querySelector("img").src = favoritado
        ? "./imagens/coracao-cheio.svg"
        : "./imagens/coracao.svg";
    
    document.dispatchEvent(new CustomEvent("favoritos-atualizados"));
});