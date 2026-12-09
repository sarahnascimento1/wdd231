import { buscarClima, salvarClima } from "./clima.mjs";

const form = document.querySelector("#busca");
const campo = document.querySelector("#cidade");
const resultado = document.querySelector("#resultado");

form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const cidade = campo.value.trim();
    resultado.textContent = "Buscando...";

    try {
        const dados = await buscarClima(cidade);
        mostrarClima(dados);
        salvarClima(dados);
        
    } catch (erro) {
        resultado.textContent = erro.message;
    }
});

function mostrarClima(dados) {
    const { name, main, weather } = dados;
    const icone = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

    resultado.innerHTML = `
        <img src="${icone}" alt="${weather[0].description}">
        <div class="resultado-texto">
            <p><strong>${name}</strong></p>
            <p>${Math.round(main.temp)}°C, ${weather[0].description}</p>
            <p>Sensação: ${Math.round(main.feels_like)}°C | Umidade: ${main.humidity}%</p>
        </div>
        
        `;
}

