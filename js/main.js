// js/main.js

// --- Variables y Selectores del DOM ---
const containerProductos = document.getElementById('container-productos');
const carContador= document.getElementById('car-contador');
const verCarritoBtn = document.getElementById('ver-carrito-btn');
const carModal = document.getElementById('car-modal');
const cerrarModalBtn = document.querySelector('.cerrar-modal');
const carItemsContainer = document.getElementById('car-items-container');
const carTotalSpan = document.getElementById('car-total');
const vaciarCarBtn = document.getElementById('vaciar-car-btn');
const finalizarBtn = document.getElementById('finalizar-btn');
const mensajeCarVacio = document.getElementById('mensaje-car-vacio');

let productos = []; // Para almacenar todos los productos cargados
let car = JSON.parse(localStorage.getItem('car')) || []; // Cargar carrito de localStorage

// --- Funciones de Carga y Renderizado ---

/**
 * Carga los productos desde el archivo JSON local.
 */
async function cargarProductos() {
    try {
        const response = await fetch('./js/productos.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        productos = await response.json();
        renderizarProductos(productos);
    } catch (error) {
        console.error('Error al cargar los productos:', error);
        mostrarAlertaError('Error de carga', 'No se pudieron cargar los productos. Intenta de nuevo más tarde.');
    }
}

/**
 * Renderiza los productos en el contenedor principal.
 * @param {Array<Object>} productosARenderizar - Array de objetos de producto.
 */
function renderizarProductos(productosARenderizar) {
    containerProductos.innerHTML = ''; // Limpiar el contenedor antes de renderizar
    if (productosARenderizar.length === 0) {
        containerProductos.innerHTML = '<p>No hay productos disponibles en este momento.</p>';
        return;
    }

    productosARenderizar.forEach(producto => {
        const tarjetaProducto = document.createElement('div');
        tarjetaProducto.classList.add('tarjeta-producto');
        tarjetaProducto.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p>${producto.descripcion}</p>
            <p class="precio">$${producto.precio.toFixed(2)}</p>
            <button class="agregar-al-carrito" data-id="${producto.id}">Agregar al Carrito</button>
        `;
        containerProductos.appendChild(tarjetaProducto);
    });

    // Añadir event listeners a los botones "Agregar al Carrito"
    document.querySelectorAll('.agregar-al-carrito').forEach(button => {
        button.addEventListener('click', (e) => {
            const productoId = parseInt(e.target.dataset.id);
            addProductToCar(productoId);
        });
    });
}

/**
 * Actualiza la visualización del contador de ítems en el carrito.
 */
function actualizarContador() {
    const totalItems = car.reduce((acc, item) => acc + item.quantity, 0);
    carContador.textContent = totalItems;
}

/**
 * Renderiza los ítems en el modal del carrito.
 */
function renderCar() {
    carItemsContainer.innerHTML = ''; // Limpiar el contenedor del carrito
    if (car.length === 0) {
        mensajeCarVacio.classList.remove('vacio');
        carTotalSpan.textContent = '0.00';
        return;
    } else {
        mensajeCarVacio.classList.add('vacio');
    }

    car.forEach(item => {
        const producto = productos.find(p => p.id === item.productoId);
        if (!producto) return; // Si el producto no se encuentra, omitirlo

        const carItemDiv = document.createElement('div');
        carItemDiv.classList.add('car-item');
        carItemDiv.innerHTML = `
            <div class="car-item-detalles">
                <h4>${producto.nombre}</h4>
                <p>$${producto.precio.toFixed(2)} c/u</p>
            </div>
            <div class="car-item-controles">
                <button class="disminuir-car-btn" data-id="${item.productoId}">-</button>
                <input type="number" value="${item.quantity}" min="1" data-id="${item.productoId}" class="ingresar-cantidad-input">
                <button class="aumentar-btn" data-id="${item.productoId}">+</button>
                <button class="eliminar-item-btn" data-id="${item.productoId}">Eliminar</button>
            </div>
        `;
        carItemsContainer.appendChild(carItemDiv);
    });

    actualizarCarTotal();
    addEventListeners(); // Adjuntar eventos después de renderizar los ítems
}

/**
 * Actualiza el total del carrito.
 */
function actualizarCarTotal() {
    const total = car.reduce((acc, item) => {
        const producto = productos.find(p => p.id === item.productoId);
        return acc + (producto ? producto.precio * item.quantity : 0);
    }, 0);
    carTotalSpan.textContent = total.toFixed(2);
}

/**
 * Añade o actualiza un producto en el carrito.
 * @param {number} productoId - ID del producto a añadir.
 */
function addProductToCar(productoId) {
    const productToAdd = productos.find(p => p.id === productoId);
    if (!productToAdd) {
        mostrarAlertaError('Producto no encontrado', 'El producto que intentas agregar no está disponible.');
        return;
    }

    const itemExistente = car.find(item => item.productoId === productoId);

    if (itemExistente) {
        itemExistente.quantity++;
        mostrarAlertaSuccess('Producto actualizado', `${productToAdd.nombre} ahora tiene ${itemExistente.quantity} unidades en tu carrito.`);
    } else {
        car.push({ productoId: productoId, quantity: 1 });
        mostrarAlertaSuccess('Producto agregado', `${productToAdd.nombre} ha sido añadido al carrito.`);
    }

    guardarCar();
    actualizarContador();
}

/**
 * Guarda el estado actual del carrito en localStorage.
 */
function guardarCar() {
    localStorage.setItem('car', JSON.stringify(car));
}

/**
 * Adjunta event listeners a los botones del carrito (aumentar, disminuir, eliminar).
 */
function addEventListeners() {
    carItemsContainer.querySelectorAll('.aumentar-btn').forEach(button => {
        button.onclick = (e) => {
            const productoId = parseInt(e.target.dataset.id);
            cambiarCantidadItem(productoId, 1);
        };
    });

    carItemsContainer.querySelectorAll('.disminuir-btn').forEach(button => {
        button.onclick = (e) => {
            const productoId = parseInt(e.target.dataset.id);
            cambiarCantidadItem(productoId, -1);
        };
    });

    carItemsContainer.querySelectorAll('.eliminar-item-btn').forEach(button => {
        button.onclick = async (e) => {
            const productoId = parseInt(e.target.dataset.id);
            const confirmar = await mostrarAlertaConfirmar(
                'Eliminar del carrito',
                '¿Estás seguro de que quieres eliminar este producto del carrito?'
            );
            if (confirmar) {
                eliminarItemCar(productoId);
            }
        };
    });

    carItemsContainer.querySelectorAll('.ingresar-cantidad-input').forEach(input => {
        input.onchange = (e) => {
            const productoId = parseInt(e.target.dataset.id);
            const nuevaCantidad = parseInt(e.target.value);
            if (isNaN(nuevaCantidad) || nuevaCantidad < 1) {
                showErrorAlert('Cantidad inválida', 'La cantidad debe ser al menos 1.');
                // Restaurar la cantidad anterior si es inválida
                const item = car.find(i => i.productoId === productoId);
                if (item) e.target.value = item.quantity;
                return;
            }
            actCantidadItem(productoId, nuevaCantidad);
        };
    });
}

/**
 * Cambia la cantidad de un ítem en el carrito.
 * @param {number} productoId - ID del producto.
 * @param {number} act - Cantidad a sumar o restar (ej. 1 para aumentar, -1 para disminuir).
 */
function cambiarCantidadItem(productoId, act) {
    const item = car.find(i => i.productoId === productoId);
    if (item) {
        item.quantity += act;
        if (item.quantity < 1) {
            eliminarItemCar(productoId);
        } else {
            guardarCar();
            renderCar(); // Volver a renderizar para que se refleje el cambio
            actualizarContador();
        }
    }
}

/**
 * Actualiza la cantidad de un ítem en el carrito a un valor específico.
 * @param {number} productoId - ID del producto.
 * @param {number} nuevaCantidad - La nueva cantidad.
 */
function actCantidadItem(productoId, nuevaCantidad) {
    const item = car.find(i => i.productoId === productoId);
    if (item) {
        if (nuevaCantidad < 1) {
            eliminarItemCar(productoId);
        } else {
            item.quantity = nuevaCantidad;
            guardarCar();
            renderCar();
            actualizarContador();
        }
    }
}

/**
 * Elimina un ítem del carrito.
 * @param {number} productoId - ID del producto a eliminar.
 */
function eliminarItemCar(productoId) {
    car = car.filter(item => item.productoId !== productoId);
    mostrarAlertaSuccess('Producto eliminado', 'El producto ha sido eliminado del carrito.');
    guardarCar();
    renderCar(); // Volver a renderizar el carrito
    actualizarContador();
}

/**
 * Vacía completamente el carrito.
 */
async function vaciarCar() {
    if (car.length === 0) {
        mostrarAlertaError('Carrito vacío', 'No hay productos para eliminar.');}
        else{   
    const confirmar = await mostrarAlertaConfirmar(
        'Vaciar Carrito',
        '¿Estás seguro de que quieres vaciar todo el carrito?'
    );
    if (confirmar) {
        car = [];
        guardarCar();
        renderCar();
        actualizarContador();
        mostrarAlertaSuccess('Carrito vacío', 'Todos los productos han sido eliminados del carrito.');
    }}
}

/**
 * Maneja el proceso de finalización de la compra.
 */
async function finalizarCompra() {
    if (car.length === 0) {
        mostrarAlertaError('Carrito vacío', 'No puedes finalizar la compra con el carrito vacío.');
        return;
    }

    const cantidadTotal = car.reduce((acc, item) => {
        const producto = productos.find(p => p.id === item.productoId);
        return acc + (producto ? producto.precio * item.quantity : 0);
    }, 0);

    const formHtml =`
        <form class="comprar-form">
            <label for="checkout-nombre">Nombre:</label>
            <input type="text" id="checkout-nombre" placeholder="Juan" required>

            <label for="checkout-apellido">Apellido:</label>
            <input type="text" id="checkout-apellido" placeholder="Pérez" required>

            <label for="checkout-email">Email:</label>
            <input type="email" id="checkout-email" placeholder="juanperez@example.com" required>

            <label for="checkout-direccion">Dirección:</label>
            <input type="text" id="checkout-direccion" placeholder="Av. Siempre Viva 1798" required>

            <hr>
    
            <h3>Información de Pago</h3>

            <label for="tipo-tarjeta">Tipo de Tarjeta:</label>
            <select id="tipo-tarjeta" required>
                <option value="">Seleccione una opción</option>
                <option value="visa">Visa</option>
                <option value="mastercard">Mastercard</option>
            </select>

            <label for="tipo-pago">Débito o Crédito:</label>
            <select id="tipo-pago" required>
                <option value="">Seleccione una opción</option>
                <option value="debito">Débito</option>
                <option value="credito">Crédito</option>
            </select>

            <label for="numero-tarjeta">Número de Tarjeta:</label>
            <input type="text" id="numero-tarjeta" placeholder="XXXX XXXX XXXX XXXX" maxlength="16" required>

            <div class="tarjeta-info">
                <label for="vencimiento">Vencimiento:</label>
                <input type="text" id="vencimiento" placeholder="MM/AA" maxlength="5" required>

                <label for="cvv">CVV:</label>
                <input type="text" id="cvv" placeholder="CVC" maxlength="3" required>
            </div>
        </form>
    `;

    const valoresForm = await mostrarAlertaForm(
        `Finalizar Compra - Total: $${cantidadTotal.toFixed(2)}`,
        formHtml,
        () => {
            const nombre = Swal.getPopup().querySelector('#checkout-nombre').value;
            const apellido = Swal.getPopup().querySelector('#checkout-apellido').value;
            const email = Swal.getPopup().querySelector('#checkout-email').value;
            const direccion = Swal.getPopup().querySelector('#checkout-direccion').value;

            if (!nombre || !apellido || !email || !direccion) {
                Swal.showValidationMessage('Por favor, completa todos los campos.');
                return false;
            }
            return { nombre, apellido, email, direccion };
        }
        
    );

    if (valoresForm) {
        // Simular un procesamiento de compra
        Swal.fire({
            title: 'Procesando tu pedido...',
            html: 'Por favor, espera un momento.',
            timer: 2000,
            timerProgressBar: true,
            didOpen: () => {
                Swal.showLoading();
            }
        }).then(() => {
            // Mostrar confirmación
            const orden = car.map(item => {
                const producto = productos.find(p => p.id === item.productoId);
                return `${producto.nombre} (x${item.quantity}) - $${(producto.precio * item.quantity).toFixed(2)}`;
            }).join('<br>');

            Swal.fire({
                icon: 'success',
                title: '¡Compra Exitosa!',
                html: `
                    <p>Gracias por tu compra, <strong>${valoresForm.nombre} ${valoresForm.apellido}</strong>!</p>
                    <p>Tu pedido será enviado a: <strong>${valoresForm.direccion}</strong></p>
                    <p>Recibirás un email de confirmación en: <strong>${valoresForm.email}</strong></p>
                    <br>
                    <h3>Resumen del Pedido:</h3>
                    <p style="text-align: left;">${orden}</p>
                    <p style="font-size: 1.2rem; font-weight: bold; text-align: right;">Total Pagado: $${cantidadTotal.toFixed(2)}</p>
                `,
                confirmButtonText: 'Aceptar'
            });

            // Vaciar carrito después de la compra exitosa
            car = [];
            guardarCar();
            actualizarContador();
            renderCar(); // Refrescar el modal del carrito
            carModal.style.display = 'none'; // Cerrar el modal del carrito
        });
    }
}

// --- Event Listeners Globales ---

// Abrir modal del carrito
verCarritoBtn.addEventListener('click', () => {
    carModal.style.display = 'block';
    renderCar();
});

// Cerrar modal del carrito
cerrarModalBtn.addEventListener('click', () => {
    carModal.style.display = 'none';
});

// Cerrar modal si se hace clic fuera de su contenido
window.addEventListener('click', (event) => {
    if (event.target === carModal) {
        carModal.style.display = 'none';
    }
});

// Vaciar carrito
vaciarCarBtn.addEventListener('click', vaciarCar);

// Finalizar compra
finalizarBtn.addEventListener('click', finalizarCompra);


// --- Inicialización al cargar la página ---
document.addEventListener('DOMContentLoaded', () => {
    cargarProductos(); // Cargar productos al inicio
    actualizarContador(); // Actualizar contador del carrito
});