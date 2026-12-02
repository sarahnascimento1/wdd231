import { dados } from "../dados/lugares.mjs"

const secao = document.querySelector("#secao");

const modal = document.querySelector("#modal-lugar");
const lista = document.querySelector("#modal-lista");
const fecharBtn = document.querySelector("#fechar-modal");

function mostrarLugares(lugares) {
    lugares.forEach(item => {
        const card = document.createElement("div");
        card.classList.add("card-lugar");

        const titulo = document.createElement("h2");
        titulo.textContent = item.lugar;
        titulo.classList.add("titulo-lugar");

        const figura = document.createElement("figure");
        figura.classList.add("imagem-lugar")
        const imagem = document.createElement("img");
        imagem.src = item.imagem;
        imagem.alt = `Foto de ${item.lugar}`;
        imagem.loading = "lazy";
        imagem.width = 300;
        imagem.height = 200;
        figura.appendChild(imagem);

        const endereco = document.createElement("address");
        endereco.textContent = item.pais;
        endereco.classList.add("subtitulo-lugar");

        const detalhes = document.createElement("p");
        detalhes.textContent = item.detalhes;
        detalhes.classList.add("descricao-lugar")

        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "Saiba mais";
        botao.classList.add("botao-lugar");
        botao.addEventListener("click", () => abrirModal(item)); 

        card.append(titulo, figura, endereco, detalhes, botao);
        secao.appendChild(card);
    });
}

mostrarLugares(dados.lugares);



const ano = document.querySelector('#anoAtual');

if (ano) ano.textContent = new Date().getFullYear();


const ultimaModificacao = document.querySelector('#ultimaModificacao');
if (ultimaModificacao) ultimaModificacao.textContent = document.lastModified;



const navbtn = document.querySelector("#ham-btn");
const menu = document.querySelector("#menu-principal");

if (navbtn && menu) {
    navbtn.addEventListener('click', () => {
        navbtn.classList.toggle('show');
        menu.classList.toggle('show');

        const aberto = navbtn.classList.contains('show');

        navbtn.setAttribute('aria-expanded', aberto);
        navbtn.setAttribute(
            'aria-label',
            aberto ? 'Fechar menu' : 'Abrir menu'
        );
    });
}


function abrirModal(item) {
    const lista = document.querySelector('#lista');
    lista.innerHTML = "";

    item.informacoes.forEach((info) => {
        const li = document.createElement("li");
        li.textContent = info;
        lista.appendChild(li);
    });

    modal.setAttribute("aria-label", `Informações sobre ${item.lugar}`);
    modal.showModal();
}

if (fecharBtn) fecharBtn.addEventListener("click", () => modal.close());

modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();

});



function mostrarVisita() {
    const mensagem = document.querySelector("#visita");
    if (!mensagem) return;

    const chave = "ultimaVisita";
    const agora = Date.now();
    let ultimaVisita = null;

    try {
        ultimaVisita = localStorage.getItem(chave);
    } catch (erro) {
        console.warn("localStorage indisponível:", erro);
    }

    if (!ultimaVisita) {
        mensagem.textContent = "Boas-vindas! Entre em contato conosco caso tenha alguma dúvida.";
    } else {
        const msPorDia = 1000 * 60 * 60 * 24;
        const dias = Math.floor((agora - Number(ultimaVisita)) / msPorDia);


        if (dias < 1) {
            mensagem.textContent = "Já voltou? Que legal!";
        } else {
            mensagem.textContent = `Seu último acesso foi há ${dias} ${dias === 1 ? "dia" : "dias"}.`;
        }
    }

    try {
        localStorage.setItem(chave, String(agora));

    } catch (erro) {
        console.warn("Não foi possível salvar a visita:",erro);
    }
}

mostrarVisita();




