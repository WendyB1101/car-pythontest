// ===== State =====
let allCars = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// ===== DOM refs =====
const carsGrid      = document.getElementById('cars-grid');
const searchBar     = document.getElementById('search-bar');
const brandFilter   = document.getElementById('brand-filter');
const yearFilter    = document.getElementById('year-filter');
const priceFilter   = document.getElementById('price-filter');
const sortFilter    = document.getElementById('sort-filter');
const darkToggle    = document.getElementById('dark-mode-toggle');
const backToTop     = document.getElementById('back-to-top');
const favPanel      = document.getElementById('favorites-panel');
const favGrid       = document.getElementById('favorites-grid');
const favBadge      = document.getElementById('favorites-badge');
const favEmpty      = document.getElementById('fav-empty');
const favToggleBtn  = document.getElementById('favorites-toggle');
const closeFavBtn   = document.getElementById('close-favorites');

// ===== Dark Mode =====
if (localStorage.getItem('darkMode') === 'true') document.body.classList.add('dark');

darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('darkMode', document.body.classList.contains('dark'));
  const icon = darkToggle.querySelector('i');
  icon.className = document.body.classList.contains('dark') ? 'fas fa-sun' : 'fas fa-moon';
});

// ===== Favorites =====
function isFav(car) {
  return favorites.some(f => f.brand === car.brand && f.model === car.model && f.year === car.year);
}

function toggleFav(car) {
  if (isFav(car)) {
    favorites = favorites.filter(f => !(f.brand === car.brand && f.model === car.model && f.year === car.year));
  } else {
    favorites.push(car);
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
  updateFavBtns();
}

function renderFavorites() {
  favBadge.textContent = favorites.length;
  favGrid.innerHTML = '';
  if (favorites.length === 0) {
    favEmpty.style.display = 'block';
    return;
  }
  favEmpty.style.display = 'none';
  favorites.forEach(car => {
    const img = car.images?.[0] || 'https://images.unsplash.com/photo-1603730611456-0411198e07b1?auto=format&fit=crop&w=200&q=60';
    const el = document.createElement('div');
    el.className = 'fav-card';
    el.innerHTML = `
      <img src="${img}" alt="${car.brand} ${car.model}" />
      <span>${car.brand} ${car.model} (${car.year})</span>
      <button class="fav-remove" data-brand="${car.brand}" data-model="${car.model}" data-year="${car.year}" aria-label="Remove">
        <i class="fas fa-times"></i>
      </button>`;
    favGrid.appendChild(el);
  });
}

function updateFavBtns() {
  document.querySelectorAll('.btn-fav').forEach(btn => {
    const { brand, model, year } = btn.dataset;
    btn.classList.toggle('active', isFav({ brand, model, year: Number(year) }));
  });
}

favGrid.addEventListener('click', e => {
  const btn = e.target.closest('.fav-remove');
  if (!btn) return;
  const { brand, model, year } = btn.dataset;
  favorites = favorites.filter(f => !(f.brand === brand && f.model === model && f.year === Number(year)));
  localStorage.setItem('favorites', JSON.stringify(favorites));
  renderFavorites();
  updateFavBtns();
});

favToggleBtn.addEventListener('click', () => favPanel.classList.toggle('hidden'));
closeFavBtn.addEventListener('click', () => favPanel.classList.add('hidden'));

// ===== Filters =====
function getFiltered() {
  let list = [...allCars];

  const brand = brandFilter.value;
  const year  = yearFilter.value;
  const price = priceFilter.value;
  const query = searchBar.value.toLowerCase().trim();
  const sort  = sortFilter.value;

  if (brand) list = list.filter(c => c.brand === brand);
  if (year)  list = list.filter(c => String(c.year) === year);
  if (price) {
    const [min, max] = price.split('-').map(Number);
    list = list.filter(c => {
      const p = parseFloat(String(c.price).replace(/[^0-9.]/g, ''));
      return p >= min && p <= max;
    });
  }
  if (query) list = list.filter(c =>
    c.brand.toLowerCase().includes(query) || c.model.toLowerCase().includes(query)
  );

  if (sort === 'price-asc')  list.sort((a, b) => parsePrice(a) - parsePrice(b));
  if (sort === 'price-desc') list.sort((a, b) => parsePrice(b) - parsePrice(a));
  if (sort === 'year-asc')   list.sort((a, b) => a.year - b.year);
  if (sort === 'year-desc')  list.sort((a, b) => b.year - a.year);

  return list;
}

function parsePrice(car) {
  return parseFloat(String(car.price).replace(/[^0-9.]/g, '')) || 0;
}

function populateFilters() {
  const brands = [...new Set(allCars.map(c => c.brand))].sort();
  const years  = [...new Set(allCars.map(c => c.year))].sort((a, b) => b - a);

  brands.forEach(b => {
    const o = document.createElement('option');
    o.value = b; o.textContent = b;
    brandFilter.appendChild(o);
  });
  years.forEach(y => {
    const o = document.createElement('option');
    o.value = y; o.textContent = y;
    yearFilter.appendChild(o);
  });
}

// ===== Render Cars =====
function renderCars() {
  const filtered = getFiltered();
  carsGrid.innerHTML = '';

  if (filtered.length === 0) {
    carsGrid.innerHTML = '<p class="state-msg">No cars match your search.</p>';
    return;
  }

  filtered.forEach((car, i) => {
    const images = car.images?.length ? car.images : [
      'https://images.unsplash.com/photo-1603730611456-0411198e07b1?auto=format&fit=crop&w=800&q=60'
    ];

    const slides = images.map((src, idx) =>
      `<img src="${src}" class="${idx === 0 ? 'active' : ''}" alt="${car.brand} ${car.model}" loading="lazy" />`
    ).join('');

    const dots = images.length > 1
      ? `<div class="slider-dots">${images.map((_, idx) =>
          `<span class="dot ${idx === 0 ? 'active' : ''}"></span>`).join('')}</div>`
      : '';

    const prevNext = images.length > 1
      ? `<button class="slider-btn prev" aria-label="Previous"><i class="fas fa-chevron-left"></i></button>
         <button class="slider-btn next" aria-label="Next"><i class="fas fa-chevron-right"></i></button>`
      : '';

    const favActive = isFav(car) ? 'active' : '';

    const card = document.createElement('div');
    card.className = 'car-card';
    card.style.animationDelay = `${(i % 12) * 40}ms`;
    card.innerHTML = `
      <div class="slider">
        ${slides}
        ${prevNext}
        ${dots}
      </div>
      <div class="car-info">
        <h3>${car.brand} ${car.model}</h3>
        <div class="car-meta">
          <span class="tag"><i class="fas fa-calendar-alt"></i> ${car.year}</span>
          <span class="tag"><i class="fas fa-tachometer-alt"></i> ${car.mileage}</span>
        </div>
        <div class="car-price">${car.price}</div>
        <div class="card-actions">
          <a href="${car.link || '#'}" target="_blank" rel="noopener" class="btn-primary">View Details</a>
          <button class="btn-fav ${favActive}" data-brand="${car.brand}" data-model="${car.model}" data-year="${car.year}" aria-label="Save to favorites">
            <i class="fas fa-heart"></i>
          </button>
        </div>
      </div>`;

    // Slider logic
    const sliderEl = card.querySelector('.slider');
    const imgs = sliderEl.querySelectorAll('img');
    const dotsEl = sliderEl.querySelectorAll('.dot');
    let current = 0;

    function goTo(n) {
      imgs[current].classList.remove('active');
      dotsEl[current]?.classList.remove('active');
      current = (n + imgs.length) % imgs.length;
      imgs[current].classList.add('active');
      dotsEl[current]?.classList.add('active');
    }

    sliderEl.querySelector('.prev')?.addEventListener('click', e => { e.preventDefault(); goTo(current - 1); });
    sliderEl.querySelector('.next')?.addEventListener('click', e => { e.preventDefault(); goTo(current + 1); });

    // Fav button
    card.querySelector('.btn-fav').addEventListener('click', () => toggleFav(car));

    carsGrid.appendChild(card);
  });
}

// ===== Event Listeners =====
[brandFilter, yearFilter, priceFilter, sortFilter].forEach(el =>
  el.addEventListener('change', renderCars)
);
searchBar.addEventListener('input', renderCars);

// ===== Back to Top =====
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 400);
});

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ===== Load Cars =====
async function loadCars() {
  carsGrid.innerHTML = '<p class="state-msg">Loading cars...</p>';
  try {
    const res = await fetch('/api/cars');
    if (!res.ok) throw new Error('Network error');
    allCars = await res.json();
    populateFilters();
    renderFavorites();
    renderCars();
  } catch (err) {
    console.error(err);
    carsGrid.innerHTML = '<p class="state-msg">Failed to load cars. Make sure the backend is running.</p>';
  }
}

loadCars();
