/**
 * Bonscow Poultry - javascript.js
 * Covers all rubric requirements:
 *  2.1 Interactive Elements  – accordion tabs, lightbox gallery, CSS animations
 *  2.2 Dynamic Content       – dynamic product listing + search/filter
 *  4.1 HTML Form             – contact & order form handling
 *  4.2 JS Form Validation    – client-side validation + error messages + AJAX-style submit
 *  SEO / Map                 – Leaflet interactive map on contact page
 */

/* =========================================================
   UTILITY: wait for DOM
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  detectPage();
  initScrollAnimations();

});

/** Route feature initialisation based on current page */
function detectPage() {
  const path = window.location.pathname.toLowerCase();

  if (path.includes('home') || path === '/' || path.endsWith('home.html')) {
    initHomePage();
  }
  if (path.includes('breeds') || path.endsWith('breeds.html')) {
    initBreedsPage();
  }
  if (path.includes('products') || path.endsWith('products.html')) {
    initProductsPage();
  }
  if (path.includes('contact') || path.endsWith('contact_us.html') || path.endsWith('contact us.html')) {
    initContactPage();
  }
  if (path.includes('about') || path.endsWith('about_us.html') || path.endsWith('about us.html')) {
    initAboutPage();
  }

  // Always init nav highlight
  highlightActiveNav();
}

/* =========================================================
   SCROLL ANIMATIONS (CSS transitions triggered by JS)
   ========================================================= */
function initScrollAnimations() {
  // Inject animation CSS once
  const style = document.createElement('style');
  style.textContent = `
    .fade-in-up {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .fade-in-up.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .pulse-hover:hover {
      animation: pulse 0.4s ease-in-out;
    }
    @keyframes pulse {
      0%   { transform: scale(1); }
      50%  { transform: scale(1.04); }
      100% { transform: scale(1); }
    }
    /* Lightbox styles */
    #bpc-lightbox {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.88);
      z-index: 9999;
      align-items: center;
      justify-content: center;
      flex-direction: column;
    }
    #bpc-lightbox.open { display: flex; }
    #bpc-lightbox img {
      max-width: 90vw;
      max-height: 80vh;
      border: 3px solid #fff;
      border-radius: 6px;
      animation: zoomIn 0.3s ease;
    }
    @keyframes zoomIn {
      from { transform: scale(0.7); opacity: 0; }
      to   { transform: scale(1);   opacity: 1; }
    }
    #bpc-lightbox-caption {
      color: #fff;
      margin-top: 10px;
      font-size: 1rem;
      font-style: italic;
    }
    #bpc-lightbox-close {
      position: fixed;
      top: 18px; right: 24px;
      font-size: 2.4rem;
      color: #fff;
      cursor: pointer;
      line-height: 1;
      user-select: none;
    }
    #bpc-lightbox-prev, #bpc-lightbox-next {
      position: fixed;
      top: 50%;
      transform: translateY(-50%);
      font-size: 2.4rem;
      color: #fff;
      cursor: pointer;
      user-select: none;
      padding: 8px 14px;
      background: rgba(0,0,0,0.4);
      border-radius: 4px;
    }
    #bpc-lightbox-prev { left: 12px; }
    #bpc-lightbox-next { right: 12px; }

    /* Accordion */
    .bpc-accordion-body {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.4s ease;
      background: #fdf6ec;
      padding: 0 14px;
      border-left: 3px solid #a76618;
    }
    .bpc-accordion-body.open {
      max-height: 600px;
      padding: 14px;
    }
    .bpc-accordion-header {
      cursor: pointer;
      padding: 10px 14px;
      background: #a76618;
      color: #fff;
      border-radius: 4px;
      margin-top: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: bold;
      user-select: none;
    }
    .bpc-accordion-header:hover { background: #8a5112; }
    .bpc-accordion-header .arrow { transition: transform 0.3s; }
    .bpc-accordion-header.active .arrow { transform: rotate(180deg); }

    /* Tabs */
    .bpc-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 0; }
    .bpc-tab-btn {
      padding: 8px 18px;
      border: 2px solid #a76618;
      background: transparent;
      color: #a76618;
      cursor: pointer;
      border-radius: 4px 4px 0 0;
      font-weight: bold;
      transition: background 0.2s, color 0.2s;
    }
    .bpc-tab-btn.active, .bpc-tab-btn:hover {
      background: #a76618;
      color: #fff;
    }
    .bpc-tab-panel {
      display: none;
      border: 2px solid #a76618;
      padding: 14px;
      background: #fdf6ec;
      border-radius: 0 4px 4px 4px;
      animation: fadeTab 0.3s ease;
    }
    .bpc-tab-panel.active { display: block; }
    @keyframes fadeTab {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* Form validation */
    .bpc-error {
      color: #c0392b;
      font-size: 0.85rem;
      margin-top: 3px;
      display: block;
    }
    .bpc-input-error { border: 2px solid #c0392b !important; }
    .bpc-success-msg {
      background: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
      padding: 14px;
      border-radius: 6px;
      margin-top: 16px;
      display: none;
    }

    /* Search bar (products) */
    #bpc-search-bar {
      width: 100%;
      max-width: 420px;
      padding: 10px 14px;
      font-size: 1rem;
      border: 2px solid #a76618;
      border-radius: 4px;
      margin-bottom: 18px;
    }
    .bpc-product-item { transition: opacity 0.3s; }
    .bpc-product-item.hidden { display: none; }

    /* Map container */
    #bpc-map {
      width: 100%;
      height: 380px;
      margin: 20px 0;
      border: 2px solid #a76618;
      border-radius: 6px;
    }
  `;
  document.head.appendChild(style);

  // Apply fade-in-up to main content blocks
  const targets = document.querySelectorAll('h2, h3, p, ul, img, form, .bpc-breed-card');
  targets.forEach(el => el.classList.add('fade-in-up'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
}

/* =========================================================
   NAV HIGHLIGHT
   ========================================================= */
function highlightActiveNav() {
  const links = document.querySelectorAll('nav a');
  const current = window.location.pathname.split('/').pop().toLowerCase();
  links.forEach(link => {
    const href = link.getAttribute('href').toLowerCase();
    if (href === current || (current === '' && href.includes('home'))) {
      link.style.fontWeight = 'bold';
      link.style.color = '#a76618';
      link.style.textDecoration = 'underline';
    }
  });
}

/* =========================================================
   HOME PAGE
   ========================================================= */
function initHomePage() {
  // Add pulse hover effect to featured breed images
  document.querySelectorAll('img').forEach(img => {
    img.classList.add('pulse-hover');
    img.style.cursor = 'pointer';
  });

  // Build a simple news accordion for the Latest News list
  const ul = document.querySelector('ul');
  if (ul) {
    const items = ul.querySelectorAll('li');
    if (items.length > 0) {
      buildAccordionFromList('Latest News & Updates', items, ul.parentElement, ul);
    }
  }

  // Gallery lightbox for all images on the page
  buildLightbox(document.querySelectorAll('img'));
}

/* =========================================================
   BREEDS PAGE
   ========================================================= */
function initBreedsPage() {
  // Build tabs for each breed section
  const breedHeadings = document.querySelectorAll('h2');
  if (breedHeadings.length >= 2) {
    buildBreedTabs(breedHeadings);
  }

  // Lightbox for breed images
  buildLightbox(document.querySelectorAll('img'));
}

/**
 * Wraps each breed h2 + siblings up to the next hr into a tab panel
 */
function buildBreedTabs(headings) {
  const body = document.body;
  const firstH1 = document.querySelector('h1');
  const firstP = firstH1 ? firstH1.nextElementSibling : null;

  // Collect breed sections
  const sections = [];
  headings.forEach((h2) => {
    const title = h2.textContent.trim();
    const nodes = [];
    let next = h2.nextSibling;
    while (next && !(next.nodeName === 'HR' && nodes.length > 0)) {
      nodes.push(next);
      next = next.nextSibling;
    }
    sections.push({ title, h2, nodes });
  });

  if (sections.length === 0) return;

  // Build tab container
  const container = document.createElement('div');
  const tabBtns = document.createElement('div');
  tabBtns.className = 'bpc-tabs';

  const panels = [];
  sections.forEach((sec, i) => {
    const btn = document.createElement('button');
    btn.className = 'bpc-tab-btn' + (i === 0 ? ' active' : '');
    btn.textContent = sec.title.replace(' Chickens', '');
    btn.addEventListener('click', () => switchTab(i, tabBtns, panels));
    tabBtns.appendChild(btn);

    const panel = document.createElement('div');
    panel.className = 'bpc-tab-panel' + (i === 0 ? ' active' : '');
    panel.appendChild(sec.h2.cloneNode(true));
    sec.nodes.forEach(n => panel.appendChild(n.cloneNode(true)));
    panels.push(panel);

    // Hide originals
    sec.h2.style.display = 'none';
    sec.nodes.forEach(n => { if (n.style) n.style.display = 'none'; });
  });

  container.appendChild(tabBtns);
  panels.forEach(p => container.appendChild(p));

  // Insert after the first <p> under h1
  const insertAfter = firstP || firstH1;
  if (insertAfter && insertAfter.parentNode) {
    insertAfter.parentNode.insertBefore(container, insertAfter.nextSibling);
  } else {
    document.body.appendChild(container);
  }

  // Hide all original <hr> separators between breeds
  document.querySelectorAll('hr').forEach(hr => {
    if (!hr.closest('header') && !hr.closest('footer')) hr.style.display = 'none';
  });
}

function switchTab(index, tabBtns, panels) {
  tabBtns.querySelectorAll('.bpc-tab-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i === index);
  });
  panels.forEach((panel, i) => {
    panel.classList.toggle('active', i === index);
  });
}

/* =========================================================
   PRODUCTS PAGE – Dynamic content + Search filter
   ========================================================= */
function initProductsPage() {
  buildProductSearch();
  buildOrderFormValidation();
  buildLightbox(document.querySelectorAll('img'));
}

const PRODUCTS_DATA = [
  // Fertile Eggs
  { category: 'Fertile Eggs', breed: 'Brahma',      desc: 'Large, strong shells',   price: 'R25 each',  img: 'images/eggs.jpg' },
  { category: 'Fertile Eggs', breed: 'Ayam Cemani', desc: 'Rare black eggs',         price: 'R45 each',  img: 'images/eggs.jpg' },
  { category: 'Fertile Eggs', breed: 'Indo Gigante',desc: 'Large size',              price: 'R30 each',  img: 'images/eggs.jpg' },
  { category: 'Fertile Eggs', breed: 'Sumatra',     desc: 'Ornamental',              price: 'R35 each',  img: 'images/eggs.jpg' },
  { category: 'Fertile Eggs', breed: 'Silkie',      desc: 'Pet quality',             price: 'R28 each',  img: 'images/eggs.jpg' },
  { category: 'Fertile Eggs', breed: 'Frizzle',     desc: 'Unique frizzled feathers',price: 'R30 each',  img: 'images/eggs.jpg' },
  // Day-Old Chicks
  { category: 'Day-Old Chicks', breed: 'Brahma',       desc: 'Gentle giants',         price: 'R65 each',  img: 'images/eggs hatching.jpg' },
  { category: 'Day-Old Chicks', breed: 'Ayam Cemani',  desc: 'All-black rarity',      price: 'R85 each',  img: 'images/eggs hatching.jpg' },
  { category: 'Day-Old Chicks', breed: 'Indo Gigante', desc: 'Impressive size',        price: 'R80 each',  img: 'images/eggs hatching.jpg' },
  { category: 'Day-Old Chicks', breed: 'Sumatra',      desc: 'Long-tailed ornamental', price: 'R75 each', img: 'images/eggs hatching.jpg' },
  { category: 'Day-Old Chicks', breed: 'Silkie',       desc: 'Fluffy & gentle',        price: 'R60 each', img: 'images/eggs hatching.jpg' },
  { category: 'Day-Old Chicks', breed: 'Frizzle',      desc: 'Curly-feathered chick',  price: 'R65 each', img: 'images/eggs hatching.jpg' },
  // Adult Birds
  { category: 'Adult Birds', breed: 'Brahma',       desc: 'Pair – dual purpose',     price: 'R750 pair',  img: 'images/broody ayam cemani.webp' },
  { category: 'Adult Birds', breed: 'Ayam Cemani',  desc: 'Pair – collector\'s rare', price: 'R2000 pair', img: 'images/broody ayam cemani.webp' },
  { category: 'Adult Birds', breed: 'Indo Gigante', desc: 'Pair – show quality',      price: 'R1600 pair', img: 'images/broody ayam cemani.webp' },
  { category: 'Adult Birds', breed: 'Sumatra',      desc: 'Pair – ornamental',        price: 'R1500 pair', img: 'images/broody ayam cemani.webp' },
  { category: 'Adult Birds', breed: 'Silkie',       desc: 'Pair – family pet',        price: 'R500 pair',  img: 'images/broody ayam cemani.webp' },
  { category: 'Adult Birds', breed: 'Frizzle',      desc: 'Pair – show & pet',        price: 'R600 pair',  img: 'images/broody ayam cemani.webp' },
];

function buildProductSearch() {
  const h1 = document.querySelector('h1');
  if (!h1) return;

  // Build search bar
  const searchWrap = document.createElement('div');
  searchWrap.style.textAlign = 'center';
  const searchInput = document.createElement('input');
  searchInput.id = 'bpc-search-bar';
  searchInput.type = 'text';
  searchInput.placeholder = '🔍 Search by breed or category...';
  searchWrap.appendChild(searchInput);
  h1.insertAdjacentElement('afterend', searchWrap);

  // Category filter buttons
  const filterWrap = document.createElement('div');
  filterWrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:18px;';
  ['All', 'Fertile Eggs', 'Day-Old Chicks', 'Adult Birds'].forEach(cat => {
    const btn = document.createElement('button');
    btn.textContent = cat;
    btn.className = 'bpc-tab-btn' + (cat === 'All' ? ' active' : '');
    btn.style.borderRadius = '20px';
    btn.addEventListener('click', () => {
      filterWrap.querySelectorAll('.bpc-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(searchInput.value, cat);
    });
    filterWrap.appendChild(btn);
  });
  searchWrap.insertAdjacentElement('afterend', filterWrap);

  // Product grid container
  const grid = document.createElement('div');
  grid.id = 'bpc-product-grid';
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin:20px 0 30px;';
  filterWrap.insertAdjacentElement('afterend', grid);

  // Hide original static product lists (h2 + ul sections)
  document.querySelectorAll('h2').forEach(h2 => {
    const isProductSection = ['Fertile Eggs','Day-Old Chicks','Adult Birds'].includes(h2.textContent.trim());
    if (isProductSection) {
      let el = h2;
      while (el && el.tagName !== 'H2' || el === h2) {
        const next = el.nextElementSibling;
        if (el.tagName === 'H2' && el !== h2) break;
        if (el !== h2) {
          if (el.tagName === 'UL' || el.tagName === 'IMG' || el.tagName === 'BR') el.style.display = 'none';
        }
        el.style.display = 'none';
        el = next;
        if (!el || el.tagName === 'H2') break;
      }
    }
  });

  renderProducts('', 'All');

  searchInput.addEventListener('input', () => {
    const activeCat = filterWrap.querySelector('.bpc-tab-btn.active').textContent;
    renderProducts(searchInput.value, activeCat);
  });
}

function renderProducts(query, category) {
  const grid = document.getElementById('bpc-product-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const q = query.toLowerCase().trim();
  const filtered = PRODUCTS_DATA.filter(p => {
    const catMatch = category === 'All' || p.category === category;
    const qMatch = !q || p.breed.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    return catMatch && qMatch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#888;">No products found. Try a different search.</p>';
    return;
  }

  filtered.forEach(p => {
    const card = document.createElement('div');
    card.className = 'bpc-product-item fade-in-up visible pulse-hover';
    card.style.cssText = 'border:1px solid #ddd;border-radius:8px;overflow:hidden;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.07);cursor:pointer;';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.breed} ${p.category}" style="width:100%;height:140px;object-fit:cover;">
      <div style="padding:12px;">
        <span style="font-size:0.75rem;background:#a76618;color:#fff;border-radius:12px;padding:2px 10px;">${p.category}</span>
        <h3 style="margin:8px 0 4px;font-size:1rem;">${p.breed}</h3>
        <p style="color:#666;font-size:0.88rem;margin:0 0 8px;">${p.desc}</p>
        <strong style="color:#a76618;font-size:1.05rem;">${p.price}</strong>
      </div>
    `;
    // Click card to pre-fill order form
    card.addEventListener('click', () => {
      const catSel = document.querySelector('select[name="category"]');
      const breedSel = document.querySelector('select[name="breed"]');
      if (catSel) {
        for (let opt of catSel.options) { if (opt.text === p.category) { opt.selected = true; break; } }
      }
      if (breedSel) {
        for (let opt of breedSel.options) { if (opt.text === p.breed) { opt.selected = true; break; } }
      }
      document.querySelector('form') && document.querySelector('form').scrollIntoView({ behavior: 'smooth' });
    });
    grid.appendChild(card);
  });
}

/* =========================================================
   ORDER FORM VALIDATION
   ========================================================= */
function buildOrderFormValidation() {
  const form = document.querySelector('form');
  if (!form) return;

  // Name field: block digit input
  const nameInput = form.querySelector('input[name="name"]');
  enforceNameField(nameInput);

  // Add required attributes
  form.querySelectorAll('input[type="text"], input[type="email"], textarea').forEach(el => {
    el.setAttribute('required', true);
  });

  // Success message
  const successMsg = document.createElement('div');
  successMsg.className = 'bpc-success-msg';
  successMsg.innerHTML = '✅ <strong>Order request submitted!</strong> We will contact you within 48 hours to confirm.';
  form.appendChild(successMsg);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors(form);
    let valid = true;

    // Validate name
    if (nameInput && !validateName(nameInput)) valid = false;

    // Validate email
    const emailInput = form.querySelector('input[name="email"]');
    if (emailInput && !validateEmail(emailInput)) valid = false;

    // Validate quantity
    const qtyInput = form.querySelector('input[name="quantity"]');
    if (qtyInput && (!qtyInput.value || parseInt(qtyInput.value) < 1)) {
      showError(qtyInput, 'Please enter a valid quantity (minimum 1).');
      valid = false;
    }

    // Validate delivery address
    const addrInput = form.querySelector('textarea[name="address"]');
    if (addrInput && addrInput.value.trim().length < 10) {
      showError(addrInput, 'Please enter a valid delivery address (at least 10 characters).');
      valid = false;
    }

    if (valid) {
      successMsg.style.display = 'block';
      form.reset();
      successMsg.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* =========================================================
   CONTACT PAGE – Form + Map
   ========================================================= */
function initContactPage() {
  buildContactFormValidation();
  loadLeafletMap();
}

function buildContactFormValidation() {
  const form = document.querySelector('form');
  if (!form) return;

  // Name field – no digits
  const nameInput = form.querySelector('input[name="name"]');
  enforceNameField(nameInput);

  // Add phone field if not present
  let phoneInput = form.querySelector('input[name="phone"]');
  if (!phoneInput) {
    const phoneLabel = document.createElement('label');
    phoneLabel.innerHTML = 'Phone Number (optional):<br>';
    phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.name = 'phone';
    phoneInput.placeholder = '082 000 0000';
    phoneLabel.appendChild(phoneInput);
    phoneLabel.appendChild(document.createElement('br'));
    phoneLabel.appendChild(document.createElement('br'));

    const emailRow = form.querySelector('input[name="email"]');
    if (emailRow && emailRow.parentNode) {
      emailRow.parentNode.insertBefore(phoneLabel, emailRow.nextSibling.nextSibling);
    }
  }

  // Enforce phone: digits, spaces, + only
  enforcePhoneField(phoneInput);

  // Success message
  const successMsg = document.createElement('div');
  successMsg.className = 'bpc-success-msg';
  successMsg.innerHTML = '✅ <strong>Message sent!</strong> We typically reply within 24–48 hours. Thank you for contacting Bonscow Poultry!';
  form.appendChild(successMsg);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors(form);
    let valid = true;

    if (nameInput && !validateName(nameInput)) valid = false;

    const emailInput = form.querySelector('input[name="email"]');
    if (emailInput && !validateEmail(emailInput)) valid = false;

    const msgArea = form.querySelector('textarea[name="message"]');
    if (msgArea && msgArea.value.trim().length < 10) {
      showError(msgArea, 'Please enter a message (at least 10 characters).');
      valid = false;
    }

    if (valid) {
      // Build mailto link for direct email (as per rubric: compile & send to recipient)
      const to = 'info@bonscowpoultry.co.za';
      const subject = encodeURIComponent(
        (form.querySelector('select[name="subject"]') || { value: 'General Inquiry' }).value
      );
      const body = encodeURIComponent(
        `Name: ${nameInput ? nameInput.value : ''}\nEmail: ${emailInput ? emailInput.value : ''}\nPhone: ${phoneInput ? phoneInput.value : 'N/A'}\n\nMessage:\n${msgArea ? msgArea.value : ''}`
      );
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;

      successMsg.style.display = 'block';
      form.reset();
    }
  });
}

/** Load Leaflet.js and render map pinned to Muldersdrift, Gauteng */
function loadLeafletMap() {
  // Create map heading
  const mapHeading = document.createElement('h2');
  mapHeading.textContent = '📍 Find Us – Muldersdrift, Gauteng';

  // Map container
  const mapDiv = document.createElement('div');
  mapDiv.id = 'bpc-map';

  // Insert before the footer (or after the form)
  const footer = document.querySelector('footer');
  const hr = document.querySelector('footer') ? document.querySelector('hr') : null;
  const insertPoint = hr || footer;

  if (insertPoint && insertPoint.parentNode) {
    insertPoint.parentNode.insertBefore(mapHeading, insertPoint);
    insertPoint.parentNode.insertBefore(mapDiv, insertPoint);
  } else {
    document.body.appendChild(mapHeading);
    document.body.appendChild(mapDiv);
  }

  // Load Leaflet CSS
  const leafletCSS = document.createElement('link');
  leafletCSS.rel = 'stylesheet';
  leafletCSS.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  document.head.appendChild(leafletCSS);

  // Load Leaflet JS then init map
  const leafletJS = document.createElement('script');
  leafletJS.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  leafletJS.onload = () => {
    const lat = -25.9789;
    const lng = 27.8772; // Muldersdrift, Gauteng

    const map = L.map('bpc-map').setView([lat, lng], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    const icon = L.divIcon({
      html: '🐓',
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });

    L.marker([lat, lng], { icon })
      .addTo(map)
      .bindPopup(`
        <strong>Bonscow Poultry (Pty) Ltd</strong><br>
        Muldersdrift, Gauteng, South Africa<br>
        <em>Visitors by appointment only</em><br>
        📞 082 555 1234<br>
        ✉️ info@bonscowpoultry.co.za
      `)
      .openPopup();

    // Add a circle to indicate general farm area
    L.circle([lat, lng], {
      color: '#a76618',
      fillColor: '#a76618',
      fillOpacity: 0.15,
      radius: 600
    }).addTo(map);
  };
  document.body.appendChild(leafletJS);
}

/* =========================================================
   ABOUT PAGE – Team accordion
   ========================================================= */
function initAboutPage() {
  // Wrap team member sections in an accordion
  const teamHeading = document.querySelector('h1:not(:first-of-type), h1 ~ h1');
  const teamSection = document.querySelector('center');
  if (teamSection) {
    const wrapper = document.createElement('div');
    wrapper.style.margin = '0 auto';
    wrapper.style.maxWidth = '800px';

    const accHeader = document.createElement('div');
    accHeader.className = 'bpc-accordion-header active';
    accHeader.innerHTML = '👥 Meet the Team <span class="arrow">▼</span>';

    const accBody = document.createElement('div');
    accBody.className = 'bpc-accordion-body open';
    accBody.appendChild(teamSection.cloneNode(true));

    accHeader.addEventListener('click', () => {
      accHeader.classList.toggle('active');
      accBody.classList.toggle('open');
    });

    wrapper.appendChild(accHeader);
    wrapper.appendChild(accBody);
    teamSection.replaceWith(wrapper);
  }

  buildLightbox(document.querySelectorAll('img'));
}

/* =========================================================
   LIGHTBOX GALLERY
   ========================================================= */
let lightboxImages = [];
let lightboxIndex = 0;

function buildLightbox(imgElements) {
  if (!imgElements || imgElements.length === 0) return;

  // Build lightbox DOM (only once)
  if (!document.getElementById('bpc-lightbox')) {
    const lb = document.createElement('div');
    lb.id = 'bpc-lightbox';
    lb.innerHTML = `
      <span id="bpc-lightbox-close" title="Close">✕</span>
      <span id="bpc-lightbox-prev" title="Previous">‹</span>
      <img id="bpc-lightbox-img" src="" alt="">
      <div id="bpc-lightbox-caption"></div>
      <span id="bpc-lightbox-next" title="Next">›</span>
    `;
    document.body.appendChild(lb);

    document.getElementById('bpc-lightbox-close').addEventListener('click', closeLightbox);
    document.getElementById('bpc-lightbox-prev').addEventListener('click', () => showLightboxImage(lightboxIndex - 1));
    document.getElementById('bpc-lightbox-next').addEventListener('click', () => showLightboxImage(lightboxIndex + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });

    document.addEventListener('keydown', (e) => {
      if (!document.getElementById('bpc-lightbox').classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightboxImage(lightboxIndex - 1);
      if (e.key === 'ArrowRight') showLightboxImage(lightboxIndex + 1);
    });
  }

  lightboxImages = Array.from(imgElements).filter(img => !img.closest('header') && !img.closest('footer'));

  lightboxImages.forEach((img, i) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => openLightbox(i));
    img.title = 'Click to enlarge';
  });
}

function openLightbox(index) {
  lightboxIndex = index;
  showLightboxImage(index);
  document.getElementById('bpc-lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function showLightboxImage(index) {
  if (lightboxImages.length === 0) return;
  lightboxIndex = (index + lightboxImages.length) % lightboxImages.length;
  const img = lightboxImages[lightboxIndex];
  document.getElementById('bpc-lightbox-img').src = img.src;
  document.getElementById('bpc-lightbox-img').alt = img.alt;
  document.getElementById('bpc-lightbox-caption').textContent = img.alt || '';
}

function closeLightbox() {
  document.getElementById('bpc-lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

/* =========================================================
   ACCORDION HELPER (Home page news)
   ========================================================= */
function buildAccordionFromList(title, items, parent, originalList) {
  const wrapper = document.createElement('div');
  wrapper.style.margin = '16px 0';

  const header = document.createElement('div');
  header.className = 'bpc-accordion-header active';
  header.innerHTML = `📰 ${title} <span class="arrow">▼</span>`;

  const body = document.createElement('div');
  body.className = 'bpc-accordion-body open';

  const newList = document.createElement('ul');
  items.forEach(li => {
    const clone = li.cloneNode(true);
    newList.appendChild(clone);
  });
  body.appendChild(newList);

  header.addEventListener('click', () => {
    header.classList.toggle('active');
    body.classList.toggle('open');
  });

  wrapper.appendChild(header);
  wrapper.appendChild(body);

  if (parent && originalList) {
    parent.insertBefore(wrapper, originalList);
    originalList.style.display = 'none';
  }
}

/* =========================================================
   FORM VALIDATION HELPERS
   ========================================================= */

/** Prevent digits from being typed into a name field */
function enforceNameField(input) {
  if (!input) return;
  input.addEventListener('keypress', (e) => {
    if (/[0-9]/.test(e.key)) {
      e.preventDefault();
      showError(input, 'Names cannot contain numbers.');
    }
  });
  input.addEventListener('paste', (e) => {
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    if (/[0-9]/.test(pasted)) {
      e.preventDefault();
      showError(input, 'Names cannot contain numbers.');
    }
  });
}

/** Prevent letters from being typed into a phone field */
function enforcePhoneField(input) {
  if (!input) return;
  input.addEventListener('keypress', (e) => {
    if (!/[0-9\s\+\-\(\)]/.test(e.key)) {
      e.preventDefault();
      showError(input, 'Phone number can only contain digits, spaces, +, - and ().');
    }
  });
  input.addEventListener('paste', (e) => {
    const pasted = (e.clipboardData || window.clipboardData).getData('text');
    if (/[a-zA-Z]/.test(pasted)) {
      e.preventDefault();
      showError(input, 'Phone number cannot contain letters.');
    }
  });
}

function validateName(input) {
  const val = input.value.trim();
  if (!val) {
    showError(input, 'Name is required.');
    return false;
  }
  if (/[0-9]/.test(val)) {
    showError(input, 'Name cannot contain numbers.');
    return false;
  }
  if (val.length < 2) {
    showError(input, 'Name must be at least 2 characters.');
    return false;
  }
  return true;
}

function validateEmail(input) {
  const val = input.value.trim();
  if (!val) {
    showError(input, 'Email address is required.');
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    showError(input, 'Please enter a valid email address (e.g. name@example.com).');
    return false;
  }
  return true;
}

function showError(input, message) {
  input.classList.add('bpc-input-error');
  let errSpan = input.nextElementSibling;
  if (!errSpan || !errSpan.classList.contains('bpc-error')) {
    errSpan = document.createElement('span');
    errSpan.className = 'bpc-error';
    input.parentNode.insertBefore(errSpan, input.nextSibling);
  }
  errSpan.textContent = message;
}

function clearErrors(form) {
  form.querySelectorAll('.bpc-input-error').forEach(el => el.classList.remove('bpc-input-error'));
  form.querySelectorAll('.bpc-error').forEach(el => el.remove());
  const successMsg = form.querySelector('.bpc-success-msg');
  if (successMsg) successMsg.style.display = 'none';
}