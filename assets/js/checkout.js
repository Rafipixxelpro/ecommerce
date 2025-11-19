/**
 * checkout.js
 * Fitur: Baca LocalStorage, Update Total Harga, UI Payment Method, Kirim ke WhatsApp
 */

document.addEventListener("DOMContentLoaded", function () {
  // --- 1. Helper Format Rupiah ---
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(number);
  };

  // --- 2. Logika Load Harga dari LocalStorage ---
  const savedProduct = localStorage.getItem("checkoutProduct");
  const priceLabel = document.getElementById("wa-total-price");
  let finalPrice = 0;
  let productData = {};

  if (savedProduct) {
    productData = JSON.parse(savedProduct);
    finalPrice = parseInt(productData.price);

    // Update Label Harga di Tombol WA
    if (priceLabel) {
      priceLabel.innerText = formatRupiah(finalPrice);
    }
  } else {
    // Jika user masuk checkout tanpa memilih produk, set 0 atau redirect
    if (priceLabel) priceLabel.innerText = "Rp 0";
  }

  // --- 3. Logika UI Payment Method (Radio Button) ---
  // Inisialisasi Bootstrap Tooltips
  var tooltipTriggerList = [].slice.call(
    document.querySelectorAll('[data-bs-toggle="tooltip"]')
  );
  var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
    return new bootstrap.Tooltip(tooltipTriggerEl);
  });

  const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
  const creditCardDetails = document.getElementById("credit-card-details");
  const paypalDetails = document.getElementById("paypal-details");
  const applePayDetails = document.getElementById("apple-pay-details");

  if (paymentRadios.length > 0) {
    paymentRadios.forEach((radio) => {
      radio.addEventListener("change", function () {
        // Sembunyikan semua detail
        if (creditCardDetails) creditCardDetails.classList.add("d-none");
        if (paypalDetails) paypalDetails.classList.add("d-none");
        if (applePayDetails) applePayDetails.classList.add("d-none");

        // Tampilkan sesuai ID yang dipilih
        if (document.getElementById("credit-card").checked) {
          if (creditCardDetails) creditCardDetails.classList.remove("d-none");
        } else if (document.getElementById("paypal").checked) {
          if (paypalDetails) paypalDetails.classList.remove("d-none");
        } else if (document.getElementById("apple-pay").checked) {
          if (applePayDetails) applePayDetails.classList.remove("d-none");
        }

        // Update styling kelas 'active' pada parent div
        document.querySelectorAll(".payment-option").forEach((opt) => opt.classList.remove("active"));
        this.closest(".payment-option").classList.add("active");
      });
    });
  }

  // --- 4. Logika Kirim Pesanan via WhatsApp ---
  const waOrderBtn = document.getElementById("whatsapp-order-btn");
  if (waOrderBtn) {
    waOrderBtn.addEventListener("click", function () {
      // Ambil Data Form
      const firstName = document.getElementById("first-name")?.value.trim();
      const lastName = document.getElementById("last-name")?.value.trim();
      const address = document.getElementById("address")?.value.trim();
      const city = document.getElementById("city")?.value.trim();
      const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.id || "Tidak dipilih";

      // Validasi Sederhana
      if (!firstName || !address) {
        alert("Mohon lengkapi Nama Depan dan Alamat pengiriman.");
        return;
      }

      // Data Produk
      const productName = productData.name || "Produk Tidak Dikenal";

      // Konfigurasi Nomor WA Admin (Ganti dengan nomor Anda, format 628...)
      const adminPhoneNumber = "6281234567890"; 

      // Buat Pesan
      const message = 
        `Halo Admin, saya ingin memesan produk ini:\n\n` +
        `*Detail Produk:*\n` +
        `🛍️ Nama: ${productName}\n` +
        `💰 Harga: ${formatRupiah(finalPrice)}\n\n` +
        `*Data Pemesan:*\n` +
        `👤 Nama: ${firstName} ${lastName}\n` +
        `📍 Alamat: ${address}, ${city}\n` +
        `💳 Pembayaran via: ${paymentMethod}\n\n` +
        `Mohon diproses. Terima kasih!`;

      // Redirect ke WhatsApp Web/App
      const url = `https://wa.me/${adminPhoneNumber}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank");
    });
  }
});