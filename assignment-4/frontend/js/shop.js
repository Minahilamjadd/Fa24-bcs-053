// shop.js - gets the products from the REST API with fetch() and renders the product grids
// (index.html) and the product detail page (product.html). Uses cart.js and api.js.
//   GET /api/products           -> all products (listing grids)
//   GET /api/products/:id       -> one product (product page)
//   GET /api/products?section= -> "You May Also Like"

const DEFAULT_PRODUCT_ID = 'men-4'; // Zip Bomber Jacket, the product shown in Assignment 2

// ---------- card for the listing grids ----------
const cardHTML = (p) => `
  <div class="col">
    <article class="product-card listing-card h-100 d-flex flex-column">
      <a class="thumb" href="product.html?id=${p.id}"><div class="bars"><i></i><i></i><i></i><i></i></div><img src="${p.image}" alt="${p.name}" loading="lazy"></a>
      <div class="sizes"><span>S</span><span>M</span><span>L</span><span>XL</span></div>
      <div class="meta"><h3 class="name"><a href="product.html?id=${p.id}">${p.name}</a><span class="swatches">${p.colors.map((c) => `<span style="background:${c}"></span>`).join('')}</span></h3><i class="bi bi-bookmark"></i></div>
      <div class="price-row"><del>${formatPrice(p.price)}</del><span class="off-badge">-${p.discount}% ${formatPrice(p.salePrice).toUpperCase()}</span></div>
      <button class="btn btn-cart mt-auto w-100" type="button" data-id="${p.id}">Add to Cart</button>
    </article>
  </div>`;

// smaller card for "You May Also Like"
const relatedHTML = (p) => `
  <div class="col">
    <article class="product-card h-100 d-flex flex-column">
      <a class="thumb" href="product.html?id=${p.id}"><img src="${p.image}" alt="${p.name}" loading="lazy"></a>
      <h3 class="name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="price mb-3"><del>${formatPrice(p.price)}</del><span class="now">${formatPrice(p.salePrice)}</span></div>
      <button class="btn btn-cart mt-auto w-100" type="button" data-id="${p.id}">Add to Cart</button>
    </article>
  </div>`;

// brief "Added!" feedback on the button
function flashAdded(button) {
  const label = button.dataset.label || button.textContent;
  button.dataset.label = label;
  button.textContent = 'Added!';
  setTimeout(() => { button.textContent = label; }, 800);
}

// one click handler for every "Add to Cart" button inside a container (event delegation)
function enableAddToCart(container, products) {
  container.addEventListener('click', (event) => {
    const button = event.target.closest('.btn-cart[data-id]');
    if (!button) return;
    const product = products.find((p) => p.id === button.dataset.id);
    if (!product) return;
    addToCart(product, 1);
    flashAdded(button);
  });
}

// shows an error message inside a container (textContent, so nothing is treated as HTML)
function showError(container, err) {
  console.error(err);
  const message = document.createElement('p');
  message.className = 'text-danger p-3';
  message.textContent = err.status === 0 ? err.message : `Could not load the products. ${err.message}`;
  container.replaceChildren(message);
}

// ---------- index.html ----------
function renderListings(products) {
  document.querySelectorAll('[data-section]').forEach((grid) => {
    grid.innerHTML = products
      .filter((p) => p.section === grid.dataset.section)
      .map(cardHTML)
      .join('');
    enableAddToCart(grid, products);
  });
}

// ---------- product.html ----------
const SECTION_NAMES = { sale: 'Sale', men: 'Men', women: 'Women', kids: 'Kids', accessories: 'Accessories' };

function renderProduct(product, sameSection) {
  const sectionName = SECTION_NAMES[product.section] || product.section;

  document.title = `${product.name} | Cougar`;
  document.getElementById('crumb-section').textContent = sectionName;
  document.getElementById('crumb-section').href = `index.html#${product.section}`;
  document.getElementById('crumb-name').textContent = product.name;
  document.getElementById('pd-category').textContent = sectionName;
  document.getElementById('pd-title').textContent = product.name;
  document.getElementById('pd-price').innerHTML = `<del class="text-muted me-2">${formatPrice(product.price)}</del>${formatPrice(product.salePrice)}`;
  document.querySelectorAll('.pd-main img, .pd-thumbs img:first-child').forEach((img) => {
    img.src = product.image;
    img.alt = product.name;
  });

  // quantity - / + buttons (1 to 99)
  const qtyInput = document.getElementById('qty');
  const readQty = () => Math.min(MAX_QTY, Math.max(1, parseInt(qtyInput.value, 10) || 1));
  document.getElementById('qty-minus').addEventListener('click', () => { qtyInput.value = Math.max(1, readQty() - 1); });
  document.getElementById('qty-plus').addEventListener('click', () => { qtyInput.value = Math.min(MAX_QTY, readQty() + 1); });

  // main Add to Cart button
  const addButton = document.getElementById('add-to-cart');
  addButton.addEventListener('click', () => {
    addToCart(product, readQty());
    flashAdded(addButton);
  });

  // related products: same section, not this one
  const related = document.getElementById('related');
  const others = sameSection.filter((p) => p.id !== product.id).slice(0, 4);
  related.innerHTML = others.map(relatedHTML).join('');
  enableAddToCart(related, others);
}

function showNotFound() {
  document.title = 'Product not found | Cougar';
  document.querySelector('main').innerHTML = `
    <div class="py-5 text-center">
      <h1 class="pd-title mb-3">Product not found</h1>
      <p class="text-muted mb-3">Sorry, we could not find that product.</p>
      <a href="index.html#sale" class="btn btn-cart px-4">Continue Shopping</a>
    </div>`;
}

// ---------- start ----------
(async function init() {
  const grids = document.querySelectorAll('[data-section]');
  const detail = document.getElementById('pd-title');
  if (!grids.length && !detail) return;

  try {
    if (grids.length) {
      renderListings(await api('/products'));
    }
    if (detail) {
      const id = new URLSearchParams(location.search).get('id') || DEFAULT_PRODUCT_ID;
      const product = await api(`/products/${encodeURIComponent(id)}`);
      const sameSection = await api(`/products?section=${encodeURIComponent(product.section)}`);
      renderProduct(product, sameSection);
    }
  } catch (err) {
    if (detail && err.status === 404) {
      showNotFound();
    } else if (grids.length) {
      grids.forEach((grid) => showError(grid, err));
    } else {
      showError(document.querySelector('main'), err);
    }
  }
})();
