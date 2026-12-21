export const APP_CONFIG = {
  brandName: "Crunchova Snack",
  businessType: "UMKM Camilan Artisan & Snack Kemasan",
  tagline: "Renyah Berkelas di Setiap Gigitan",
  description: "Menyajikan camilan lokal pilihan dengan standar higienis, katalog terstruktur, pemesanan custom, bukti pembayaran, alur admin, dan konsultasi rasa berbasis AI.",
  themeColor: {
    primary: "#1A1615",  // Dark Executive Accent
    accent: "#D4AF37",   // Gold Luxury Accent
    bgLight: "#FAF8F5"   // Warm Neutral Ivory
  },
  contact: {
    whatsapp: "6281234567890",
    email: "halo@crunchovasnack.id",
    address: "Jl. Utama Bisnis No. 1, Bandar Lampung, Indonesia",
    instagram: "@crunchovasnack.id",
    tiktok: "@crunchovasnack"
  },
  heroImage: "https://images.unsplash.com/photo-1607305387299-a3d9611cd469?q=80&w=1600&auto=format&fit=crop",
  products: [
    {
      id: "prod-1",
      name: "Keripik Singkong Balado Mandailing",
      category: "Keripik Tradisional",
      price: 25000,
      weight: "150g",
      stock: 45,
      rating: 4.8,
      reviewsCount: 128,
      description: "Keripik singkong pilihan diiris tipis renyah dengan balutan bumbu balado basah cabai merah segar dan rempah rahasia Mandailing.",
      image: "/images/regenerated_image_1797748854320.jpg",
      badge: "Best Seller"
    },
    {
      id: "prod-2",
      name: "Makaroni Keju Pedas Daun Jeruk",
      category: "Makaroni & Pasta",
      price: 22000,
      weight: "120g",
      stock: 60,
      rating: 4.9,
      reviewsCount: 245,
      description: "Makaroni goreng mekar berbalut bubuk keju premium gurih dipadu serbuk daun jeruk purut segar yang aromatik.",
      image: "/images/regenerated_image_1797748861942.png",
      badge: "Favorit"
    },
    {
      id: "prod-3",
      name: "Kacang Garing Thailand Daun Jeruk",
      category: "Kacang & Biji-bijian",
      price: 28000,
      weight: "200g",
      stock: 30,
      rating: 4.7,
      reviewsCount: 94,
      description: "Kacang tanah pilihan berkulit ari renyah dibalut rempah gurih khas Thailand dengan aroma daun jeruk dan bawang putih.",
      image: "/images/regenerated_image_1797748867170.jpg",
      badge: "Baru"
    },
    {
      id: "prod-4",
      name: "Basreng Kering Super Pedas Daun Jeruk",
      category: "Basreng & Olahan",
      price: 24000,
      weight: "130g",
      stock: 50,
      rating: 4.9,
      reviewsCount: 310,
      description: "Baso ikan pilihan diiris tipis digoreng garing renyah dengan taburan cabai rawit merah bubuk murni dan daun jeruk.",
      image: "/images/regenerated_image_1797749435305.jpg",
      badge: "Terlaris"
    },
    {
      id: "prod-5",
      name: "Stick Kentang Keju Cheddar",
      category: "Stick & Pastry",
      price: 26000,
      weight: "150g",
      stock: 40,
      rating: 4.6,
      reviewsCount: 78,
      description: "Stick renyah berbahan adonan kentang asli dengan taburan keju cheddar leleh gurih dan taburan peterseli.",
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=800&auto=format&fit=crop",
      badge: "Limited"
    },
    {
      id: "prod-6",
      name: "Emping Melinjo Manis Pedas",
      category: "Emping & Kerupuk",
      price: 32000,
      weight: "150g",
      stock: 25,
      rating: 4.8,
      reviewsCount: 112,
      description: "Emping melinjo asli berkualitas tinggi dilapisi karamel gula aren organik dan sentuhan cabai merah.",
      image: "/images/regenerated_image_1797749442152.png",
      badge: "Artisan"
    }
  ],
  gallery: [
    {
      id: "gal-1",
      title: "Proses Pengemasan Jar Higienis",
      category: "Produksi",
      image: "/images/regenerated_image_1797750015203.jpg"
    },
    {
      id: "gal-2",
      title: "Pilih Rasa Sesuai Selera Anda",
      category: "Varian",
      image: "/images/regenerated_image_1797750019148.jpg"
    },
    {
      id: "gal-3",
      title: "Standar Kualitas Ekspor UMKM",
      category: "Kualitas",
      image: "/images/regenerated_image_1797750024057.jpg"
    },
    {
      id: "gal-4",
      title: "Gift Box Special Hari Raya",
      category: "Hampers",
      image: "/images/regenerated_image_1797750027662.jpg"
    }
  ],
  faq: [
    {
      question: "Bagaimana cara kerja Pemesanan Custom di Crunchova Snack?",
      answer: "Anda dapat memilih jenis camilan dasar, tingkat kepedasan (Level 1-5), tambahan bumbu (keju, balado, rumput laut, jagung bakar), ukuran kemasan (Pouch 100g, Jar 250ml, atau Box Hampers), serta mengunggah referensi gambar atau catatan khusus untuk pesanan Anda."
    },
    {
      question: "Bagaimana sistem pembayaran dan konfirmasi pesanan?",
      answer: "Kami menerima pembayaran via Transfer Bank (BCA, Mandiri, BRI) dan E-Wallet (QRIS, Dana, GoPay). Setelah transfer, Anda dapat mengunggah bukti pembayaran di halaman riwayat transaksi, dan sistem akan mengaktifkan tombol konfirmasi WhatsApp otomatis ke admin."
    },
    {
      question: "Berapa lama estimasi pengiriman pesanan?",
      answer: "For produk ready stock, pengiriman dilakukan H+1 setelah konfirmasi pembayaran. Untuk pesanan custom (acara khusus/hampers), proses pembuatan memakan waktu 2-3 hari kerja untuk menjamin kesegaran produk."
    }
  ]
};
