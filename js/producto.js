const detalleContainer = document.getElementById("detalleProducto");
function obtenerIdDesdeUrl() { return new URLSearchParams(window.location.search).get("id"); }
function renderizarDetalleProducto() {
  if (!detalleContainer) return;
  const producto = productos.find(p => p.id === obtenerIdDesdeUrl());
  if (!producto) {
    detalleContainer.innerHTML = `<div class="detail-missing"><span class="eyebrow">NO ENCONTRADO</span><h1>Esta referencia no está disponible.</h1><p>Vuelve a la colección para explorar los productos.</p><a href="index.html#coleccion" class="btn btn-primary">Volver a la colección</a></div>`;
    return;
  }
  document.title = `${producto.nombre} | LIVINEX`;
  const imagenes = producto.imagenes || [];
  detalleContainer.innerHTML = `
    <div class="detail-grid">
      <div class="detail-gallery"><div class="detail-image-box"><span class="product-tag">${producto.gramaje}</span><img id="imagenPrincipal" src="${imagenes[0]}" alt="${producto.nombre}" /></div>
        ${imagenes.length > 1 ? `<div class="detail-thumbs">${imagenes.map((img,i)=>`<button type="button" class="thumb-btn${i===0?' active':''}" data-img="${img}" aria-label="Ver imagen ${i+1}"><img src="${img}" alt="" /></button>`).join("")}</div>` : ""}
      </div>
      <div class="detail-info"><span class="eyebrow">NUTRIDELI · NATURLAB</span><span class="detail-category">${producto.tipo}</span><h1>${producto.nombre}</h1><div class="detail-meta"><span>${producto.gramaje}</span><span> Sabor ${producto.sabor}</span></div>
        <p class="detail-price">${formatearPrecio(producto.precio)}</p><p class="detail-desc">${producto.descripcionCompleta}</p>
        <div class="detail-stock-note"><span>●</span> Precio y disponibilidad por confirmar</div>
        <div class="detail-qty-row"><label for="cantidadDetalle">Cantidad</label><div class="quantity-picker"><button type="button" id="qtyMinus" aria-label="Restar">−</button><input type="number" id="cantidadDetalle" min="1" max="20" value="1" /><button type="button" id="qtyPlus" aria-label="Sumar">＋</button></div></div>
        <div class="detail-actions"><button id="btnAgregarDetalle" class="btn btn-primary">Agregar al carrito <span>＋</span></button><a href="index.html#coleccion" class="btn btn-outline">Seguir explorando</a></div>
        <div class="detail-components"><h3>Información del producto</h3><p>${producto.componentes}</p><small>Verifica siempre la información y las indicaciones directamente en el empaque del producto.</small></div>
      </div>
    </div>`;
  detalleContainer.querySelectorAll(".thumb-btn").forEach(btn => btn.addEventListener("click", () => {
    document.getElementById("imagenPrincipal").src = btn.dataset.img;
    detalleContainer.querySelectorAll(".thumb-btn").forEach(b => b.classList.remove("active")); btn.classList.add("active");
  }));
  const qty = document.getElementById("cantidadDetalle");
  document.getElementById("qtyMinus").addEventListener("click", () => qty.value = Math.max(1, (parseInt(qty.value,10)||1)-1));
  document.getElementById("qtyPlus").addEventListener("click", () => qty.value = Math.min(20, (parseInt(qty.value,10)||1)+1));
  document.getElementById("btnAgregarDetalle").addEventListener("click", () => agregarAlCarrito(producto.id, Math.min(20, Math.max(1, parseInt(qty.value,10)||1))));
}
renderizarDetalleProducto();
