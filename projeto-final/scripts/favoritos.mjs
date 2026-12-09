export function lerFavoritos() {
    try {
        return JSON.parse(localStorage.getItem("favoritos")) || [];
    } catch {
        return [];
    }
}

export function pFavorito(link) {
    return lerFavoritos().some((item) => item.link === link);
}

export function alternarFavorito(item) {
    const lista = lerFavoritos();
    const posicao = lista.findIndex((favorito) => favorito.link === item.link);

    if (posicao >= 0) {
        lista.splice(posicao, 1);
    } else {
        lista.push(item);
    }

    localStorage.setItem("favoritos", JSON.stringify(lista));
    return posicao < 0;
}