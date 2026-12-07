// shop.js - loads products.json with fetch() and renders the product grids (index.html)
// and the product detail page (product.html). Uses cart.js.

const DEFAULT_PRODUCT_ID = 'men-4'; // Zip Bomber Jacket, the product shown in Assignment 2

async function loadProducts() {
  const response = await fetch('products.json');
  if (!response.ok) throw new Error(`Could not load products.json (HTTP ${response.status})`);
  return response.json();
}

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

function showError(container, err) {
  console.error(err);
  container.innerHTML = '<p class="text-danger p-3">Could not load the products. Open this site through a local server (see README.md), not by double-clicking the file.</p>';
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

function renderProduct(products) {
  const id = new URLSearchParams(location.search).get('id') || DEFAULT_PRODUCT_ID;
  const product = products.find((p) => p.id === id) || products.find((p) => p.id === DEFAULT_PRODUCT_ID);
  const sectionName = SECTION_NAMES[product.section];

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

  // quantity - / + buttons
  const qtyInput = document.getElementById('qty');
  const readQty = () => Math.max(1, parseInt(qtyInput.value, 10) || 1);
  document.getElementById('qty-minus').addEventListener('click', () => { qtyInput.value = Math.max(1, readQty() - 1); });
  document.getElementById('qty-plus').addEventListener('click', () => { qtyInput.value = readQty() + 1; });

  // main Add to Cart button
  const addButton = document.getElementById('add-to-cart');
  addButton.addEventListener('click', () => {
    addToCart(product, readQty());
    flashAdded(addButton);
  });

  // related products: same section, not this one
  const related = document.getElementById('related');
  related.innerHTML = products
    .filter((p) => p.section === product.section && p.id !== product.id)
    .slice(0, 4)
    .map(relatedHTML)
    .join('');
  enableAddToCart(related, products);
}

// ---------- start ----------
(async function init() {
  const grids = document.querySelectorAll('[data-section]');
  const detail = document.getElementById('pd-title');
  if (!grids.length && !detail) return;
  try {
    const products = await loadProducts();
    if (grids.length) renderListings(products);
    if (detail) renderProduct(products);
  } catch (err) {
    showError(grids[0] || document.getElementById('related'), err);
  }
})();
