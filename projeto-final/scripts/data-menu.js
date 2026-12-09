const ano = document.querySelector('#anoAtual');

if (ano) ano.textContent = new Date().getFullYear();


const ultimaModificacao = document.querySelector('#ultimaModificacao');
if (ultimaModificacao) ultimaModificacao.textContent = document.lastModified;

const navbtn = document.querySelector("#ham-btn");
const menu = document.querySelector("#menu");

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