const CURRENCY = "INR";
const CART_KEY = "swarna_chuya_cart";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0
  }).format(value);
}

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
}

function addToCart(productId) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: productId, qty: 1 });
  saveCart(cart);
  showToast("Added to cart");
}

function updateQty(productId, delta) {
  const cart = getCart()
    .map((item) => (item.id === productId ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function cartItemsDetailed() {
  return getCart()
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return product ? { ...product, qty: item.qty } : null;
    })
    .filter(Boolean);
}

function cartTotal() {
  return cartItemsDetailed().reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartBadges() {
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = cartCount();
  });
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.padding = "12px 16px";
    toast.style.background = "#0f0f0f";
    toast.style.color = "#fff";
    toast.style.border = "1px solid #d4af37";
    toast.style.borderRadius = "10px";
    toast.style.zIndex = "999";
    toast.style.boxShadow = "0 8px 20px rgba(0,0,0,.2)";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = "1";
  setTimeout(() => {
    toast.style.opacity = "0";
  }, 1300);
}

function makeHeader(active) {
  const header = document.getElementById("site-header");
  if (!header) return;
  header.innerHTML = `
    <div class="container navbar">
      <a class="brand" href="index.html">Swarna Chuya Gold Plated Jewelry</a>
      <nav class="nav-links">
        <a class="${active === "home" ? "active" : ""}" href="index.html">Home</a>
        <a class="${active === "shop" ? "active" : ""}" href="shop.html">Shop</a>
        <a class="${active === "about" ? "active" : ""}" href="about.html">About</a>
        <a class="${active === "contact" ? "active" : ""}" href="contact.html">Contact</a>
        <a class="${active === "cart" ? "active" : ""}" href="cart.html">Cart <span class="cart-badge" data-cart-count>0</span></a>
      </nav>
    </div>
  `;
  updateCartBadges();
}

function makeFooter() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  footer.innerHTML = `
    <div class="container">
      <p><strong>Swarna Chuya Gold Plated Jewelry</strong> - Elegance You Can Wear</p>
      <p>Phone: 7005501078 | Location: Agartala</p>
    </div>
  `;
}

function initScrollAnimations() {
  const elements = document.querySelectorAll(".fade-up");
  if (!elements.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("show");
      });
    },
    { threshold: 0.12 }
  );
  elements.forEach((el) => observer.observe(el));
}

function productCard(product) {
  return `
    <article class="card fade-up">
      <a href="product.html?id=${product.id}">
        <img src="${product.image}" alt="${product.name}" />
      </a>
      <div class="card-body">
        <h3>${product.name}</h3>
        <p>${product.category}</p>
        <p class="price">${formatPrice(product.price)}</p>
        <button class="btn" data-add="${product.id}">Add to Cart</button>
      </div>
    </article>
  `;
}

function bindAddToCart(root = document) {
  root.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.add)));
  });
}

function initHomePage() {
  const featured = document.getElementById("featured-products");
  if (featured) {
    featured.innerHTML = PRODUCTS.slice(0, 4).map(productCard).join("");
    bindAddToCart(featured);
  }
}

function initShopPage() {
  const container = document.getElementById("shop-products");
  const categorySelect = document.getElementById("categoryFilter");
  const priceSelect = document.getElementById("priceFilter");
  if (!container || !categorySelect || !priceSelect) return;

  const render = () => {
    const category = categorySelect.value;
    const maxPrice = Number(priceSelect.value || 0);
    let list = [...PRODUCTS];
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);
    container.innerHTML = list.map(productCard).join("");
    bindAddToCart(container);
    initScrollAnimations();
  };

  categorySelect.addEventListener("change", render);
  priceSelect.addEventListener("change", render);
  render();
}

function initProductPage() {
  const root = document.getElementById("product-detail");
  if (!root) return;
  const id = Number(new URLSearchParams(location.search).get("id") || 1);
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  root.innerHTML = `
    <div class="detail-layout">
      <section>
        <div class="gallery-main"><img id="mainImage" src="${product.gallery[0]}" alt="${product.name}" /></div>
        <div class="thumbs">
          ${product.gallery
            .map(
              (img, i) =>
                `<img class="${i === 0 ? "active" : ""}" data-thumb="${img}" src="${img}" alt="${product.name} view ${i + 1}" />`
            )
            .join("")}
        </div>
      </section>
      <section>
        <h1>${product.name}</h1>
        <p>${product.description}</p>
        <p style="margin:14px 0 20px;">
          <span class="price">${formatPrice(product.price)}</span>
          <span class="strike">${formatPrice(product.oldPrice)}</span>
        </p>
        <button class="btn" data-add="${product.id}">Add to Cart</button>
        <h3 style="margin-top:24px;">Customer Reviews</h3>
        <div class="review-card" style="margin-top:10px;">"Absolutely stunning quality and finish. Looks premium!" - Aditi R.</div>
        <div class="review-card" style="margin-top:8px;">"Loved the design and comfortable to wear all day." - Neha S.</div>
      </section>
    </div>
  `;
  bindAddToCart(root);

  const mainImage = root.querySelector("#mainImage");
  root.querySelectorAll("[data-thumb]").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      mainImage.src = thumb.dataset.thumb;
      root.querySelectorAll("[data-thumb]").forEach((el) => el.classList.remove("active"));
      thumb.classList.add("active");
    });
  });
}

function initCartPage() {
  const list = document.getElementById("cart-items");
  const totalEl = document.getElementById("cart-total");
  if (!list || !totalEl) return;

  const render = () => {
    const items = cartItemsDetailed();
    if (!items.length) {
      list.innerHTML = `<p>Your cart is empty. <a style="color:#d4af37;" href="shop.html">Go to Shop</a></p>`;
      totalEl.textContent = formatPrice(0);
      return;
    }

    list.innerHTML = items
      .map(
        (item) => `
          <article class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div>
              <h3>${item.name}</h3>
              <p>${formatPrice(item.price)}</p>
              <div class="qty-controls">
                <button class="qty-btn" data-dec="${item.id}">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" data-inc="${item.id}">+</button>
                <button class="btn btn-outline" data-remove="${item.id}" style="margin-left:8px;">Remove</button>
              </div>
            </div>
            <p class="price">${formatPrice(item.price * item.qty)}</p>
          </article>
        `
      )
      .join("");
    totalEl.textContent = formatPrice(cartTotal());

    list.querySelectorAll("[data-dec]").forEach((btn) =>
      btn.addEventListener("click", () => {
        updateQty(Number(btn.dataset.dec), -1);
        render();
      })
    );
    list.querySelectorAll("[data-inc]").forEach((btn) =>
      btn.addEventListener("click", () => {
        updateQty(Number(btn.dataset.inc), 1);
        render();
      })
    );
    list.querySelectorAll("[data-remove]").forEach((btn) =>
      btn.addEventListener("click", () => {
        removeFromCart(Number(btn.dataset.remove));
        render();
      })
    );
  };
  render();
}

function initCheckoutPage() {
  const summary = document.getElementById("checkout-summary");
  const form = document.getElementById("checkout-form");
  if (!summary || !form) return;

  const items = cartItemsDetailed();
  if (!items.length) summary.innerHTML = "<p>No products in cart.</p>";
  else {
    summary.innerHTML = `
      ${items
        .map((item) => `<p>${item.name} x ${item.qty} - ${formatPrice(item.price * item.qty)}</p>`)
        .join("")}
      <hr style="margin:10px 0;">
      <p><strong>Total: ${formatPrice(cartTotal())}</strong></p>
    `;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!items.length) return showToast("Your cart is empty");
    localStorage.removeItem(CART_KEY);
    updateCartBadges();
    form.reset();
    summary.innerHTML = "<p>Thank you! Your order has been placed successfully.</p>";
    showToast("Order placed successfully");
  });
}

function initContactPage() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.reset();
    showToast("Message sent successfully");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page || "";
  makeHeader(page);
  makeFooter();
  updateCartBadges();
  initScrollAnimations();
  initHomePage();
  initShopPage();
  initProductPage();
  initCartPage();
  initCheckoutPage();
  initContactPage();
});
