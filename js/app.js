/* Configura aquí el WhatsApp comercial antes de publicar. Formato internacional sin + ni espacios. */
const TELEFONO_TIENDA = "";
const STORAGE_KEY = "livinex_carrito_v2";

function cargarCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(datos) ? datos.filter(item => productos.some(p => p.id === item.id) && Number.isInteger(item.cantidad) && item.cantidad > 0) : [];
  } catch (_) { return []; }
}
let carrito = cargarCarrito();

const gridProductos = document.getElementById("gridProductos");
const contadorCarrito = document.getElementById("contadorCarrito");
const contadorDrawer = document.getElementById("contadorDrawer");
const cartItemsContainer = document.getElementById("cartItems");
const cartFooter = document.getElementById("cartFooter");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const btnAbrirCarrito = document.getElementById("btnAbrirCarrito");
const btnCerrarCarrito = document.getElementById("btnCerrarCarrito");
const checkoutForm = document.getElementById("checkoutForm");

function formatearPrecio(valor) {
  return valor == null ? "Consultar precio" : "$" + Number(valor).toLocaleString("es-CO");
}
function guardarCarrito() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito)); } catch (_) {}
  actualizarUI();
}
function imagenProducto(prod) {
  return prod.imagenes && prod.imagenes.length ? prod.imagenes[0] : "";
}
function renderizarProductos() {
  if (!gridProductos) return;
  gridProductos.innerHTML = productos.map(prod => `
    <article class="product-card">
      <a href="producto.html?id=${encodeURIComponent(prod.id)}" class="product-image-link" aria-label="Ver ${prod.nombre}">
        <span class="product-tag">${prod.gramaje}</span>
        <img src="${imagenProducto(prod)}" alt="${prod.nombre}" loading="lazy" />
      </a>
      <div class="product-info">
        <span class="product-type">${prod.tipo}</span>
        <h3><a href="producto.html?id=${encodeURIComponent(prod.id)}">${prod.nombre}</a></h3>
        <p>${prod.sabor ? `Sabor ${prod.sabor.toLowerCase()}` : "Consulta la presentación"}</p>
      </div>
      <div class="product-footer"><strong class="product-price">${formatearPrecio(prod.precio)}</strong>
        <div class="card-actions"><a class="btn btn-outline" href="producto.html?id=${encodeURIComponent(prod.id)}">Ver detalles</a><button class="btn btn-primary" type="button" data-add="${prod.id}">Agregar <span>＋</span></button></div>
      </div>
    </article>`).join("");
  gridProductos.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", () => agregarAlCarrito(btn.dataset.add)));
}
function agregarAlCarrito(id, cantidad = 1) {
  const producto = productos.find(p => p.id === id);
  if (!producto) return;
  const existente = carrito.find(item => item.id === id);
  if (existente) existente.cantidad += cantidad;
  else carrito.push({ id, cantidad, nombre: producto.nombre, gramaje: producto.gramaje, precio: producto.precio });
  guardarCarrito(); abrirCarrito();
}
function cambiarCantidad(id, delta) {
  const item = carrito.find(p => p.id === id); if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) carrito = carrito.filter(p => p.id !== id);
  guardarCarrito();
}
function eliminarDelCarrito(id) { carrito = carrito.filter(p => p.id !== id); guardarCarrito(); }
function actualizarUI() {
  const unidades = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  if (contadorCarrito) contadorCarrito.textContent = unidades;
  if (contadorDrawer) contadorDrawer.textContent = `(${unidades})`;
  if (!cartItemsContainer) return;
  if (!carrito.length) {
    cartItemsContainer.innerHTML = '<div class="empty-cart"><span>✳</span><strong>Tu carrito está vacío</strong><p>Agrega las referencias que te interesan y solicita información.</p><a href="index.html#coleccion" class="btn btn-outline">Explorar colección</a></div>';
    if (cartFooter) cartFooter.style.display = "none";
    return;
  }
  if (cartFooter) cartFooter.style.display = "block";
  cartItemsContainer.innerHTML = carrito.map(item => {
    const prod = productos.find(p => p.id === item.id);
    const img = prod ? imagenProducto(prod) : "";
    return `<div class="cart-item"><img src="${img}" alt="" /><div class="cart-item-info"><strong>${item.nombre}</strong><small>${item.gramaje} · ${formatearPrecio(item.precio)}</small><div class="cart-qty-controls"><button type="button" data-minus="${item.id}" aria-label="Restar una unidad">−</button><span>${item.cantidad}</span><button type="button" data-plus="${item.id}" aria-label="Agregar una unidad">＋</button></div></div><button type="button" class="remove-btn" data-remove="${item.id}" aria-label="Eliminar producto">×</button></div>`;
  }).join("");
  cartItemsContainer.querySelectorAll("[data-minus]").forEach(b => b.addEventListener("click", () => cambiarCantidad(b.dataset.minus, -1)));
  cartItemsContainer.querySelectorAll("[data-plus]").forEach(b => b.addEventListener("click", () => cambiarCantidad(b.dataset.plus, 1)));
  cartItemsContainer.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => eliminarDelCarrito(b.dataset.remove)));
}
function abrirCarrito() {
  if (!cartDrawer || !cartOverlay) return;
  cartDrawer.classList.add("open"); cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll");
  if (btnCerrarCarrito) btnCerrarCarrito.focus();
}
function cerrarCarrito() {
  if (!cartDrawer || !cartOverlay) return;
  cartDrawer.classList.remove("open"); cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll");
}
function enviarPedidoWhatsApp(event) {
  event.preventDefault();
  if (!carrito.length) return;
  if (!TELEFONO_TIENDA || !/^\d{10,15}$/.test(TELEFONO_TIENDA)) {
    alert("La tienda aún no tiene configurado su número de WhatsApp. Puedes completar la configuración en js/app.js.");
    return;
  }
  const nombre = document.getElementById("clienteNombre").value.trim();
  const telefono = document.getElementById("clienteTelefono").value.trim();
  const ciudad = document.getElementById("clienteCiudad").value.trim();
  const direccion = document.getElementById("clienteDireccion").value.trim();
  const pago = document.getElementById("clientePago").value;
  const lista = carrito.map(item => `• ${item.cantidad} x ${item.nombre} (${item.gramaje}) — ${formatearPrecio(item.precio)}`).join("\n");
  const mensaje = ["Hola, quiero solicitar información y disponibilidad de estos productos:", "", lista, "", "*Datos de contacto y entrega*", `Nombre: ${nombre}`, `Celular: ${telefono}`, `Municipio/departamento: ${ciudad}`, `Dirección: ${direccion}`, `Medio de pago preferido: ${pago}`, "", "Por favor confirmar precios, disponibilidad y costo de envío."].join("\n");
  window.open(`https://wa.me/${TELEFONO_TIENDA}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener,noreferrer");
}

if (btnAbrirCarrito) btnAbrirCarrito.addEventListener("click", abrirCarrito);
if (btnCerrarCarrito) btnCerrarCarrito.addEventListener("click", cerrarCarrito);
if (cartOverlay) cartOverlay.addEventListener("click", cerrarCarrito);
if (checkoutForm) checkoutForm.addEventListener("submit", enviarPedidoWhatsApp);
document.addEventListener("keydown", e => { if (e.key === "Escape") cerrarCarrito(); });
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  mainNav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { mainNav.classList.remove("nav-open"); menuToggle.setAttribute("aria-expanded", "false"); }));
}
const year = document.getElementById("yearNow"); if (year) year.textContent = new Date().getFullYear();
renderizarProductos(); actualizarUI();

// Funciones globales utilizadas desde las fichas de producto.
window.agregarAlCarrito = agregarAlCarrito;
window.abrirCarrito = abrirCarrito;
window.formatearPrecio = formatearPrecio;
