// ==========================================
// GALERÍA TURÍSTICA DE MOQUEGUA
// Filtros, animaciones y vista ampliada
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // Seleccionar los botones y las tarjetas
    const botones = document.querySelectorAll(".categorias button");
    const tarjetas = document.querySelectorAll(".tarjeta");

    // ==========================================
    // 1. FILTRAR IMÁGENES POR CATEGORÍA
    // ==========================================

    botones.forEach(function (boton) {

        boton.addEventListener("click", function () {

            // Obtener la categoría seleccionada
            const filtro = boton.dataset.filtro;

            // Mostrar u ocultar las tarjetas
            tarjetas.forEach(function (tarjeta) {

                const categoria = tarjeta.dataset.categoria;

                if (
                    filtro === "todos" ||
                    categoria === filtro
                ) {

                    tarjeta.style.display = "";

                    // Reiniciar la animación
                    tarjeta.classList.remove("aparecer");

                    void tarjeta.offsetWidth;

                    tarjeta.classList.add("aparecer");

                } else {

                    tarjeta.style.display = "none";

                }

            });

            // Actualizar el botón seleccionado
            botones.forEach(function (b) {
                b.classList.remove("seleccionado");
                b.removeAttribute("aria-pressed");
            });

            boton.classList.add("seleccionado");
            boton.setAttribute("aria-pressed", "true");

        });

    });

    // ==========================================
    // 2. CREAR LA VENTANA DE IMAGEN AMPLIADA
    // ==========================================

    const modal = document.createElement("div");

    modal.id = "modal-galeria";
    modal.className = "modal-galeria";

    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Imagen turística ampliada");

    modal.innerHTML = `
        <button
            type="button"
            class="cerrar-modal"
            aria-label="Cerrar imagen"
        >&times;</button>

        <div class="contenido-modal">
            <img class="imagen-ampliada" src="" alt="">
            <h2 class="titulo-modal"></h2>
            <p class="descripcion-modal"></p>
        </div>
    `;

    document.body.appendChild(modal);

    const imagenAmpliada = modal.querySelector(".imagen-ampliada");
    const tituloModal = modal.querySelector(".titulo-modal");
    const descripcionModal = modal.querySelector(".descripcion-modal");
    const botonCerrar = modal.querySelector(".cerrar-modal");

    let elementoAnterior = null;

    // ==========================================
    // 3. ABRIR LA IMAGEN AL HACER CLIC
    // ==========================================

    tarjetas.forEach(function (tarjeta) {

        const imagen = tarjeta.querySelector("img");

        if (!imagen) return;

        imagen.style.cursor = "zoom-in";

        imagen.setAttribute("tabindex", "0");
        imagen.setAttribute("role", "button");
        imagen.setAttribute(
            "aria-label",
            "Ampliar imagen: " + imagen.alt
        );

        function abrirImagen() {

            elementoAnterior = document.activeElement;

            // Obtener la imagen original
            imagenAmpliada.src = imagen.src;
            imagenAmpliada.alt = imagen.alt;

            // Obtener el título de la tarjeta
            const titulo = tarjeta.querySelector("h3, h2, h4");

            tituloModal.textContent = titulo
                ? titulo.textContent.trim()
                : imagen.alt;

            // Obtener la descripción de la tarjeta
            const descripcion = tarjeta.querySelector("p");

            descripcionModal.textContent = descripcion
                ? descripcion.textContent.trim()
                : "";

            // Mostrar la ventana
            modal.classList.add("activo");
            document.body.classList.add("modal-abierto");

            botonCerrar.focus();

        }

        imagen.addEventListener("click", abrirImagen);

        // Permitir abrir la imagen con Enter o Espacio
        imagen.addEventListener("keydown", function (evento) {

            if (
                evento.key === "Enter" ||
                evento.key === " "
            ) {

                evento.preventDefault();
                abrirImagen();

            }

        });

    });

    // ==========================================
    // 4. CERRAR LA VENTANA
    // ==========================================

    function cerrarImagen() {

        modal.classList.remove("activo");
        document.body.classList.remove("modal-abierto");

        // Restaurar el elemento seleccionado
        if (elementoAnterior) {
            elementoAnterior.focus();
        }

    }

    // Cerrar con el botón X
    botonCerrar.addEventListener("click", cerrarImagen);

    // Cerrar al pulsar fuera del contenido
    modal.addEventListener("click", function (evento) {

        if (evento.target === modal) {
            cerrarImagen();
        }

    });

    // Cerrar con la tecla Escape
    document.addEventListener("keydown", function (evento) {

        if (
            evento.key === "Escape" &&
            modal.classList.contains("activo")
        ) {

            cerrarImagen();

        }

    });

    // ==========================================
    // 5. INICIALIZAR EL BOTÓN SELECCIONADO
    // ==========================================

    botones.forEach(function (boton) {

        if (boton.dataset.filtro === "todos") {

            boton.classList.add("seleccionado");
            boton.setAttribute("aria-pressed", "true");

        } else {

            boton.setAttribute("aria-pressed", "false");

        }

    });

});