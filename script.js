const canvas = document.getElementById("miCanvas");
const ctx = canvas.getContext("2d");

const hero = document.getElementById("experiencia");
const btnVelocidad = document.getElementById("btnVelocidad");
const btnPausa = document.getElementById("btnPausa");

let particulas = [];
let velocidadGeneral = 1;
let pausado = false;

const mouse = {
    x: null,
    y: null
};

const colores = ["#a30d27", "#d51d3b", "#e9e4dc", "#777777"];

// Ajusta el Canvas al tamaño de la ventana
function ajustarCanvas() {
    const dpr = window.devicePixelRatio || 1;

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    crearParticulas();
}

// Número aleatorio dentro de un intervalo
function aleatorio(min, max) {
    return Math.random() * (max - min) + min;
}

// Crea un objeto independiente para cada partícula
function crearParticula() {
    const radio = aleatorio(1.5, 4.5);

    return {
        x: aleatorio(radio, window.innerWidth - radio),
        y: aleatorio(radio, window.innerHeight - radio),
        radio: radio,
        velocidadX: aleatorio(-0.65, 0.65),
        velocidadY: aleatorio(-0.65, 0.65),
        color: colores[Math.floor(Math.random() * colores.length)],
        opacidad: aleatorio(0.35, 0.85)
    };
}

// Genera el sistema de partículas
function crearParticulas() {
    particulas = [];

    for (let i = 0; i < 65; i++) {
        particulas.push(crearParticula());
    }
}

// Actualiza posición y rebote de cada partícula
function actualizarParticulas() {
    for (let p of particulas) {
        p.x += p.velocidadX * velocidadGeneral;
        p.y += p.velocidadY * velocidadGeneral;

        if (p.x + p.radio > window.innerWidth || p.x - p.radio < 0) {
            p.velocidadX *= -1;
        }

        if (p.y + p.radio > window.innerHeight || p.y - p.radio < 0) {
            p.velocidadY *= -1;
        }

        // El puntero produce una pequeña repulsión
        if (mouse.x !== null && mouse.y !== null) {
            const distanciaMouse = Math.hypot(p.x - mouse.x, p.y - mouse.y);

            if (distanciaMouse < 100 && distanciaMouse > 0) {
                p.x += (p.x - mouse.x) * 0.012;
                p.y += (p.y - mouse.y) * 0.012;
            }
        }
    }
}

// Conecta partículas cercanas
function conectarParticulas() {
    for (let i = 0; i < particulas.length; i++) {
        for (let j = i + 1; j < particulas.length; j++) {
            const p1 = particulas[i];
            const p2 = particulas[j];

            const distancia = Math.hypot(p2.x - p1.x, p2.y - p1.y);

            if (distancia < 115) {
                const opacidad = 1 - distancia / 115;

                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = `rgba(190, 180, 175, ${opacidad * 0.28})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }
}

// Dibuja las partículas
function dibujarParticulas() {
    for (let p of particulas) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.globalAlpha = p.opacidad;
        ctx.fillStyle = p.color;
        ctx.fill();
    }

    ctx.globalAlpha = 1;
}

// Dibuja conexiones entre partículas y puntero
function conectarMouse() {
    if (mouse.x === null || mouse.y === null) {
        return;
    }

    for (let p of particulas) {
        const distancia = Math.hypot(p.x - mouse.x, p.y - mouse.y);

        if (distancia < 135) {
            const opacidad = 1 - distancia / 135;

            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(213, 29, 59, ${opacidad * 0.65})`;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
}

// Bucle principal de animación
function animar() {
    if (!pausado) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        actualizarParticulas();
        conectarParticulas();
        conectarMouse();
        dibujarParticulas();
    }

    requestAnimationFrame(animar);
}

// Detecta el movimiento del puntero
canvas.addEventListener("pointermove", function(event) {
    const rect = canvas.getBoundingClientRect();

    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
});

canvas.addEventListener("pointerleave", function() {
    mouse.x = null;
    mouse.y = null;
});

// Cambia entre tres velocidades
btnVelocidad.addEventListener("click", function() {
    if (velocidadGeneral === 1) {
        velocidadGeneral = 2;
        btnVelocidad.textContent = "Velocidad: 2x";
    } else if (velocidadGeneral === 2) {
        velocidadGeneral = 3;
        btnVelocidad.textContent = "Velocidad: 3x";
    } else {
        velocidadGeneral = 1;
        btnVelocidad.textContent = "Velocidad: 1x";
    }
});

// Pausa o reanuda Canvas y animaciones CSS
btnPausa.addEventListener("click", function() {
    pausado = !pausado;
    hero.classList.toggle("pausado", pausado);

    btnPausa.textContent = pausado ? "Continuar" : "Pausar";
    btnPausa.setAttribute("aria-pressed", pausado);
});

window.addEventListener("resize", ajustarCanvas);

ajustarCanvas();
animar();
