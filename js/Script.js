document.addEventListener("DOMContentLoaded", () => {
  const CLAVE_HISTORIAL = "pedidosKoiKoi";
  const listaPedido = document.getElementById("lista-pedido");
  const totalPedido = document.getElementById("total-pedido");
  const botonVaciar = document.getElementById("vaciar-pedido");
  const seccionPedido = document.querySelector(".tu-pedido");

  if (listaPedido && totalPedido && botonVaciar && seccionPedido) {
    let pedido = [];

    const avisoPedido = document.createElement("p");
    avisoPedido.id = "aviso-pedido";
    avisoPedido.style.marginTop = "10px";
    avisoPedido.style.fontWeight = "bold";
    avisoPedido.style.color = "#7b241c";

    const botonConfirmar = document.createElement("button");
    botonConfirmar.type = "button";
    botonConfirmar.id = "confirmar-pedido";
    botonConfirmar.textContent = "Confirmar pedido";
    botonConfirmar.style.display = "block";
    botonConfirmar.style.width = "100%";
    botonConfirmar.style.marginTop = "10px";

    botonVaciar.insertAdjacentElement("afterend", botonConfirmar);
    seccionPedido.appendChild(avisoPedido);

    function actualizarPedido() {
      listaPedido.innerHTML = "";
      let total = 0;

      if (pedido.length === 0) {
        const mensaje = document.createElement("li");
        mensaje.textContent = "Aún no has agregado tacos.";
        listaPedido.appendChild(mensaje);
        totalPedido.textContent = "0";
        return;
      }

      pedido.forEach((taco, indice) => {
        const subtotal = taco.precio * taco.cantidad;
        total += subtotal;

        const elemento = document.createElement("li");
        elemento.style.marginBottom = "8px";

        const extras = taco.ingredientes.length
          ? taco.ingredientes.join(", ")
          : "sin ingredientes adicionales";

        const texto = document.createElement("span");
        texto.textContent =
          `${taco.cantidad} × ${taco.nombre} — Ingredientes: ${extras} — ` +
          `$${taco.precio} c/u — Subtotal: $${subtotal} `;

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Quitar";
        botonEliminar.style.padding = "4px 8px";
        botonEliminar.style.fontSize = "0.8rem";
        botonEliminar.addEventListener("click", () => {
          pedido.splice(indice, 1);
          avisoPedido.textContent = "Producto eliminado del pedido.";
          actualizarPedido();
        });

        elemento.appendChild(texto);
        elemento.appendChild(botonEliminar);
        listaPedido.appendChild(elemento);
      });

      totalPedido.textContent = total;
    }

    document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
      const botonAgregar = tarjeta.querySelector("button");
      if (!botonAgregar) return;

      botonAgregar.addEventListener("click", () => {
        const nombre = tarjeta.querySelector("h3").textContent.trim();
        const precio = Number(
          tarjeta.querySelector(".precio").textContent.replace(/[^0-9.]/g, "")
        );

        const campoCantidad = tarjeta.querySelector(".cantidad");
        const cantidad = Math.max(1, Math.floor(Number(campoCantidad.value) || 1));
        campoCantidad.value = cantidad;

        const casillasMarcadas = Array.from(
          tarjeta.querySelectorAll('input[type="checkbox"]:checked')
        );
        const ingredientes = casillasMarcadas.map((casilla) => casilla.value);

        const claveIngredientes = ingredientes.slice().sort().join(",");
        const existente = pedido.find(
          (item) =>
            item.nombre === nombre &&
            item.ingredientes.slice().sort().join(",") === claveIngredientes
        );

        if (existente) {
          existente.cantidad += cantidad;
        } else {
          pedido.push({ nombre, precio, cantidad, ingredientes });
        }

        casillasMarcadas.forEach((casilla) => {
          casilla.checked = false;
        });
        campoCantidad.value = "1";

        avisoPedido.textContent = `Se agregaron ${cantidad} × ${nombre}.`;
        actualizarPedido();
      });
    });

    botonVaciar.addEventListener("click", () => {
      pedido = [];
      avisoPedido.textContent = "El pedido se ha vaciado.";
      actualizarPedido();
    });

    botonConfirmar.addEventListener("click", () => {
      if (pedido.length === 0) {
        avisoPedido.textContent = "Agrega al menos un taco antes de confirmar.";
        return;
      }

      const historial = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || [];
      const totalActual = pedido.reduce(
        (acum, item) => acum + item.precio * item.cantidad,
        0
      );

      const nuevoPedido = {
        folio: historial.length + 1,
        fecha: new Date().toLocaleString("es-MX", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
        items: pedido.map((taco) => ({
          nombre: taco.nombre,
          precio: taco.precio,
          cantidad: taco.cantidad,
          ingredientes: taco.ingredientes,
          subtotal: taco.precio * taco.cantidad,
        })),
        total: totalActual,
      };

      historial.unshift(nuevoPedido);
      localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));

      pedido = [];
      actualizarPedido();
      avisoPedido.innerHTML =
        `¡Pedido #${nuevoPedido.folio} confirmado! ` +
        `<a href="pedidos.html" style="color:#7b241c; text-decoration:underline;">Ver en Pedidos</a>`;
    });

    actualizarPedido();
  }

  // ==========================================
  // 2. HISTORIAL DE PEDIDOS (pedidos.html)
  // ==========================================
  const contenedorHistorial = document.getElementById("contenedor-historial");
  const botonLimpiar = document.getElementById("borrar-historial");

  if (contenedorHistorial) {
    function renderizarHistorial() {
      const historial = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || [];
      contenedorHistorial.innerHTML = "";

      if (historial.length === 0) {
        contenedorHistorial.innerHTML = `
          <div class="sin-pedidos">
            <p>Todavía no hay pedidos confirmados.</p>
            <a href="menu.html">Ir al menú a pedir</a>
          </div>
        `;
        return;
      }

      historial.forEach((pedidoGuardado) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "ticket-pedido";

        const itemsHTML = (pedidoGuardado.items || [])
          .map((item) => {
            const extras =
              Array.isArray(item.ingredientes) && item.ingredientes.length > 0
                ? item.ingredientes.join(", ")
                : "sin ingredientes adicionales";
            return `<li><strong>${item.cantidad} × ${item.nombre}</strong> (${extras}) — $${item.subtotal}</li>`;
          })
          .join("");

        tarjeta.innerHTML = `
          <div class="ticket-cabecera">
            <h3>Pedido #${pedidoGuardado.folio}</h3>
            <span class="ticket-fecha">${pedidoGuardado.fecha}</span>
          </div>
          <ul class="ticket-lista">
            ${itemsHTML}
          </ul>
          <p class="ticket-total">Total pagado: $${pedidoGuardado.total}</p>
        `;

        contenedorHistorial.appendChild(tarjeta);
      });
    }

    if (botonLimpiar) {
      botonLimpiar.addEventListener("click", () => {
        localStorage.removeItem(CLAVE_HISTORIAL);
        renderizarHistorial();
      });
    }

    renderizarHistorial();
  }
});