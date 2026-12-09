import { buscarClima, classificarClima, salvarClima, lerClima } from "./clima.mjs";

import { pFavorito, alternarFavorito } from "./favoritos.mjs";

let estacaoAtual = "";

const climaAtual = document.querySelector("#clima-atual");
const alimentos = document.querySelector("#alimentos");
const lugares = document.querySelector("#lugares");
const roupas = document.querySelector("#roupas")


const caixa = document.querySelector("#paletas");
const modal = document.querySelector("#paleta");
const modalTitulo = document.querySelector("#titulo");
const modalDescricao = document.querySelector("#descricao");
const modalCores = document.querySelector("#colors");

const estacoes = {
    verao: "Verão",
    outono: "Outono",
    inverno: "Inverno",
    primavera: "Primavera"
};


const rotulos = {
    inverno: "dias frios",
    outono: "dias frescos",
    primavera: "dias amenos",
    verao: "dias quentes"
};

let dados = {};

async function iniciar() {
    try {
        const resposta = await fetch("./dados/projeto.json");
        dados = await resposta.json()
        mostrarCartoes();

        const salvo = lerClima();

        if (salvo) {
            atualizar(salvo);
        } else {
            mostrarFormulario();
        }

    } catch (erro) {
        caixa.textContent = "Não foi possível carregar as cores.";
        
    }
}


function mostrarCartoes() {
    caixa.innerHTML = Object.entries(dados).map(([estacao, info]) => `
         <button type="button" class="cartao-estacao" data-estacao="${estacao}">
                <span class="cartao-nome">${estacoes[estacao]}</span>
                <img src="${info.icone}" alt="">
        </button>
    `).join("");

    caixa.querySelectorAll(".cartao-estacao").forEach((botao) => {
        botao.addEventListener("click", () => abrirModal(botao.dataset.estacao));
    });
}

function abrirModal(estacao) {
    const info = dados[estacao];

    modalTitulo.textContent = estacoes[estacao];
    modalDescricao.textContent = info.descricao;

    modalCores.innerHTML = info.cores.map((item) => `
        <li>
            <div class="amostra" style="background-color: ${item.cor}"></div>
            <span>${item.nome}</span>
        </li>
    `).join("");

    modal.showModal();
}


document.querySelector("#modal-fechar").addEventListener("click", () => modal.close());

modal.addEventListener("click", (evento) => {
    if (evento.target === modal) modal.close();
});


function montarLista(itens, tipo) {
    return itens.map((item, indice) => {
        const favorito = pFavorito(item.link);
        const icone = favorito ? "coracao-cheio.svg" : "coracao.svg";


        return `

            <li>
                <button type="button" class="favoritar" data-tipo="${tipo}" data-indice="${indice}"
                    aria-label="Favoritar ${item.titulo}" aria-pressed="${favorito}">
                    <img src="./imagens/${icone}" alt="">
                </button>
                <a href="${item.link}" target="_blank" rel="noopener noreferrer">${item.titulo}</a>
                <p>${item.descricao}</p>
            </li>
        `;
    }).join("");
}

function mostrarClima(clima) {

    const imagem = clima.icone
        ? `<img src="https://openweathermap.org/img/wn/${clima.icone}@2x.png" alt="${clima.descricao}">`
        : "";
    
    climaAtual.innerHTML = `
        <h2>Clima em ${clima.cidade}</h2>
        ${imagem}
        <p>${Math.round(clima.temp)}°C, ${clima.descricao}</p>
        
    `;
    
}

function mostrarSugestoes(clima) {
    const estacao = classificarClima(clima.temp);
    const info = dados[estacao];
    estacaoAtual = estacao;

    alimentos.innerHTML = `
        <h2>O que comer em ${rotulos[estacao]}</h2>
        <ul>${montarLista(info.comida, "comida")}</ul>
    `;

    lugares.innerHTML = `
        <h2>Onde ir em ${rotulos[estacao]}</h2>
        <ul>${montarLista(info.lugar, "lugar")}</ul>
    `;

    roupas.innerHTML = `
        <h2>O que vestir em ${rotulos[estacao]}</h2>
        <ul>${montarLista(info.roupa, "roupa")}</ul>`
}

function mostrarFormulario() {
    roupas.innerHTML = "";
    alimentos.innerHTML = "";
    lugares.innerHTML = "";
    

    climaAtual.innerHTML = `
        <p>Consulte o clima de uma cidade para ver sugestões de comida e lugares.</p>
        <form id="form-busca" class="busca">
            <input type="text" id="cidade" name="cidade" placeholder="Digite uma cidade" aria-label="Cidade" required>
            <button type="submit" class="botao">Consultar clima</button>
        </form>
        <p id="erro" role="alert"></p>
    `;

    document.querySelector("#form-busca").addEventListener("submit", async (evento) => {
        evento.preventDefault();
        const cidade = document.querySelector("#cidade").value.trim();

        try {
            const resultado = await buscarClima(cidade);
            salvarClima(resultado);
            atualizar(lerClima());
        } catch (erro) {
            document.querySelector("#erro").textContent = erro.message;
        }
    });
}


function irParaSecao() {
    const id = window.location.hash.slice(1);

    if (!id) return;

    const secao = document.getElementById(id);

    if (secao && secao.innerHTML.trim() !== "") {
        secao.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function atualizar(clima) {
    mostrarClima(clima);
    mostrarSugestoes(clima);
    irParaSecao();
}

document.querySelector(".conteudo").addEventListener("click", (evento) => {
    const botao = evento.target.closest(".favoritar");

    if (!botao) return;

    const item = dados[estacaoAtual][botao.dataset.tipo][botao.dataset.indice];
    const favoritado = alternarFavorito({ ...item, tipo: botao.dataset.tipo });

    botao.setAttribute("aria-pressed", favoritado);
    botao.querySelector("img").src = favoritado
        ? "./imagens/coracao-cheio.svg"
        : "./imagens/coracao.svg";
});

iniciar();