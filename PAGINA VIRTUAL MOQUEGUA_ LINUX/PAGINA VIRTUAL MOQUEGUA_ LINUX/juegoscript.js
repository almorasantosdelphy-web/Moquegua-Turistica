// ==========================================
// 1. OBTENER LOS ELEMENTOS DEL HTML
// ==========================================

const canvas = document.getElementById("tablero");
const ctx = canvas.getContext("2d");

const elementoPuntuacion = document.getElementById("puntuacion");
const elementoRecord = document.getElementById("record");
const elementoNivel = document.getElementById("nivel");
const elementoEstado = document.getElementById("estado");
const indicador = document.getElementById("indicador");

const pantallaInicial = document.getElementById("pantalla-inicial");
const pantallaFinal = document.getElementById("pantalla-final");
const pantallaPausa = document.getElementById("pantalla-pausa");

const resultadoFinal = document.getElementById("resultado-final");

const btnIniciar = document.getElementById("btn-iniciar");
const btnReintentar = document.getElementById("btn-reintentar");
const btnPausa = document.getElementById("btn-pausa");
const btnContinuar = document.getElementById("btn-continuar");
const btnReiniciar = document.getElementById("btn-reiniciar");


// ==========================================
// 2. CONFIGURACIÓN DEL JUEGO
// ==========================================

const TAMANO_CELDA = 20;
const COLUMNAS = canvas.width / TAMANO_CELDA;
const FILAS = canvas.height / TAMANO_CELDA;

const PUNTOS_POR_MANZANA = 10;
const VELOCIDAD_INICIAL = 150;


// ==========================================
// 3. VARIABLES DEL JUEGO
// ==========================================

let serpiente = [];
let manzana = {};

let direccion = { x: 1, y: 0 };
let siguienteDireccion = { x: 1, y: 0 };

let puntuacion = 0;
let nivel = 1;
let record = cargarRecord();

let intervalo = null;

let jugando = false;
let pausado = false;
let terminado = false;


// ==========================================
// 4. CARGAR EL RÉCORD GUARDADO
// ==========================================

function cargarRecord() {
    try {
        return Number(localStorage.getItem("snakeRecord")) || 0;
    } catch (error) {
        return 0;
    }
}

function guardarRecord() {
    try {
        localStorage.setItem("snakeRecord", String(record));
    } catch (error) {
        // El juego puede continuar aunque no se pueda guardar.
    }
}

function actualizarMarcadores() {
    elementoPuntuacion.textContent = puntuacion;
    elementoRecord.textContent = record;
    elementoNivel.textContent = nivel;
}


// ==========================================
// 5. PREPARAR UNA PARTIDA
// ==========================================

function prepararPartida() {

    detenerIntervalo();

    puntuacion = 0;
    nivel = 1;

    serpiente = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    direccion = { x: 1, y: 0 };
    siguienteDireccion = { x: 1, y: 0 };

    jugando = false;
    pausado = false;
    terminado = false;

    generarManzana();
    actualizarMarcadores();
    dibujarJuego();
}


// ==========================================
// 6. GENERAR UNA MANZANA ALEATORIA
// ==========================================

function generarManzana() {

    let posicion;

    do {
        posicion = {
            x: Math.floor(Math.random() * COLUMNAS),
            y: Math.floor(Math.random() * FILAS)
        };

    } while (
        serpiente.some(
            parte => parte.x === posicion.x &&
                     parte.y === posicion.y
        )
    );

    manzana = posicion;
}


// ==========================================
// 7. DIBUJAR EL TABLERO
// ==========================================

function dibujarTablero() {

    ctx.fillStyle = "#0a1420";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dibujar la cuadrícula.

    ctx.strokeStyle = "#142437";
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += TAMANO_CELDA) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += TAMANO_CELDA) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}


// ==========================================
// 8. DIBUJAR LA MANZANA
// ==========================================

function dibujarManzana() {

    const centroX = manzana.x * TAMANO_CELDA + TAMANO_CELDA / 2;
    const centroY = manzana.y * TAMANO_CELDA + TAMANO_CELDA / 2;

    // Tallo.

    ctx.strokeStyle = "#65a30d";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(centroX, centroY - 6);
    ctx.lineTo(centroX + 3, centroY - 10);
    ctx.stroke();

    // Fruta.

    ctx.fillStyle = "#ff4d67";
    ctx.beginPath();

    ctx.arc(
        centroX,
        centroY + 1,
        TAMANO_CELDA * 0.38,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Brillo de la manzana.

    ctx.fillStyle = "#ff9aaa";

    ctx.beginPath();
    ctx.arc(
        centroX - 3,
        centroY - 2,
        2,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// ==========================================
// 9. DIBUJAR LA SERPIENTE
// ==========================================

function dibujarSerpiente() {

    serpiente.forEach((parte, indice) => {

        const x = parte.x * TAMANO_CELDA;
        const y = parte.y * TAMANO_CELDA;

        // La cabeza tiene un color más brillante.

        ctx.fillStyle = indice === 0 ? "#7dffb3" : "#39d98a";

        ctx.beginPath();

        ctx.roundRect(
            x + 1,
            y + 1,
            TAMANO_CELDA - 2,
            TAMANO_CELDA - 2,
            5
        );

        ctx.fill();

        // Dibujar los ojos de la cabeza.

        if (indice === 0) {

            ctx.fillStyle = "#073b29";

            let ojo1;
            let ojo2;

            if (direccion.x === 1) {
                ojo1 = { x: x + 14, y: y + 6 };
                ojo2 = { x: x + 14, y: y + 14 };
            } else if (direccion.x === -1) {
                ojo1 = { x: x + 6, y: y + 6 };
                ojo2 = { x: x + 6, y: y + 14 };
            } else if (direccion.y === -1) {
                ojo1 = { x: x + 6, y: y + 6 };
                ojo2 = { x: x + 14, y: y + 6 };
            } else {
                ojo1 = { x: x + 6, y: y + 14 };
                ojo2 = { x: x + 14, y: y + 14 };
            }

            [ojo1, ojo2].forEach(ojo => {

                ctx.beginPath();

                ctx.arc(
                    ojo.x,
                    ojo.y,
                    2,
                    0,
                    Math.PI * 2
                );

                ctx.fill();
            });
        }
    });
}


// ==========================================
// 10. DIBUJAR TODO EL JUEGO
// ==========================================

function dibujarJuego() {

    dibujarTablero();
    dibujarManzana();
    dibujarSerpiente();
}


// ==========================================
// 11. INICIAR LA PARTIDA
// ==========================================

function iniciarJuego() {

    if (jugando || pausado) {
        return;
    }

    if (terminado) {
        prepararPartida();
    }

    jugando = true;
    pausado = false;

    pantallaInicial.classList.add("oculta");
    pantallaFinal.classList.add("oculta");
    pantallaPausa.classList.add("oculta");

    btnPausa.disabled = false;
    btnPausa.textContent = "⏸ Pausar";

    elementoEstado.textContent = "En partida";
    indicador.className = "punto activo";

    iniciarIntervalo();
}


// ==========================================
// 12. CONTROLAR LA VELOCIDAD
// ==========================================

function iniciarIntervalo() {

    detenerIntervalo();

    const velocidad = Math.max(
        65,
        VELOCIDAD_INICIAL - (nivel - 1) * 10
    );

    intervalo = setInterval(actualizarJuego, velocidad);
}

function detenerIntervalo() {

    if (intervalo !== null) {
        clearInterval(intervalo);
        intervalo = null;
    }
}


// ==========================================
// 13. ACTUALIZAR EL MOVIMIENTO
// ==========================================

function actualizarJuego() {

    if (!jugando || pausado || terminado) {
        return;
    }

    direccion = { ...siguienteDireccion };

    const cabezaActual = serpiente[0];

    const nuevaCabeza = {
        x: cabezaActual.x + direccion.x,
        y: cabezaActual.y + direccion.y
    };

    // Comprobar si la serpiente sale del tablero.

    const chocaConPared =
        nuevaCabeza.x < 0 ||
        nuevaCabeza.x >= COLUMNAS ||
        nuevaCabeza.y < 0 ||
        nuevaCabeza.y >= FILAS;

    if (chocaConPared) {
        finalizarJuego();
        return;
    }

    // Comprobar si come la manzana.

    const comeManzana =
        nuevaCabeza.x === manzana.x &&
        nuevaCabeza.y === manzana.y;

    // Si no come, la cola se mueve y deja libre su posición.
    // Por eso no se considera una colisión con la cola que sale.

    const cuerpoAComprobar = comeManzana
        ? serpiente
        : serpiente.slice(0, -1);

    const chocaConCuerpo = cuerpoAComprobar.some(
        parte =>
            parte.x === nuevaCabeza.x &&
            parte.y === nuevaCabeza.y
    );

    if (chocaConCuerpo) {
        finalizarJuego();
        return;
    }

    // Añadir la nueva cabeza.

    serpiente.unshift(nuevaCabeza);

    if (comeManzana) {

        puntuacion += PUNTOS_POR_MANZANA;

        // Aumentar el nivel cada 50 puntos.

        const nuevoNivel = Math.floor(puntuacion / 50) + 1;

        if (nuevoNivel !== nivel) {
            nivel = nuevoNivel;
            iniciarIntervalo();
        }

        // Actualizar el récord.

        if (puntuacion > record) {
            record = puntuacion;
            guardarRecord();
        }

        generarManzana();
        actualizarMarcadores();

    } else {

        // Eliminar la última parte para mantener la longitud.

        serpiente.pop();
    }

    dibujarJuego();
}


// ==========================================
// 14. FINALIZAR LA PARTIDA
// ==========================================

function finalizarJuego() {

    detenerIntervalo();

    jugando = false;
    pausado = false;
    terminado = true;

    resultadoFinal.textContent = puntuacion;

    pantallaInicial.classList.add("oculta");
    pantallaPausa.classList.add("oculta");
    pantallaFinal.classList.remove("oculta");

    btnPausa.disabled = true;
    btnPausa.textContent = "⏸ Pausar";

    elementoEstado.textContent = "Partida terminada";
    indicador.className = "punto finalizado";
}


// ==========================================
// 15. PAUSAR Y CONTINUAR
// ==========================================

function pausarJuego() {

    if (!jugando || terminado) {
        return;
    }

    pausado = true;
    jugando = false;

    detenerIntervalo();

    pantallaPausa.classList.remove("oculta");

    btnPausa.textContent = "▶ Continuar";

    elementoEstado.textContent = "En pausa";
    indicador.className = "punto";

}

function continuarJuego() {

    if (!pausado || terminado) {
        return;
    }

    pausado = false;
    jugando = true;

    pantallaPausa.classList.add("oculta");

    btnPausa.textContent = "⏸ Pausar";

    elementoEstado.textContent = "En partida";
    indicador.className = "punto activo";

    iniciarIntervalo();
}

function alternarPausa() {

    if (jugando) {
        pausarJuego();
    } else if (pausado) {
        continuarJuego();
    }
}


// ==========================================
// 16. CONTROLAR LAS TECLAS
// ==========================================

document.addEventListener("keydown", function(evento) {

    const tecla = evento.key.toLowerCase();

    const teclasMovimiento = [
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "w",
        "a",
        "s",
        "d"
    ];

    // Evitar que las flechas desplacen la página.

    if (teclasMovimiento.includes(tecla) || tecla === " ") {
        evento.preventDefault();
    }

    // Pausar o continuar con la barra espaciadora.

    if (tecla === " ") {
        alternarPausa();
        return;
    }

    // No permitir movimiento mientras está pausado
    // o después de finalizar.

    if (!jugando || pausado || terminado) {
        return;
    }

    let nuevaDireccion = null;

    switch (tecla) {

        case "arrowup":
        case "w":
            nuevaDireccion = { x: 0, y: -1 };
            break;

        case "arrowdown":
        case "s":
            nuevaDireccion = { x: 0, y: 1 };
            break;

        case "arrowleft":
        case "a":
            nuevaDireccion = { x: -1, y: 0 };
            break;

        case "arrowright":
        case "d":
            nuevaDireccion = { x: 1, y: 0 };
            break;
    }

    if (!nuevaDireccion) {
        return;
    }

    // Impedir que la serpiente dé una vuelta de 180 grados.

    const giroInverso =
        nuevaDireccion.x === -direccion.x &&
        nuevaDireccion.y === -direccion.y;

    if (giroInverso) {
        return;
    }

    siguienteDireccion = nuevaDireccion;

});


// ==========================================
// 17. CONECTAR LOS BOTONES
// ==========================================

btnIniciar.addEventListener("click", iniciarJuego);

btnReintentar.addEventListener("click", function() {
    prepararPartida();
    iniciarJuego();
});

btnPausa.addEventListener("click", function() {

    if (jugando) {
        pausarJuego();
    } else if (pausado) {
        continuarJuego();
    }

});

btnContinuar.addEventListener("click", continuarJuego);

btnReiniciar.addEventListener("click", function() {

    prepararPartida();
    iniciarJuego();

});
