/* =========================================
   LÓGICA JAVASCRIPT PARA MODEL-VIEWER
   Contiene la lógica del progreso de carga del modelo y la función de captura.
   ========================================= */

// =========================================
// FUNCIÓN PARA LA BARRA DE PROGRESO
// =========================================
const onProgress = (event) => {
    // El evento se dispara en el propio componente model-viewer
    const progressBar = event.target.querySelector('.progress-bar');
    const updatingBar = event.target.querySelector('.update-bar');
    
    if (!progressBar || !updatingBar) {
        console.warn("No se encontraron los elementos de la barra de progreso.");
        return;
    }

    // Actualiza el ancho de la barra
    updatingBar.style.width = `${event.detail.totalProgress * 100}%`;
    
    if (event.detail.totalProgress === 1) {
        // Carga completa: Ocultar barra y remover el listener para optimización
        progressBar.classList.add('hide');
        event.target.removeEventListener('progress', onProgress);
    } else {
        // Carga en curso: Asegurarse de que la barra esté visible
        progressBar.classList.remove('hide');
    }
};

// =========================================
// FUNCIÓN PARA CAPTURA DE PANTALLA
// =========================================
const takeScreenshot = (viewer) => {
    if (!viewer) {
        console.error("El visor de modelos es nulo.");
        return;
    }

    try {
        // Captura el render 3D actual del visor en un Blob
        viewer.toBlob().then((blob) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            
            link.download = `captura-visor-${timestamp}.png`;
            link.href = url;
            
            // Forzar la descarga
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            // Feedback visual
            const button = document.getElementById('screenshot-button');
            if (button) {
                const originalText = button.innerHTML;
                button.innerHTML = "¡Guardado! ✅";
                setTimeout(() => { button.innerHTML = originalText; }, 2000);
            }
        });
    } catch (e) {
        console.error("Error al tomar la captura con model-viewer:", e);
        console.warn("Problema de captura: Esta función solo captura el modelo 3D, no la vista AR activa en el SO.");
    }
};

// =========================================
// INICIALIZACIÓN DE LISTENERS
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const modelViewer = document.getElementById('model-viewer-helmet');
    const screenshotButton = document.getElementById('screenshot-button');
    
    if (modelViewer) {
        // Asignar listener de progreso
        modelViewer.addEventListener('progress', onProgress);
    } else {
        console.error("No se encontró el elemento <model-viewer> con el ID 'model-viewer-helmet'.");
    }

    if (screenshotButton && modelViewer) {
        // Asignar listener de captura
        screenshotButton.addEventListener('click', () => takeScreenshot(modelViewer));
    } else {
        console.error("No se encontró el botón de captura de pantalla o el visor de modelos.");
    }
});