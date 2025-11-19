/**
 * filter.js
 * Fitur: JSON Fetch, Search, Price Slider (Rupiah), Pagination Style Template
 */

// --- 1. DEFINISI VARIABEL ---
const productContainer = document.getElementById("product-container");
const paginationContainer = document.getElementById("pagination");
const minPriceInput = document.getElementById("minPriceInput");
const maxPriceInput = document.getElementById("maxPriceInput");
const rangeMin = document.querySelector(".min-range");
const rangeMax = document.querySelector(".max-range");
const progress = document.querySelector(".slider-progress");
const productSearchInput = document.getElementById("productSearch");

// Label Harga di atas Slider
const minPriceText = document.querySelector(".min-price");
const maxPriceText = document.querySelector(".max-price");

const priceGap = 10000;
let currentCategory = "all";
let currentKeyword = "";
let allProductsData = [];

const ITEMS_PER_PAGE = 4; // Ubah jumlah produk per halaman di sini
let currentPage = 1;

// --- 2. HELPER FORMAT RUPIAH ---
const formatRupiah = (number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(number);
};

// --- 3. UPDATE LABEL HARGA ---
function updatePriceLabels(min, max) {
  if (minPriceText) minPriceText.innerText = formatRupiah(min);
  if (maxPriceText) maxPriceText.innerText = formatRupiah(max);
}

// --- 4. SLIDER LOGIC ---
function updateProgressBar() {
  if (!rangeMin || !rangeMax || !progress) return;

  const minVal = parseInt(rangeMin.value);
  const maxVal = parseInt(rangeMax.value);
  const maxRange = parseInt(rangeMax.max);

  const leftPercent = (minVal / maxRange) * 100;
  const rightPercent = 100 - (maxVal / maxRange) * 100;

  progress.style.left = leftPercent + "%";
  progress.style.right = rightPercent + "%";

  updatePriceLabels(minVal, maxVal);
}

// Event Listeners Slider
if (rangeMin && rangeMax) {
  [rangeMin, rangeMax].forEach((input) => {
    input.addEventListener("input", (e) => {
      let minVal = parseInt(rangeMin.value);
      let maxVal = parseInt(rangeMax.value);

      if (maxVal - minVal < priceGap) {
        if (e.target.className === "min-range")
          rangeMin.value = maxVal - priceGap;
        else rangeMax.value = minVal + priceGap;
      } else {
        minPriceInput.value = minVal;
        maxPriceInput.value = maxVal;
        updateProgressBar();
      }
    });
  });
}

// Event Listeners Input Manual
if (minPriceInput && maxPriceInput) {
  [minPriceInput, maxPriceInput].forEach((input) => {
    input.addEventListener("input", (e) => {
      let minVal = parseInt(minPriceInput.value);
      let maxVal = parseInt(maxPriceInput.value);
      const maxRange = parseInt(rangeMax.max);

      if (maxVal - minVal >= priceGap && maxVal <= maxRange && minVal >= 0) {
        if (e.target.id === "minPriceInput") rangeMin.value = minVal;
        else rangeMax.value = maxVal;
        updateProgressBar();
      }
    });
  });
}

// --- 5. LOAD DATA JSON ---
async function loadProducts() {
  try {
    const response = await fetch("assets/js/products.json");
    const products = await response.json();
    allProductsData = products;
    checkUrlParams(); // Cek jika ada pencarian dari home
  } catch (error) {
    console.error("Error loading JSON:", error);
  }
}

// --- 6. FILTER ENGINE ---
function applyFilters() {
  const minPrice = parseInt(minPriceInput.value) || 0;
  const maxPrice = parseInt(maxPriceInput.value) || 999999999;

  // Filter Data
  let filteredData = allProductsData.filter((product) => {
    const pCat = product.category;
    const pName = product.name.toLowerCase();
    const pPrice = parseInt(product.price);

    const isCatMatch = currentCategory === "all" || pCat === currentCategory;
    const isKeywordMatch = pName.includes(currentKeyword);
    const isPriceMatch = pPrice >= minPrice && pPrice <= maxPrice;

    return isCatMatch && isKeywordMatch && isPriceMatch;
  });

  // Hitung Pagination
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  // Validasi Halaman
  if (currentPage > totalPages) currentPage = 1;
  if (currentPage < 1) currentPage = 1;

  // Potong Data (Slice)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const itemsToShow = filteredData.slice(startIndex, endIndex);

  // Render ke HTML
  renderProducts(itemsToShow);
  renderPagination(totalPages);

  // Pesan Kosong
  if (totalItems === 0) {
    if (productContainer)
      productContainer.innerHTML = `<div class="col-12 text-center mt-5"><h4>Produk tidak ditemukan</h4></div>`;
  }
}

// --- 7. RENDER PRODUK (KARTU) ---
// --- 7. RENDER PRODUK (KARTU) ---
function renderProducts(products) {
  if (!productContainer) return;
  productContainer.innerHTML = products
    .map(
      (product) => `
    <div class="col-lg-6 product-item">
      <div class="product-box">
        <div class="product-thumb">
          ${
            product.badge
              ? `<span class="product-label">${product.badge}</span>`
              : ""
          }
          
          <a href="product-details.html?id=${product.id}">
             <img src="${product.image}" alt="${
        product.name
      }" class="main-img" loading="lazy">
          </a>

          <div class="product-overlay">
            <div class="product-quick-actions">
              <button type="button" class="quick-action-btn"><i class="bi bi-heart"></i></button>
              <button type="button" class="quick-action-btn"><i class="bi bi-arrow-repeat"></i></button>
              <button type="button" class="quick-action-btn"><i class="bi bi-eye"></i></button>
            </div>
            <div class="add-to-cart-container">
              <button type="button" class="add-to-cart-btn">Add to Cart</button>
            </div>
          </div>
        </div>
        <div class="product-content">
          <div class="product-details">
            
            <h3 class="product-title">
                <a href="product-details.html?id=${product.id}">${
        product.name
      }</a>
            </h3>
            
            <div class="product-price">
              <span>${formatRupiah(product.price)}</span>
            </div>
          </div>
          <div class="product-rating-container">
            <div class="rating-stars">
              ${generateStars(product.rating)}
            </div>
            <span class="rating-number">${product.rating}</span>
          </div>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function generateStars(rating) {
  let starsHtml = "";
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) starsHtml += '<i class="bi bi-star-fill"></i>';
    else if (i === Math.ceil(rating) && !Number.isInteger(rating))
      starsHtml += '<i class="bi bi-star-half"></i>';
    else starsHtml += '<i class="bi bi-star"></i>';
  }
  return starsHtml;
}

// --- 8. RENDER PAGINATION (SESUAI TEMPLATE) ---
// --- 8. RENDER PAGINATION (DIPERPENDEK DENGAN '...') ---
function renderPagination(totalPages) {
  if (!paginationContainer) return;

  let html = "";

  // --- TOMBOL PREVIOUS ---
  // Kita kembalikan struktur HTML lengkapnya (Icon + Teks)
  const prevDisabled = currentPage === 1 ? "disabled" : "";
  const prevOnClick = currentPage === 1 ? "return false;" : `changePage(${currentPage - 1}); return false;`;
  
  html += `
      <li>
        <a href="#" class="${prevDisabled}" aria-label="Previous page" onclick="${prevOnClick}">
          <i class="bi bi-arrow-left"></i>
          <span class="d-none d-sm-inline">Previous</span>
        </a>
      </li>`;

  // --- ANGKA HALAMAN (SMART LOGIC) ---
  let range = [];
  let delta = 1; // Jarak angka di kiri/kanan halaman aktif

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
      range.push(i);
    }
  }

  let l;
  for (let i of range) {
    if (l) {
      if (i - l === 2) {
        let missingPage = l + 1;
        html += `<li><a href="#" onclick="changePage(${missingPage}); return false;">${missingPage}</a></li>`;
      } else if (i - l !== 1) {
        // Bagian titik-titik
        html += `<li class="disabled"><a href="#" style="pointer-events: none;">...</a></li>`;
      }
    }
    
    if (i === currentPage) {
      html += `<li><a href="#" class="active" onclick="return false;">${i}</a></li>`;
    } else {
      html += `<li><a href="#" onclick="changePage(${i}); return false;">${i}</a></li>`;
    }
    l = i;
  }

  // --- TOMBOL NEXT ---
  const nextDisabled = (currentPage === totalPages || totalPages === 0) ? "disabled" : "";
  const nextOnClick = (currentPage === totalPages || totalPages === 0) ? "return false;" : `changePage(${currentPage + 1}); return false;`;

  html += `
      <li>
        <a href="#" class="${nextDisabled}" aria-label="Next page" onclick="${nextOnClick}">
          <span class="d-none d-sm-inline">Next</span>
          <i class="bi bi-arrow-right"></i>
        </a>
      </li>`;

  paginationContainer.innerHTML = html;
}

// Fungsi Pindah Halaman
window.changePage = function (page) {
  if (page < 1) return;
  currentPage = page;
  applyFilters();
  // Scroll ke atas agar user tahu halaman berubah
  document
    .getElementById("category-header")
    .scrollIntoView({ behavior: "smooth" });
};

// --- 9. FUNGSI INTERAKSI (KLIK SIDEBAR & SEARCH) ---

function filterByCategory(categoryName) {
  currentCategory = categoryName;
  currentKeyword = "";
  if (productSearchInput) productSearchInput.value = "";
  currentPage = 1; // Reset ke halaman 1

  document.querySelectorAll(".category-link").forEach((link) => {
    link.style.fontWeight = "normal";
    link.style.color = "";
  });
  applyFilters();
}

function filterBySearch(keyword) {
  currentKeyword = keyword.toLowerCase();
  if (productSearchInput) productSearchInput.value = keyword;
  currentCategory = "all";
  currentPage = 1; // Reset ke halaman 1
  applyFilters();
}

// Listener Search Bar Realtime
if (productSearchInput) {
  productSearchInput.addEventListener("input", (e) => {
    currentKeyword = e.target.value.toLowerCase();
    currentCategory = "all";
    currentPage = 1;
    applyFilters();
  });
}

// --- 10. INTERAKSI TOMBOL CARD ---
document.addEventListener("click", function (e) {
  // Jika tombol Add to Cart diklik
  if (e.target.classList.contains("add-to-cart-btn")) {
    const productCard = e.target.closest(".product-item");
    // Ambil Link dari judul produk karena di sana ada ID-nya
    const productLink = productCard
      .querySelector(".product-title a")
      .getAttribute("href");

    // Redirect ke halaman detail (bukan langsung checkout)
    window.location.href = productLink;
  }
});

// --- 11. INISIALISASI ---
function checkUrlParams() {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const keywordFromUrl = urlParams.get("keyword");
  if (keywordFromUrl) {
    if (productSearchInput) productSearchInput.value = keywordFromUrl;
    currentKeyword = keywordFromUrl.toLowerCase();
    currentCategory = "all";
  }
  applyFilters();
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  if (rangeMin) updateProgressBar();
});
// End of filter.js
