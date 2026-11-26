function activarBoton(idBoton, idInformacion) {
    const boton = document.getElementById(idBoton);
    const informacion = document.getElementById(idInformacion);

    boton.addEventListener("click", function() {
        if (informacion.hidden) {
            informacion.hidden = false;
            boton.textContent = "Ver menos";
        } else {
            informacion.hidden = true;
            boton.textContent = "Ver más";
        }
    });
}

activarBoton("verTorata", "infoTorata");
activarBoton("verCatarata", "infoCataratas");
activarBoton("verSamegua", "infoSamegua");
activarBoton("verOmate", "infoOmate");