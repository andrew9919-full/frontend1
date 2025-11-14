// ============= VALOR DEL ORO =============
async function obtenerValorOro() {
  const elemento = document.getElementById("oro-valor");
  if (!elemento) return;

  try {
    //Traer precio del oro en USD
    const resOro = await fetch("https://api.gold-api.com/price/XAU");
    if (!resOro.ok) throw new Error("Falla API oro");
    const dataOro = await resOro.json();
    const precioUSD = Number(dataOro.price);

    //  Traer tasa de cambio USD COP

    const resFx = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!resFx.ok) throw new Error("Falla API tasa");
    const dataFx = await resFx.json();
    const tasaCOP = Number(dataFx.rates?.COP);

    //Verificar que sí tengamos datos
    if (!precioUSD || !tasaCOP) throw new Error("Datos incompletos");
 
     // 4. Calcular valor del oro en COP
    const precioCOP = (precioUSD * tasaCOP).toFixed(0);
    
    // 5. Mostrar en la página

    elemento.textContent = `Oro: $${precioUSD.toFixed(
      2
    )} USD / $${precioCOP} COP`;
  } catch (error) {
    console.error("Error valor oro:", error);
    elemento.textContent = "Oro: no disponible";
  }
}

obtenerValorOro();
setInterval(obtenerValorOro, 600000);

// ============= INTRO VIDEO (BLOQUEO SCROLL) =============
const introVideo = document.getElementById("scrollVideo");
const skipIntroBtn = document.getElementById("skipIntro");

function unlockScroll() {
  document.body.classList.remove("lock-scroll");
}

if (introVideo) {
  document.body.classList.add("lock-scroll");

  introVideo.addEventListener("loadedmetadata", () => {
    introVideo.currentTime = 0;
    const playPromise = introVideo.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(() => {
        // Si no permite autoplay, liberar scroll
        unlockScroll();
      });
    }
  });

  introVideo.addEventListener("ended", () => {
    unlockScroll();
  });

  introVideo.addEventListener("error", () => {
    unlockScroll();
  });

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", () => {
      introVideo.pause();
      unlockScroll();
      window.scrollTo({
        top: window.innerHeight - 80,
        behavior: "smooth",
      });
    });
  }
}

// ============= MODO CLARO / OSCURO =============
const modeToggle = document.getElementById("modeToggle");

function aplicarTemaGuardado() {
  const saved = localStorage.getItem("thalia-theme");
  if (saved === "dark") {
    document.body.classList.add("dark-mode");
    if (modeToggle) modeToggle.textContent = "☀️";
  } else if (saved === "light") {
    document.body.classList.remove("dark-mode");
    if (modeToggle) modeToggle.textContent = "🌙";
  } else {
    // Por defecto oscuro
    document.body.classList.add("dark-mode");
    if (modeToggle) modeToggle.textContent = "☀️";
  }
}

aplicarTemaGuardado();

if (modeToggle) {
  modeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-mode");
    modeToggle.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("thalia-theme", isDark ? "dark" : "light");
  });
}

// ============= MENÚ RESPONSIVE =============
const navToggle = document.getElementById("navToggle");
const navContainer = document.querySelector(".navbar__nav");

if (navToggle && navContainer) {
  navToggle.addEventListener("click", () => {
    const isOpen = navContainer.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navContainer.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      navContainer.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// ============= CARRITO DE COMPRAS =============
const cart = []; // { id, name, price, img, qty }

const cartBody = document.getElementById("cart-body");
const cartSubtotalEl = document.getElementById("cart-subtotal");
const cartEmptyText = document.getElementById("cart-empty");

function formatCOP(value) {
  return value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

function renderCart() {
  if (!cartBody || !cartSubtotalEl || !cartEmptyText) return;

  cartBody.innerHTML = "";

  if (cart.length === 0) {
    cartEmptyText.style.display = "block";
    cartSubtotalEl.textContent = "$0";
    return;
  }

  cartEmptyText.style.display = "none";

  let subtotal = 0;

  cart.forEach((item) => {
    const row = document.createElement("tr");
    const totalItem = item.price * item.qty;
    subtotal += totalItem;

    row.innerHTML = `
      <td>
        <div class="cart__product">
          <img src="${item.img}" alt="${item.name}">
          <span>${item.name}</span>
        </div>
      </td>
      <td>${formatCOP(item.price)}</td>
      <td>
        <div class="cart__qty">
          <button class="cart__qty-btn" data-action="dec" data-id="${item.id}">-</button>
          <span>${item.qty}</span>
          <button class="cart__qty-btn" data-action="inc" data-id="${item.id}">+</button>
        </div>
      </td>
      <td>${formatCOP(totalItem)}</td>
      <td>
        <button class="cart__remove" data-action="remove" data-id="${item.id}" aria-label="Eliminar ${item.name}">
          ×
        </button>
      </td>
    `;

    cartBody.appendChild(row);
  });

  cartSubtotalEl.textContent = formatCOP(subtotal);
}

function addToCart(productEl) {
  if (!productEl) return;

  const name = productEl.dataset.name;
  const price = Number(productEl.dataset.price);
  const img = productEl.dataset.img;

  if (!name || !price || !img) {
    console.warn("Producto sin data-name/data-price/data-img");
    return;
  }

  const id = name.toLowerCase().replace(/\s+/g, "-");

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, img, qty: 1 });
  }

  renderCart();
}

// Botones "Agregar al carrito"
document.querySelectorAll(".btn-add-cart").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.currentTarget.closest(".producto");
    addToCart(card);

    // scroll opcional al carrito
    document.getElementById("carrito").scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });
});

// Controles +, -, eliminar
if (cartBody) {
  cartBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const item = cart.find((p) => p.id === id);
    if (!item) return;

    if (action === "inc") {
      item.qty += 1;
    } else if (action === "dec") {
      item.qty = Math.max(1, item.qty - 1);
    } else if (action === "remove") {
      const index = cart.findIndex((p) => p.id === id);
      if (index !== -1) cart.splice(index, 1);
    }

    renderCart();
  });
}