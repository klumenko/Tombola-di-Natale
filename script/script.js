const tabellone = document.getElementById("tabellone");
const btnEstrai = document.getElementById("estrai");
const txtEstratto = document.getElementById("estratto");
const txtPunto = document.getElementById("punto");

const numCartelle = 6;
const righePerCartella = 3;
const numeriPerRiga = 5;
const maxNumero = 90;

let estratti = [];

// Array delle cartelle, ciascuna con righe e punti fatti
let cartelle = [];

// Genera numeri random per tutte le cartelle
function generaCartelle() {
    let numeriDisponibili = Array.from({length: maxNumero}, (_, i) => i + 1);

    for (let c = 0; c < numCartelle; c++) {
        let cartella = [];
        let puntiFatti = [];
        for (let r = 0; r < righePerCartella; r++) {
            let riga = [];
            while (riga.length < numeriPerRiga) {
                let idx = Math.floor(Math.random() * numeriDisponibili.length);
                riga.push(numeriDisponibili[idx]);
                numeriDisponibili.splice(idx,1);
            }
            cartella.push(riga.sort((a,b)=>a-b));
            puntiFatti.push({ ambo:false, terna:false, quaterna:false, cinquina:false });
        }
        cartelle.push({ cartella, puntiFatti, tombolaFatta: false });
    }
}

// Crea il tabellone unico visivo con 2 colonne × 3 cartelle
function creaTabellone() {
    tabellone.innerHTML = "";

    for (let col = 0; col < 2; col++) { // due colonne
        for (let fila = 0; fila < 3; fila++) { // tre cartelle per colonna
            const idxCartella = col === 0 ? fila : fila + 3; // 0,1,2 -> cartelle 1-3, 3,4,5 -> 4-6

            const divCartella = document.createElement("div");
            divCartella.classList.add("cartella");

            const carta = cartelle[idxCartella];
            carta.cartella.forEach((riga, r) => {
                riga.forEach(num => {
                    const div = document.createElement("div");
                    div.classList.add("cella");
                    div.textContent = num;
                    div.dataset.cartella = idxCartella;
                    div.dataset.riga = r;
                    div.dataset.numero = num;
                    divCartella.appendChild(div);
                });
            });

            tabellone.appendChild(divCartella);
        }
    }
}

// Estrazione numero
btnEstrai.addEventListener("click", () => {
    if (estratti.length === maxNumero) return;

    let num;
    do {
        num = Math.floor(Math.random() * maxNumero) + 1;
    } while (estratti.includes(num));

    estratti.push(num);
    txtEstratto.textContent = "Numero estratto: " + num;

    segnaNumero(num);
    controllaPunti();
});

// Segna numero estratto sul tabellone
function segnaNumero(num) {
    document.querySelectorAll(".cella").forEach(cella => {
        if (Number(cella.textContent) === num) {
            cella.classList.add("estratto");
        }
    });
}

// Controlla punti su tutte le cartelle
function controllaPunti() {
    let puntoAssegnato = false;

    // Controllo righe per Ambo/Terna/Quaterna/Cinquina
    for (let i = 0; i < cartelle.length && !puntoAssegnato; i++) {
        const carta = cartelle[i];
        for (let r = 0; r < righePerCartella && !puntoAssegnato; r++) {
            const riga = carta.cartella[r];
            const punti = carta.puntiFatti[r];

            const estrattiRiga = riga.filter(n => estratti.includes(n));
            const count = estrattiRiga.length;

            let nomePunto = "";
            if (!punti.ambo && count >= 2) nomePunto = "Ambo";
            else if (!punti.terna && count >= 3) nomePunto = "Terna";
            else if (!punti.quaterna && count >= 4) nomePunto = "Quaterna";
            else if (!punti.cinquina && count >= 5) nomePunto = "Cinquina";

            if (nomePunto) {
                punti[nomePunto.toLowerCase()] = true;
                txtPunto.textContent = `Punto: ${nomePunto} (Cartella ${i+1}, Riga ${r+1})`;
                colorCelle(i,r,estrattiRiga);
                puntoAssegnato = true; // fermiamo solo il primo punto per estrazione
            }
        }
    }

    // Controllo Tombola su tutte le cartelle
    for (let i = 0; i < cartelle.length; i++) {
        const carta = cartelle[i];
        if (!carta.tombolaFatta) {
            const tuttiNumeri = carta.cartella.flat();
            const estrattiCartella = tuttiNumeri.filter(n => estratti.includes(n));
            if (estrattiCartella.length === tuttiNumeri.length) {
                carta.tombolaFatta = true;
                txtPunto.textContent = `Tombola! (Cartella ${i+1}) - GIOCO TERMINATO`;
                btnEstrai.disabled = true;
                colorCelleCartella(i, tuttiNumeri);
                break; // fine gioco
            }
        }
    }
}

// Colora le celle vincenti di rosso per una riga
function colorCelle(cartella, riga, numeri) {
    numeri.forEach(num => {
        document.querySelectorAll(`.cella[data-cartella='${cartella}'][data-riga='${riga}']`).forEach(c => {
            if (Number(c.textContent) === num) c.classList.add("riga-vincente");
        });
    });
}

// Colora tutte le celle di una cartella per Tombola
function colorCelleCartella(cartella, numeri) {
    numeri.forEach(num => {
        document.querySelectorAll(`.cella[data-cartella='${cartella}']`).forEach(c => {
            if (Number(c.textContent) === num) c.classList.add("riga-vincente");
        });
    });
}

// Avvio
generaCartelle();
creaTabellone();
