/**
 * product-details.js
 * Fitur: Load detail produk by ID, Update UI (Info, Tab, & Galeri), Simpan data ke LocalStorage
 */

// Global variable untuk menyimpan instance Swiper
let productThumbnailSwiper = null;

document.addEventListener("DOMContentLoaded", () => {
  // --- 1. HELPER FUNCTIONS ---
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  const generateStars = (rating) => {
    let starsHtml = "";
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) starsHtml += '<i class="bi bi-star-fill"></i>';
      else if (i === Math.ceil(rating) && !Number.isInteger(rating))
        starsHtml += '<i class="bi bi-star-half"></i>';
      else starsHtml += '<i class="bi bi-star"></i>';
    }
    return starsHtml;
  };

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");
  let currentProductData = null;

  // --- FUNGSI UTAMA: LOAD DATA ---
  async function loadProductDetails() {
    if (!productId) return;

    try {
      const response = await fetch("assets/js/products.json");
      const products = await response.json();
      currentProductData = products.find((p) => p.id == productId);

      if (currentProductData) {
        renderProductUI(currentProductData);
      } else {
        document.querySelector(".product-details .container").innerHTML =
          '<h3 class="text-center my-5">Produk tidak ditemukan.</h3>';
        console.error("Produk tidak ditemukan");
      }
    } catch (error) {
      console.error("Error loading JSON:", error);
    }
  }

  // --- FUNGSI THUMBNAIL CLICK HANDLER ---
  function setupThumbnailClickHandlers(mainImg, gallery) {
    document.querySelectorAll(".thumbnail-item").forEach((thumbnail, index) => {
      thumbnail.addEventListener("click", function (e) {
        e.preventDefault();
        const newImageSrc = this.getAttribute("data-image");

        // 1. Update gambar utama (untuk tampilan dan zoom)
        mainImg.src = newImageSrc;
        mainImg.setAttribute("data-zoom", newImageSrc);

        // 2. Update kelas aktif pada thumbnail
        document
          .querySelectorAll(".thumbnail-item")
          .forEach((item) => item.classList.remove("active"));
        this.classList.add("active");

        // 3. Pindahkan slider (sinkronisasi)
        if (productThumbnailSwiper) {
          productThumbnailSwiper.slideTo(index);
        }
      });
    });
  }

  // --- 5. FUNGSI UTAMA: UPDATE TAMPILAN HTML ---
  function renderProductUI(product) {
    // --- Bagian A: Info Utama (Judul, Harga, Kategori, Rating) ---
    const titleEl = document.querySelector(".product-title");
    if (titleEl) titleEl.innerText = product.name;

    const priceEl = document.querySelector(".current-price");
    if (priceEl) priceEl.innerText = formatRupiah(product.price);

    const catEl = document.querySelector(".product-category");
    if (catEl) catEl.innerText = product.category;

    const ratingContainer = document.querySelector(".product-rating");
    if (ratingContainer) {
      ratingContainer.innerHTML = `
                ${generateStars(product.rating)}
                <span class="rating-count">(${
                  Math.floor(Math.random() * 50) + 10
                } reviews)</span>
            `;
    }

    // Deskripsi Singkat (di bawah harga)
    const shortDescEl = document.querySelector(".product-short-description p");
    if (shortDescEl && product.shortDescription) {
      shortDescEl.innerText = product.shortDescription;
    } else if (shortDescEl) {
      shortDescEl.innerText = "Deskripsi singkat tidak tersedia.";
    }

    // --- Bagian B: Galeri Gambar (Thumbnail dan Zoom) ---
    const mainImg = document.getElementById("main-product-image");
    const swiperContainer = document.querySelector(
      ".product-thumbnails-slider"
    );
    const swiperWrapper = document.querySelector(
      ".product-thumbnails .swiper-wrapper"
    );

    const gallery =
      product.galleryImages && product.galleryImages.length > 0
        ? product.galleryImages
        : [product.image];

    const mainImageSrc = gallery[0];

    // 1. Set Gambar Utama (Main Image & Zoom)
    if (mainImg) {
      mainImg.src = mainImageSrc;
      mainImg.setAttribute("data-zoom", mainImageSrc);
      mainImg.alt = product.name;
    }

    // 2. Buat Thumbnail Swiper
    if (swiperWrapper && swiperContainer) {
      let galleryHtml = gallery
        .map((imgSrc, index) => {
          const activeClass = index === 0 ? "active" : "";
          return `
                    <div class="swiper-slide thumbnail-item ${activeClass}" data-image="${imgSrc}">
                        <img src="${imgSrc}" alt="Thumbnail ${
            index + 1
          }" class="img-fluid">
                    </div>
                `;
        })
        .join("");

      swiperWrapper.innerHTML = galleryHtml;

      // 3. INISIALISASI SWIPER SECARA MANUAL
      const configScript = swiperContainer.querySelector(".swiper-config");
      if (configScript) {
        const config = JSON.parse(configScript.innerHTML);

        if (productThumbnailSwiper) {
          productThumbnailSwiper.destroy(true, true);
          productThumbnailSwiper = null;
        }
        productThumbnailSwiper = new Swiper(swiperContainer, config);
      }
    }

    // 4. Atur Event Handler Thumbnail dan Zoom Drift
    if (mainImg && swiperContainer && typeof Drift !== "undefined") {
      if (mainImg.drift) {
        mainImg.drift.destroy();
      }
      new Drift(mainImg, {
        paneContainer:
          document.querySelector(".main-image-container") || document.body,
        sourceAttribute: "data-zoom",
      });

      setupThumbnailClickHandlers(mainImg, swiperContainer, gallery);
    }

    // --- Bagian C: Update Tab Deskripsi dan Spesifikasi ---

    // Tab Deskripsi
    const descContainer = document.getElementById("description");
    if (descContainer) {
      // Ikhtisar Produk (Paragraf)
      const longDescEl = descContainer.querySelector(".product-description p");
      if (longDescEl && product.longDescription) {
        longDescEl.innerText = product.longDescription;
      } else if (longDescEl) {
        longDescEl.innerText = "Deskripsi lengkap tidak tersedia.";
      }

      // Fitur Unggulan (List)
      const featuresListEl = descContainer.querySelectorAll(
        ".product-description ul"
      )[0];
      if (featuresListEl && product.features && product.features.length > 0) {
        featuresListEl.innerHTML = product.features
          .map((item) => `<li>${item}</li>`)
          .join("");
      } else if (featuresListEl) {
        featuresListEl.innerHTML = "<li>Fitur tidak tersedia.</li>";
      }

      // Apa yang Ada di Dalam Kotak (List)
      const inTheBoxListEl = descContainer.querySelectorAll(
        ".product-description ul"
      )[1];
      if (inTheBoxListEl && product.inTheBox && product.inTheBox.length > 0) {
        inTheBoxListEl.innerHTML = product.inTheBox
          .map((item) => `<li>${item}</li>`)
          .join("");
      } else if (inTheBoxListEl) {
        inTheBoxListEl.innerHTML = "<li>Info tidak tersedia.</li>";
      }
    }

    // Tab Spesifikasi
    const specsContainer = document.getElementById("specifications");
    if (specsContainer) {
      const specsTableEl = specsContainer.querySelector(".specs-table");

      // Sembunyikan grup statis 'Fitur Lain' dari template
      const otherSpecsGroup =
        specsContainer.querySelectorAll(".specs-group")[1];
      if (otherSpecsGroup) otherSpecsGroup.style.display = "none";

      if (
        specsTableEl &&
        product.specifications &&
        product.specifications.length > 0
      ) {
        specsTableEl.innerHTML = product.specifications
          .map(
            (spec) => `
                    <div class="specs-row">
                        <div class="specs-label">${spec.label}</div>
                        <div class="specs-value">${spec.value}</div>
                    </div>
                `
          )
          .join("");
      } else if (specsTableEl) {
        specsTableEl.innerHTML =
          '<div class="specs-row"><div class="specs-value">Spesifikasi tidak tersedia.</div></div>';
      }
    }
  }

  // --- 6. Event Listener Tombol "Beli Sekarang" ---
  const buyBtn = document.querySelector(".buy-now-btn");
  if (buyBtn) {
    buyBtn.addEventListener("click", function (e) {
      e.preventDefault();

      if (currentProductData) {
        localStorage.setItem(
          "checkoutProduct",
          JSON.stringify(currentProductData)
        );
        window.location.href = "checkout.html";
      } else {
        alert("Data produk belum dimuat, silakan tunggu sebentar.");
      }
    });
  }

  // --- INISIALISASI ---
  loadProductDetails();
});
