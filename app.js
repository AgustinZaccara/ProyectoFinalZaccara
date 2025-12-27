const STORAGE_KEY = 'carritoTiendaSuplementos';
const SHIPPING_COST = 6500;

let carrito = [];
let productos = [];

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btnLimpiar')?.addEventListener('click', limpiarCarrito);
  document.getElementById('btnComprar')?.addEventListener('click', ejecutarCompra);
  document.getElementById('closeModal')?.addEventListener('click', () =>
    document.getElementById('purchaseModal').classList.add('hidden')
  );
  document.getElementById('confirmForm')?.addEventListener('submit', finalizarCompraConfirmada);

  precargarFormulario();
  cargarCarritoDesdeLocal();
  cargarProductos();
});

/* ---------------- DATOS ASÍNCRONOS ---------------- */

function cargarProductos() {
  fetch('./data/productos.json')
    .then(res => res.json())
    .then(data => {
      productos = data;
      mostrarProductosDisponibles();
    })
    .catch(() => {
      document.getElementById('productosDisponiblesContainer').innerHTML =
        '<p class="text-red-500">Error cargando productos</p>';
    });
}

/* ---------------- LOCAL STORAGE ---------------- */

function guardarCarrito() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function cargarCarritoDesdeLocal() {
  const data = localStorage.getItem(STORAGE_KEY);
  carrito = data ? JSON.parse(data) : [];
  mostrarCarrito();
}

/* ---------------- RENDER PRODUCTOS ---------------- */

function mostrarProductosDisponibles() {
  const container = document.getElementById('productosDisponiblesContainer');
  container.innerHTML = '';

  productos.forEach(p => {
    const card = document.createElement('div');
    card.className = 'bg-white p-3 rounded-xl shadow';

    card.innerHTML = `
      ${p.oferta ? `<span class="text-xs bg-red-500 text-white px-2 rounded">20% OFF</span>` : ''}
      <img src="${p.imagen}" class="h-32 mx-auto object-contain my-2">
      <h3 class="text-sm font-bold">${p.nombre}</h3>
      <p class="text-lg font-black text-teal-600">$${p.precio.toLocaleString('es-AR')}</p>
      <button class="bg-lime-500 w-full mt-2 text-white py-1 rounded" data-id="${p.id}">
        Agregar
      </button>
    `;

    card.querySelector('button').addEventListener('click', () => agregarProducto(p));
    container.appendChild(card);
  });
}

/* ---------------- CARRITO ---------------- */

function agregarProducto(producto) {
  const item = carrito.find(p => p.id === producto.id);

  if (item) {
    item.cantidad++;
    item.subtotal = item.cantidad * item.precio;
  } else {
    carrito.push({ ...producto, cantidad: 1, subtotal: producto.precio });
  }

  guardarCarrito();
  mostrarCarrito();
}

function mostrarCarrito() {
  const lista = document.getElementById('listaTareas');
  const totalUnidades = document.getElementById('totalTareas');
  const subtotalSpan = document.getElementById('subtotalPagar');
  const totalSpan = document.getElementById('totalHoras');
  const btnComprar = document.getElementById('btnComprar');

  lista.innerHTML = '';

  if (carrito.length === 0) {
    lista.innerHTML = '<p class="text-gray-400 text-center">Carrito vacío</p>';
    totalUnidades.textContent = 0;
    subtotalSpan.textContent = 0;
    totalSpan.textContent = 0;
    btnComprar.disabled = true;
    return;
  }

  let subtotal = 0;
  let unidades = 0;

  carrito.forEach(p => {
    subtotal += p.subtotal;
    unidades += p.cantidad;

    const item = document.createElement('div');
    item.className = 'flex justify-between text-sm';
    item.innerHTML = `
      <span>${p.nombre} x${p.cantidad}</span>
      <span>$${p.subtotal.toLocaleString('es-AR')}</span>
    `;
    lista.appendChild(item);
  });

  totalUnidades.textContent = unidades;
  subtotalSpan.textContent = subtotal.toLocaleString('es-AR');
  totalSpan.textContent = (subtotal + SHIPPING_COST).toLocaleString('es-AR');
  btnComprar.disabled = false;
}

/* ---------------- COMPRA ---------------- */

function ejecutarCompra() {
  if (carrito.length === 0) return;

  const subtotal = carrito.reduce((acc, p) => acc + p.subtotal, 0);
  const total = subtotal + SHIPPING_COST;

  document.getElementById('totalPagarModal').textContent =
    total.toLocaleString('es-AR');

  document.getElementById('purchaseModal').classList.remove('hidden');
}


function finalizarCompraConfirmada(e) {
  e.preventDefault();

  document.getElementById('purchaseMessageContainer').innerHTML = `
    <div class="bg-green-100 p-4 rounded">
      <strong>Compra realizada con éxito</strong>
    </div>
  `;

  carrito = [];
  guardarCarrito();
  mostrarCarrito();
  document.getElementById('purchaseModal').classList.add('hidden');
  e.target.reset();
}

/* ---------------- OTROS ---------------- */

function limpiarCarrito() {
  carrito = [];
  guardarCarrito();
  mostrarCarrito();
}

function precargarFormulario() {
  document.getElementById('nombre').value = 'Juan Pérez';
  document.getElementById('ciudad').value = 'Buenos Aires';
}
