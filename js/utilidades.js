function mostrarAlertaSuccess(title, text) {
    Swal.fire({
        icon: 'success',
        title: title,
        text: text,
        showConfirmButton: false,
        timer: 1500
    });
}

/**
 * Muestra una alerta de error con SweetAlert2.
 * @param {string} title - Título de la alerta.
 * @param {string} text - Contenido del mensaje.
 */
function mostrarAlertaError(title, text) {
    Swal.fire({
        icon: 'error',
        title: title,
        text: text,
        showConfirmButton: true
    });
}

async function mostrarAlertaConfirmar(title, text, confirmButtonText = 'Sí, continuar') {
    const result = await Swal.fire({
        title: title,
        text: text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: confirmButtonText,
        cancelButtonText: 'Cancelar'
    });
    return result.isConfirmed;
}

async function mostrarAlertaForm(title, htmlContent, preConfirmFn) {
    const { value: formValues } = await Swal.fire({
        title: title,
        html: htmlContent,
        focusConfirm: false,
        showCancelButton: true,
        preConfirm: preConfirmFn,
        didOpen: (popup) => {
            const vencimientoInput = popup.querySelector('#vencimiento');
            
            // Adjunta el event listener al campo después de que el formulario se ha abierto
            vencimientoInput.addEventListener('input', (e) => {
                let valor = e.target.value;
                valor = valor.replace(/\D/g, '');
                
                if (valor.length > 2) {
                    valor = valor.substring(0, 2) + '/' + valor.substring(2, 4);
                }
                
                e.target.value = valor;
            })
    }});
    return formValues;
}
