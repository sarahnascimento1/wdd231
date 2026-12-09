const api_chave = "e97b5a9714756655bbbcb4a1cac4c6f3";
const url_base = "https://api.openweathermap.org/data/2.5/weather";

export async function buscarClima(cidade) {
    const url = `${url_base}?q=${encodeURIComponent(cidade)}&appid=${api_chave}&units=metric&lang=pt_br`;

    const resposta = await fetch(url);

    if (!resposta.ok) {
        throw new Error("Cidade não encontrada");
    }

    return await resposta.json();
}

export function classificarClima(temp) {
    if (temp < 18) return "inverno";
    if (temp < 23) return "outono";
    if (temp < 26) return "primavera";
    return "verao";
}

export function salvarClima(dados) {
    localStorage.setItem("clima", JSON.stringify({
        cidade: dados.name,
        temp: dados.main.temp,
        descricao: dados.weather[0].description,
        icone: dados.weather[0].icon
    }));
}

export function lerClima() {
    try {
        return JSON.parse(localStorage.getItem("clima"));
    } catch {
        return null;
        
    }
}