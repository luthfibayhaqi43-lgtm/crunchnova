/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Sparkles, Phone, MessageSquare, Menu, X, Star, 
  ShieldCheck, Truck, RefreshCw, CheckCircle2, ChevronRight, Filter, 
  Plus, Trash2, Edit3, User, Lock, ExternalLink, ArrowRight, Package,
  Layers, Settings, BarChart3, HelpCircle, Image as ImageIcon, Send
} from 'lucide-react';
import { APP_CONFIG } from '../appConfig';

// Category-specific fallback images mapping (Rule 2)
const FALLBACK_IMAGES: Record<string, string> = {
  "Keripik Tradisional": "https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=800&auto=format&fit=crop",
  "Makaroni & Pasta": "https://images.unsplash.com/photo-1621996346565-e3d5d6281298?q=80&w=800&auto=format&fit=crop",
  "Kacang & Biji-bijian": "https://images.unsplash.com/photo-1526318962604-edd6fa0f5b57?q=80&w=800&auto=format&fit=crop",
  "Basreng & Olahan": "https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=800&auto=format&fit=crop",
  "Stick & Pastry": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=800&auto=format&fit=crop",
  "Emping & Kerupuk": "https://images.unsplash.com/photo-1606755962773-d324e0a13086?q=80&w=800&auto=format&fit=crop",
  "Produksi": "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop",
  "Varian": "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800&auto=format&fit=crop",
  "Kualitas": "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800&auto=format&fit=crop",
  "Hampers": "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=800&auto=format&fit=crop",
  "default": "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=800&auto=format&fit=crop"
};

const getFriendlyReason = (reason: string) => {
  const r = (reason || "").toLowerCase();
  if (r.includes("401") || r.includes("unauthenticated") || r.includes("key") || r.includes("api_key")) {
    return "Kunci API Gemini belum valid / belum dikonfigurasi — menampilkan katalog lokal";
  }
  if (r.includes("429") || r.includes("quota") || r.includes("rate")) {
    return "Batas kuota Gemini terlampaui — menampilkan katalog lokal";
  }
  if (r.includes("network") || r.includes("fetch") || r.includes("failed")) {
    return "Koneksi internet sedang offline — menampilkan katalog lokal";
  }
  return "Kunci API Gemini belum valid / sedang offline — menampilkan katalog lokal";
};

export default function App() {
  // Application State
  const [activeTab, setActiveTab] = useState<'home' | 'catalog' | 'custom' | 'gallery' | 'faq' | 'admin' | 'history'>('home');
  const [products, setProducts] = useState(APP_CONFIG.products);
  const [orders, setOrders] = useState<any[]>([]);
  const [customOrders, setCustomOrders] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [cart, setCart] = useState<{ product: any; quantity: number }[]>([]);
  
  // UI States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [aiHistory, setAiHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [aiSource, setAiSource] = useState<string>('');
  const [aiReason, setAiReason] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [authRole, setAuthRole] = useState<'customer' | 'admin'>('customer');
  const [authToken, setAuthToken] = useState<string>(() => localStorage.getItem('crunchova_token') || '');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
const [authName, setAuthName] = useState('');
const [authEmail, setAuthEmail] = useState('');
const [authPassword, setAuthPassword] = useState('');
const [authError, setAuthError] = useState('');
const [currentUser, setCurrentUser] = useState<{
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
} | null>(null);
useEffect(() => {
  if (!authToken) {
    setCurrentUser(null);
    return;
  }
  fetch('/api/auth/me', {
    headers: { Authorization: `Bearer ${authToken}` },
  })
    .then(async (res) => {
      if (!res.ok) throw new Error('unauthorized');
      return res.json();
    })
    .then((data) => {
      if (data?.user) {
        setCurrentUser(data.user);
        setAuthRole(data.user.role === 'admin' ? 'admin' : 'customer');
      }
    })
    .catch(() => {
      localStorage.removeItem('crunchova_token');
      setAuthToken('');
      setCurrentUser(null);
    });
}, [authToken]);
const handleLogin = async (email: string, password: string) => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Gagal login');
  localStorage.setItem('crunchova_token', data.token);
  setAuthToken(data.token);
  setCurrentUser(data.user);
  setAuthRole(data.user.role === 'admin' ? 'admin' : 'customer');
};
const handleRegister = async (name: string, email: string, password: string) => {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || 'Gagal daftar');
  localStorage.setItem('crunchova_token', data.token);
  setAuthToken(data.token);
  setCurrentUser(data.user);
  setAuthRole('customer');
};
const handleLogout = async () => {
  if (authToken) {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    }).catch(() => {});
  }
  localStorage.removeItem('crunchova_token');
  setAuthToken('');
  setCurrentUser(null);
  setAuthRole('customer');
};
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Checkout & Custom Order State
  const [checkoutData, setCheckoutData] = useState({
    name: 'Budi Santoso',
    whatsapp: '081234567891',
    address: 'Jl. Sudirman No. 45, Bandar Lampung',
    paymentMethod: 'BCA Transfer (123-456-7890 a.n Crunchova Snack)',
    paymentProof: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=600&auto=format&fit=crop'
  });

  const [customForm, setCustomForm] = useState({
    customerName: 'Siti Rahma',
    whatsapp: '085678901234',
    baseSnack: 'Keripik Singkong',
    flavorLevel: 'Level 3 (Sedang)',
    toppings: ['Daun Jeruk'],
    jarSize: 'Jar 250ml (180g)',
    notes: 'Tolong buatkan sedikit lebih renyah.',
    referenceImage: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?q=80&w=600&auto=format&fit=crop'
  });

  // Admin Product Form State
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    category: 'Keripik Tradisional',
    price: 25000,
    weight: '150g',
    stock: 50,
    description: '',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=800&auto=format&fit=crop',
    badge: 'Baru'
  });

  // Fetch initial data from backend API
  useEffect(() => {
    fetch('/api/state')
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (data.products) setProducts(data.products);
          if (data.orders) setOrders(data.orders);
          if (data.customOrders) setCustomOrders(data.customOrders);
          if (data.reviews) setReviews(data.reviews);
        }
      })
      .catch(err => console.error("Failed to load backend state:", err));
  }, []);

  // Show Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Cart Handlers
  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Berhasil menambahkan ${product.name} ke keranjang!`);
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean) as any);
  };

  const cartTotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const shippingFee = cart.length > 0 ? 5000 : 0;
  const grandTotal = cartTotal + shippingFee;

  // Checkout Handler
  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showToast("Keranjang belanja masih kosong!");
      return;
    }

    const newOrder = {
      customerName: checkoutData.name,
      whatsapp: checkoutData.whatsapp,
      address: checkoutData.address,
      items: cart.map(c => ({ productId: c.product.id, name: c.product.name, price: c.product.price, quantity: c.quantity })),
      totalAmount: grandTotal,
      shippingCost: shippingFee,
      paymentMethod: checkoutData.paymentMethod,
      paymentProof: checkoutData.paymentProof
    };

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOrders(prev => [data.order, ...prev]);
          setCart([]);
          setIsCartOpen(false);
          setActiveTab('history');
          showToast("Pesanan berhasil dibuat! Silakan cek riwayat pesanan.");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Gagal melakukan checkout.");
      });
  };

  // Custom Order Handler
  const handleCustomOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/custom-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...customForm,
        estimatedPrice: 35000
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCustomOrders(prev => [data.customOrder, ...prev]);
          setActiveTab('history');
          showToast("Pesanan custom berhasil dikirim! Menunggu estimasi admin.");
        }
      })
      .catch(err => console.error(err));
  };

  // AI Recommendation Handler
  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    const queryText = aiPrompt.trim();
    if (!queryText) {
      showToast("Mohon ketik pertanyaan terlebih dahulu!");
      return;
    }

    const currentHistory = [...aiHistory];
    setAiLoading(true);
    setAiPrompt(''); // clear input

    try {
      const res = await fetch('/api/recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: queryText, history: currentHistory })
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      const reply = data.reply || data.recommendation || "Berikut informasi produk untuk Anda.";
      const source = data.source || "gemini";
      const reason = data.reason || "";

      setAiSource(source);
      setAiReason(reason);

      setAiHistory([
        ...currentHistory,
        { role: 'user', text: queryText },
        { role: 'assistant', text: reply }
      ]);
    } catch (err: any) {
      console.error("AI Error:", err);
      const errMessage = err?.message || String(err);
      
      const q = queryText.toLowerCase();
      let fallbackReply = "Halo! Berikut informasi produk Crunchova Snack:\n\n";
      let matched = [...products];

      if (q.includes("mahal") || q.includes("termahal") || q.includes("premium")) {
        matched.sort((a, b) => b.price - a.price);
        fallbackReply = "Berikut produk premium kami (harga tertinggi):\n";
      } else if (q.includes("murah") || q.includes("termurah") || q.includes("hemat")) {
        matched.sort((a, b) => a.price - b.price);
        fallbackReply = "Berikut daftar camilan hemat kami:\n";
      } else if (q.includes("kacang") || q.includes("biji")) {
        matched = products.filter(p => p.category.toLowerCase().includes("kacang") || p.name.toLowerCase().includes("kacang"));
        fallbackReply = "Pilihan produk kacang kami:\n";
      } else if (q.includes("pedas") || q.includes("balado") || q.includes("cabe")) {
        matched = products.filter(p => p.description.toLowerCase().includes("pedas") || p.name.toLowerCase().includes("pedas") || p.name.toLowerCase().includes("balado"));
        fallbackReply = "Pilihan camilan pedas favorit:\n";
      } else if (q.includes("keju") || q.includes("cheese")) {
        matched = products.filter(p => p.description.toLowerCase().includes("keju") || p.name.toLowerCase().includes("keju"));
        fallbackReply = "Pilihan camilan berbalut keju:\n";
      } else {
        fallbackReply = `Menanggapi "${queryText}", berikut katalog produk kami:\n`;
      }

      matched.forEach(p => {
        fallbackReply += `• **${p.name}** (${p.weight}) - Rp ${p.price.toLocaleString('id-ID')} (Stok: ${p.stock})\n  ${p.description}\n`;
      });

      setAiSource("fallback");
      setAiReason(errMessage);
      setAiHistory([
        ...currentHistory,
        { role: 'user', text: queryText },
        { role: 'assistant', text: fallbackReply }
      ]);
      showToast("Katalog lokal aktif.");
    } finally {
      setAiLoading(false);
    }
  };

  // WhatsApp Auto Confirmation Link Generator
  const generateWhatsAppUrl = (order: any, type: 'standard' | 'custom') => {
    const phone = APP_CONFIG.contact.whatsapp;
    let message = '';
    if (type === 'standard') {
      message = `Halo Admin Crunchova Snack, saya ingin mengonfirmasi pesanan *${order.id}* atas nama *${order.customerName}*. Total pembayaran Rp ${order.totalAmount.toLocaleString('id-ID')}. Bukti transfer sudah diunggah. Mohon segera diproses. Terima kasih!`;
    } else {
      message = `Halo Admin Crunchova Snack, saya ingin mengonfirmasi Custom Order *${order.id}* atas nama *${order.customerName}* (${order.baseSnack} - ${order.flavorLevel}). Mohon konfirmasi harga dan ketersediaan. Terima kasih!`;
    }
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  // Filter products
  const categories = ['Semua', 'Keripik Tradisional', 'Makaroni & Pasta', 'Kacang & Biji-bijian', 'Basreng & Olahan', 'Stick & Pastry'];
  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'Semua' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-[#FAF8F5] text-[#1A1615] selection:bg-[#D4AF37] selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1615] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center space-x-3 border border-[#D4AF37]/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

    {/* Top Utility Bar */}
      <div className="bg-[#1A1615] w-full text-[#FAF8F5] text-xs py-2 px-4 md:px-12 flex justify-between items-center border-b border-[#D4AF37]/20">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-1.5">
            <Phone className="w-3.5 h-3.5 text-[#D4AF37]"/>
            <span>+{APP_CONFIG.contact.whatsapp}</span>
          </span>
          <span className="hidden md:inline-flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]"/>
            <span>{APP_CONFIG.tagline}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-stone-800 px-3 py-1 text-xs font-medium text-amber-300">
                {currentUser.name} ({currentUser.role.toUpperCase()})
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#1A1615] px-2.5 py-0.5 text-[11px] font-medium text-[#D4AF37]">
                <span className="text-stone-400">Role:</span>
                <span>{currentUser.role.toUpperCase()}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-stone-500 px-3 py-1 text-xs font-semibold text-white hover:bg-stone-800"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthModalOpen(true);
                }}
                className="px-2.5 py-1 text-xs rounded-lg bg-[#D4AF37] text-[#1A1615] font-semibold"
              >
                Login / Daftar
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#1A1615] px-2.5 py-0.5 text-[11px] font-medium text-[#D4AF37]">
                <span className="text-stone-400">Role:</span>
                <span>Guest</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Navbar */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#1A1615]/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('home')}
            className="cursor-pointer flex items-center space-x-3 group"
          >
            <div className="w-11 h-11 rounded-xl bg-[#1A1615] flex items-center justify-center text-[#D4AF37] shadow-lg group-hover:scale-105 transition">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#1A1615] flex items-center space-x-1.5">
                <span>Crunchova</span>
                <span className="text-[#D4AF37]">Snack</span>
              </h1>
              <p className="text-[10px] tracking-widest uppercase text-stone-500 font-semibold">Artisan & Jar 250ml</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-8 font-medium text-sm">
            <button 
              onClick={() => setActiveTab('home')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'home' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              Beranda
            </button>
            <button 
              onClick={() => setActiveTab('catalog')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'catalog' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              Katalog Produk
            </button>
            <button 
              onClick={() => setActiveTab('custom')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'custom' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              Pesan Custom
            </button>
            <button 
              onClick={() => setActiveTab('gallery')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'gallery' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              Galeri
            </button>
            <button 
              onClick={() => setActiveTab('faq')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'faq' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              FAQ
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`transition hover:text-[#D4AF37] ${activeTab === 'history' ? 'text-[#D4AF37] font-bold border-b-2 border-[#D4AF37] pb-1' : 'text-stone-700'}`}
            >
              Riwayat Pesanan ({orders.length + customOrders.length})
            </button>
            {authRole === 'admin' && (
              <button 
                onClick={() => setActiveTab('admin')}
                className={`transition px-3 py-1.5 rounded-lg bg-[#1A1615] text-[#D4AF37] font-bold hover:bg-stone-800 flex items-center space-x-1.5`}
              >
                <Settings className="w-4 h-4" />
                <span>Panel Admin</span>
              </button>
            )}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsAiModalOpen(true)}
              className="bg-gradient-to-r from-amber-600 to-[#D4AF37] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md hover:opacity-95 transition flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 animate-spin" />
              <span className="hidden sm:inline">Konsultan AI Rasa</span>
            </button>

            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-stone-200/70 hover:bg-stone-300 transition text-[#1A1615]"
              title="Keranjang Belanja"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#D4AF37] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {cart.reduce((a, c) => a + c.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Router */}
      <main className="flex-grow">
        
        {/* ================= HOME VIEW ================= */}
        {activeTab === 'home' && (
          <div>
            {/* Hero Section */}
            <section className="relative bg-[#1A1615] w-full min-h-[420px] text-white py-20 lg:py-28 overflow-hidden">
              <div className="absolute inset-0 opacity-30 mix-blend-overlay">
                <img 
                  src={APP_CONFIG.heroImage} 
                  alt="Crunchova Snack Hero" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGES.default;
                  }}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-[#1A1615] via-[#1A1615]/80 to-transparent"></div>
              
              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="inline-flex items-center space-x-2 bg-[#D4AF37]/25 text-[#D4AF37] px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 border border-[#D4AF37]/40">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Artisan Snack Premium UMKM</span>
                  </div>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
                    Renyah Berkelas di Setiap <span className="text-[#D4AF37]">Gigitan</span>.
                  </h1>
                  <p className="text-stone-300 text-lg mb-8 max-w-xl leading-relaxed">
                    {APP_CONFIG.description}
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      onClick={() => setActiveTab('catalog')}
                      className="bg-[#D4AF37] text-[#1A1615] hover:bg-amber-400 font-bold px-8 py-3.5 rounded-xl shadow-lg transition flex items-center space-x-2 text-base"
                    >
                      <span>Jelajahi Katalog</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setActiveTab('custom')}
                      className="bg-stone-800 text-white hover:bg-stone-700 border border-stone-600 font-semibold px-8 py-3.5 rounded-xl transition flex items-center space-x-2 text-base"
                    >
                      <span>Buat Pesanan Custom</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-stone-800">
                    <div>
                      <h4 className="text-2xl font-bold text-[#D4AF37]">100%</h4>
                      <p className="text-xs text-stone-400 mt-1">Bahan Baku Pilihan</p>
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-[#D4AF37]">250ml</h4>
                      <p className="text-xs text-stone-400 mt-1">Kemasan Jar Higienis</p>
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-[#D4AF37]">4.9★</h4>
                      <p className="text-xs text-stone-400 mt-1">Rating Pelanggan</p>
                    </div>
                  </div>
                </div>

                <div className="relative flex justify-center">
                  <div className="w-full max-w-md bg-stone-900/80 p-6 rounded-3xl border border-[#D4AF37]/30 shadow-2xl backdrop-blur-md">
                    <div className="relative rounded-2xl overflow-hidden mb-4 aspect-4/3 shadow-inner">
                      <img 
                        src="/images/regenerated_image_1797746575049.jpg" 
                        alt="Featured Snack"
                        className="w-full h-full object-cover transform hover:scale-105 transition duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGES[products[0]?.category] || FALLBACK_IMAGES.default;
                        }}
                      />
                      <span className="absolute top-3 left-3 bg-[#D4AF37] text-[#1A1615] text-xs font-bold px-3 py-1 rounded-lg">
                        Best Seller #1
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white">{products[0]?.name}</h3>
                    <p className="text-stone-400 text-sm mt-1 mb-4">{products[0]?.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xl font-extrabold text-[#D4AF37]">Rp {products[0]?.price.toLocaleString('id-ID')} <span className="text-xs font-normal text-stone-400">/ 150g</span></span>
                      <button 
                        onClick={() => addToCart(products[0])}
                        className="bg-[#D4AF37] text-[#1A1615] font-bold px-4 py-2 rounded-xl text-sm hover:bg-amber-400 transition"
                      >
                        + Keranjang
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Features Highlight */}
            <section className="py-16 bg-[#FAF8F5]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200/80 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-amber-100 text-[#D4AF37] rounded-xl flex items-center justify-center mb-6">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1A1615] mb-2">Higienis & Non-Barcode</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">
                      Diproduksi di fasilitas higienis berstandar tinggi dengan resep artisan rumahan teruji kualitasnya.
                    </p>
                  </div>

                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200/80 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-amber-100 text-[#D4AF37] rounded-xl flex items-center justify-center mb-6">
                      <Truck className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1A1615] mb-2">Pengiriman Aman & Cepat</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">
                      Dilengkapi segel rapat kedap udara dan bubblewrap tebal agar camilan tetap utuh sampai di tangan Anda.
                    </p>
                  </div>

                  <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200/80 hover:shadow-md transition">
                    <div className="w-12 h-12 bg-amber-100 text-[#D4AF37] rounded-xl flex items-center justify-center mb-6">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1A1615] mb-2">Pemesanan Custom Fleksibel</h3>
                    <p className="text-stone-600 text-sm leading-relaxed">
                      Atur sendiri tingkat kepedasan, bumbu tambahan, dan gramasi jar sesuai selera atau acara spesial Anda.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Products Grid */}
            <section className="py-16 bg-stone-100/60 border-t border-stone-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center mb-12">
                  <div>
                    <span className="text-amber-600 font-bold text-sm tracking-wider uppercase">Koleksi Pilihan</span>
                    <h2 className="text-3xl font-extrabold text-[#1A1615] mt-1">Produk Unggulan Crunchova</h2>
                  </div>
                  <button 
                    onClick={() => setActiveTab('catalog')}
                    className="mt-4 md:mt-0 font-bold text-[#1A1615] hover:text-[#D4AF37] flex items-center space-x-1"
                  >
                    <span>Lihat Semua Katalog</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {products.slice(0, 3).map(product => (
                    <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 hover:shadow-xl transition group flex flex-col">
                      <div className="relative aspect-4/3 overflow-hidden bg-stone-200">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          onError={(e) => {
                            const fallback = FALLBACK_IMAGES[product.category] || FALLBACK_IMAGES.default;
                            (e.target as HTMLImageElement).src = fallback;
                          }}
                        />
                        <span className="absolute top-3 left-3 bg-[#1A1615] text-[#D4AF37] text-xs font-bold px-3 py-1 rounded-lg">
                          {product.badge}
                        </span>
                      </div>
                      <div className="p-6 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold text-stone-500">{product.category}</span>
                            <div className="flex items-center space-x-1 text-amber-500 text-sm font-bold">
                              <Star className="w-4 h-4 fill-amber-400" />
                              <span>{product.rating}</span>
                              <span className="text-stone-400 text-xs">({product.reviewsCount})</span>
                            </div>
                          </div>
                          <h3 
                            onClick={() => setSelectedProduct(product)}
                            className="text-lg font-bold text-[#1A1615] hover:text-[#D4AF37] cursor-pointer mb-2"
                          >
                            {product.name}
                          </h3>
                          <p className="text-stone-600 text-sm line-clamp-2 mb-4">{product.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                          <div>
                            <span className="text-xs text-stone-500">Harga ({product.weight})</span>
                            <p className="text-lg font-extrabold text-[#1A1615]">Rp {product.price.toLocaleString('id-ID')}</p>
                          </div>
                          <button 
                            onClick={() => addToCart(product)}
                            className="bg-[#1A1615] text-white hover:bg-[#D4AF37] hover:text-[#1A1615] font-bold px-4 py-2.5 rounded-xl transition text-sm flex items-center space-x-1.5"
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Beli</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ================= CATALOG VIEW ================= */}
        {activeTab === 'catalog' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-[#1A1615]">Katalog Produk Artisan</h2>
              <p className="text-stone-600 mt-1">Pilih camilan favorit Anda dengan jaminan kerenyahan kelas premium.</p>
            </div>

            {/* Search & Categories */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-stone-400" />
                <input 
                  type="text"
                  placeholder="Cari camilan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white rounded-xl border border-stone-200 focus:outline-none focus:border-[#D4AF37] transition text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${selectedCategory === cat ? 'bg-[#1A1615] text-[#D4AF37]' : 'bg-white text-stone-700 hover:bg-stone-200 border border-stone-200'}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 hover:shadow-xl transition group flex flex-col">
                  <div className="relative aspect-4/3 overflow-hidden bg-stone-200">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        const fallback = FALLBACK_IMAGES[product.category] || FALLBACK_IMAGES.default;
                        (e.target as HTMLImageElement).src = fallback;
                      }}
                    />
                    <span className="absolute top-3 left-3 bg-[#1A1615] text-[#D4AF37] text-xs font-bold px-3 py-1 rounded-lg">
                      {product.badge}
                    </span>
                  </div>
                  <div className="p-6 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold text-stone-500">{product.category}</span>
                        <div className="flex items-center space-x-1 text-amber-500 text-sm font-bold">
                          <Star className="w-4 h-4 fill-amber-400" />
                          <span>{product.rating}</span>
                          <span className="text-stone-400 text-xs">({product.reviewsCount})</span>
                        </div>
                      </div>
                      <h3 
                        onClick={() => setSelectedProduct(product)}
                        className="text-lg font-bold text-[#1A1615] hover:text-[#D4AF37] cursor-pointer mb-2"
                      >
                        {product.name}
                      </h3>
                      <p className="text-stone-600 text-sm line-clamp-2 mb-4">{product.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-stone-100">
                      <div>
                        <span className="text-xs text-stone-500">Kemasan {product.weight}</span>
                        <p className="text-lg font-extrabold text-[#1A1615]">Rp {product.price.toLocaleString('id-ID')}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => setSelectedProduct(product)}
                          className="px-3 py-2.5 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 font-semibold text-sm transition"
                        >
                          Detail
                        </button>
                        <button 
                          onClick={() => addToCart(product)}
                          className="bg-[#1A1615] text-white hover:bg-[#D4AF37] hover:text-[#1A1615] font-bold px-4 py-2.5 rounded-xl transition text-sm flex items-center space-x-1.5"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Beli</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= CUSTOM ORDER VIEW ================= */}
        {activeTab === 'custom' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-10">
              <span className="text-amber-600 font-bold text-sm tracking-wider uppercase">Pemesanan Khusus</span>
              <h2 className="text-3xl font-extrabold text-[#1A1615] mt-1">Form Pemesanan Custom Rasa & Kemasan</h2>
              <p className="text-stone-600 mt-2 max-w-xl mx-auto">
                Buat racikan camilan impian Anda sendiri. Pilih basis camilan, tingkat kepedasan, bumbu, hingga gramasi jar 250ml.
              </p>
            </div>

            <div className="bg-white rounded-3xl shadow-lg border border-stone-200 p-8 sm:p-12">
              <form onSubmit={handleCustomOrderSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-stone-700 mb-2">Nama Lengkap</label>
                    <input 
                      type="text"
                      required
                      value={customForm.customerName}
                      onChange={(e) => setCustomForm({ ...customForm, customerName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-700 mb-2">Nomor WhatsApp</label>
                    <input 
                      type="text"
                      required
                      value={customForm.whatsapp}
                      onChange={(e) => setCustomForm({ ...customForm, whatsapp: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-stone-700 mb-2">Basis Camilan</label>
                    <select 
                      value={customForm.baseSnack}
                      onChange={(e) => setCustomForm({ ...customForm, baseSnack: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                    >
                      <option>Keripik Singkong</option>
                      <option>Makaroni Kering</option>
                      <option>Basreng Ikan</option>
                      <option>Kacang Garing</option>
                      <option>Stick Kentang</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-stone-700 mb-2">Tingkat Kepedasan</label>
                    <select 
                      value={customForm.flavorLevel}
                      onChange={(e) => setCustomForm({ ...customForm, flavorLevel: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                    >
                      <option>Level 1 (Original / Tidak Pedas)</option>
                      <option>Level 2 (Sedang)</option>
                      <option>Level 3 (Pedas Mantap)</option>
                      <option>Level 4 (Pedas Banget)</option>
                      <option>Level 5 (Super Ekstrem)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Ukuran Jar / Kemasan</label>
                  <select 
                    value={customForm.jarSize}
                    onChange={(e) => setCustomForm({ ...customForm, jarSize: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] bg-white"
                  >
                    <option>Pouch Ekonomis (100g) - Rp 20.000</option>
                    <option>Jar Premium 250ml (180g) - Rp 35.000</option>
                    <option>Box Hampers Spesial (500g) - Rp 85.000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">Catatan Tambahan & Bumbu</label>
                  <textarea 
                    rows={3}
                    value={customForm.notes}
                    onChange={(e) => setCustomForm({ ...customForm, notes: e.target.value })}
                    placeholder="Misal: Tambah extra daun jeruk, kurangi asin, pisahkan bubuk cabai..."
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-2">URL Referensi Gambar / Kemasan</label>
                  <input 
                    type="text"
                    value={customForm.referenceImage}
                    onChange={(e) => setCustomForm({ ...customForm, referenceImage: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="pt-4 border-t border-stone-200 flex justify-end">
                  <button 
                    type="submit"
                    className="bg-[#1A1615] text-[#D4AF37] hover:bg-stone-800 font-bold px-8 py-4 rounded-xl shadow-lg transition flex items-center space-x-2"
                  >
                    <span>Kirim Pesanan Custom</span>
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= GALLERY VIEW ================= */}
        {activeTab === 'gallery' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
              <span className="text-amber-600 font-bold text-sm tracking-wider uppercase">Dokumentasi Visual</span>
              <h2 className="text-3xl font-extrabold text-[#1A1615] mt-1">Galeri Produksi & Standar Artisan</h2>
              <p className="text-stone-600 mt-2">Setiap jar camilan Crunchova diproses dengan standar kebersihan dan higienitas tertinggi.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {APP_CONFIG.gallery.map(item => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-200 group">
                  <div className="relative aspect-square overflow-hidden bg-stone-200">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      onError={(e) => {
                        const fallback = FALLBACK_IMAGES[item.category] || FALLBACK_IMAGES.default;
                        (e.target as HTMLImageElement).src = fallback;
                      }}
                    />
                    <span className="absolute bottom-3 left-3 bg-[#1A1615]/80 backdrop-blur-sm text-[#D4AF37] text-xs font-semibold px-3 py-1 rounded-lg">
                      {item.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-[#1A1615]">{item.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= FAQ VIEW ================= */}
        {activeTab === 'faq' && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
              <span className="text-amber-600 font-bold text-sm tracking-wider uppercase">Pusat Bantuan</span>
              <h2 className="text-3xl font-extrabold text-[#1A1615] mt-1">Pertanyaan yang Sering Diajukan (FAQ)</h2>
              <p className="text-stone-600 mt-2">Temukan informasi lengkap seputar produk, pemesanan, dan pengiriman Crunchova Snack.</p>
            </div>

            <div className="space-y-6">
              {APP_CONFIG.faq.map((item, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200">
                  <h3 className="text-lg font-bold text-[#1A1615] mb-2 flex items-center space-x-2">
                    <HelpCircle className="w-5 h-5 text-[#D4AF37]" />
                    <span>{item.question}</span>
                  </h3>
                  <p className="text-stone-600 text-sm leading-relaxed pl-7">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= ORDER HISTORY & WA CONFIRMATION VIEW ================= */}
        {activeTab === 'history' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-[#1A1615]">Riwayat Transaksi & Pesanan</h2>
              <p className="text-stone-600 mt-1">Pantau status pesanan standar dan custom order Anda, serta konfirmasi via WhatsApp.</p>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-[#1A1615] mb-4 flex items-center space-x-2">
                  <Package className="w-5 h-5 text-[#D4AF37]" />
                  <span>Pesanan Produk ({orders.length})</span>
                </h3>
                {orders.length === 0 ? (
                  <p className="text-stone-500 bg-white p-6 rounded-2xl border border-stone-200">Belum ada riwayat pesanan produk.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="font-bold text-[#1A1615]">{order.id}</span>
                            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full">{order.status}</span>
                            <span className="text-stone-400 text-xs">{new Date(order.createdAt).toLocaleDateString('id-ID')}</span>
                          </div>
                          <p className="text-sm font-semibold text-stone-800">{order.customerName} ({order.whatsapp})</p>
                          <p className="text-xs text-stone-500 mt-1">{order.address}</p>
                          <div className="mt-3 text-sm font-medium text-stone-700">
                            Total: <span className="font-extrabold text-[#1A1615]">Rp {order.totalAmount.toLocaleString('id-ID')}</span>
                          </div>
                        </div>

                        <div>
                          <a 
                            href={generateWhatsAppUrl(order, 'standard')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 text-white hover:bg-emerald-700 font-bold px-5 py-3 rounded-xl shadow-md transition flex items-center space-x-2 text-sm"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Konfirmasi WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xl font-bold text-[#1A1615] mb-4 flex items-center space-x-2">
                  <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                  <span>Pesanan Custom ({customOrders.length})</span>
                </h3>
                {customOrders.length === 0 ? (
                  <p className="text-stone-500 bg-white p-6 rounded-2xl border border-stone-200">Belum ada pesanan custom.</p>
                ) : (
                  <div className="space-y-4">
                    {customOrders.map(custom => (
                      <div key={custom.id} className="bg-white rounded-2xl p-6 shadow-sm border border-stone-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="font-bold text-[#1A1615]">{custom.id}</span>
                            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full">{custom.status}</span>
                            <span className="text-stone-400 text-xs">{new Date(custom.createdAt).toLocaleDateString('id-ID')}</span>
                          </div>
                          <p className="text-sm font-bold text-stone-900">{custom.baseSnack} — {custom.flavorLevel}</p>
                          <p className="text-xs text-stone-600 mt-1">Jar: {custom.jarSize} | Catatan: {custom.notes}</p>
                          <div className="mt-3 text-sm font-medium text-stone-700">
                            Estimasi Harga: <span className="font-extrabold text-[#D4AF37]">Rp {custom.estimatedPrice.toLocaleString('id-ID')}</span>
                          </div>
                        </div>

                        <div>
                          <a 
                            href={generateWhatsAppUrl(custom, 'custom')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 text-white hover:bg-emerald-700 font-bold px-5 py-3 rounded-xl shadow-md transition flex items-center space-x-2 text-sm"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Chat WhatsApp Custom</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= ADMIN PANEL VIEW ================= */}
        {activeTab === 'admin' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex justify-between items-center mb-8">
              <div>
                <span className="text-amber-600 font-bold text-sm tracking-wider uppercase">Panel Pengelola</span>
                <h2 className="text-3xl font-extrabold text-[#1A1615] mt-1">Dashboard Admin Crunchova Snack</h2>
              </div>
              <div className="bg-[#1A1615] text-[#D4AF37] px-4 py-2 rounded-xl text-xs font-bold">
                Mode: Admin Berotoritas Tinggi
              </div>
            </div>

            {/* Admin Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-10">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Total Produk</span>
                <h3 className="text-2xl font-extrabold text-[#1A1615] mt-1">{products.length} Item</h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Pesanan Masuk</span>
                <h3 className="text-2xl font-extrabold text-[#1A1615] mt-1">{orders.length} Pesanan</h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Custom Order</span>
                <h3 className="text-2xl font-extrabold text-[#1A1615] mt-1">{customOrders.length} Permintaan</h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
                <span className="text-xs font-semibold text-stone-500">Pendapatan Total</span>
                <h3 className="text-2xl font-extrabold text-[#D4AF37] mt-1">Rp {orders.reduce((a, b) => a + b.totalAmount, 0).toLocaleString('id-ID')}</h3>
              </div>
            </div>

            {/* Admin Product Management Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-8 mb-10">
              <h3 className="text-xl font-bold text-[#1A1615] mb-6 flex items-center space-x-2">
                <Package className="w-5 h-5 text-[#D4AF37]" />
                <span>Tambah Produk Baru</span>
              </h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                fetch('/api/products', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json',
                  ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),},
                  body: JSON.stringify(newProductForm)
                })
                  .then(res => res.json())
                  .then(data => {
                    if (data.success) {
                      setProducts(prev => [data.product, ...prev]);
                      showToast("Produk baru berhasil ditambahkan!");
                      setNewProductForm({
                        name: '',
                        category: 'Keripik Tradisional',
                        price: 25000,
                        weight: '150g',
                        stock: 50,
                        description: '',
                        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=800&auto=format&fit=crop',
                        badge: 'Baru'
                      });
                    }
                  });
              }} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input 
                  type="text" 
                  placeholder="Nama Produk" 
                  required
                  value={newProductForm.name}
                  onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-stone-300"
                />
                <input 
                  type="number" 
                  placeholder="Harga (IDR)" 
                  required
                  value={newProductForm.price}
                  onChange={(e) => setNewProductForm({ ...newProductForm, price: Number(e.target.value) })}
                  className="px-4 py-3 rounded-xl border border-stone-300"
                />
                <select 
                  value={newProductForm.category}
                  onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                  className="px-4 py-3 rounded-xl border border-stone-300 bg-white"
                >
                  {categories.filter(c => c !== 'Semua').map(c => <option key={c}>{c}</option>)}
                </select>
                <input 
                  type="text" 
                  placeholder="Deskripsi singkat" 
                  required
                  value={newProductForm.description}
                  onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                  className="sm:col-span-2 px-4 py-3 rounded-xl border border-stone-300"
                />
                <button 
                  type="submit"
                  className="bg-[#1A1615] text-[#D4AF37] font-bold px-6 py-3 rounded-xl hover:bg-stone-800 transition"
                >
                  + Tambah Produk
                </button>
              </form>
            </div>

            {/* Admin Orders Management */}
            <div className="bg-white rounded-3xl shadow-sm border border-stone-200 p-8">
              <h3 className="text-xl font-bold text-[#1A1615] mb-6">Kelola Status Pesanan Masuk</h3>
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 rounded-2xl bg-stone-50 border border-stone-200 gap-4">
                    <div>
                      <span className="font-bold text-[#1A1615]">{order.id}</span> — <span className="text-stone-700">{order.customerName}</span> ({order.whatsapp})
                      <p className="text-xs text-stone-500 mt-1">Total: Rp {order.totalAmount.toLocaleString('id-ID')}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <select 
                        value={order.status}
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          fetch(`/api/orders/${order.id}/status`, {
                            method: 'PUT',
                           headers: {
  'Content-Type': 'application/json',
  ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
},
                            body: JSON.stringify({ status: newStatus })
                          }).then(() => {
                            setOrders(orders.map(o => o.id === order.id ? { ...o, status: newStatus } : o));
                            showToast(`Status pesanan ${order.id} diubah ke ${newStatus}`);
                          });
                        }}
                        className="px-3 py-2 rounded-xl border border-stone-300 text-sm font-semibold bg-white"
                      >
                        <option>Menunggu Konfirmasi</option>
                        <option>Diproses</option>
                        <option>Dikirim</option>
                        <option>Selesai</option>
                      </select>
                      <a 
                        href={generateWhatsAppUrl(order, 'standard')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 text-white px-3 py-2 rounded-xl text-sm font-bold flex items-center space-x-1"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>WA</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* ================= CART DRAWER ================= */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col p-6 animate-slide-left">
            <div className="flex justify-between items-center pb-4 border-b border-stone-200">
              <h3 className="text-lg font-bold text-[#1A1615] flex items-center space-x-2">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                <span>Keranjang Belanja ({cart.reduce((a, c) => a + c.quantity, 0)})</span>
              </h3>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl hover:bg-stone-100 text-stone-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20 text-stone-400">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>Keranjang belanja Anda masih kosong.</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.product.id} className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 border border-stone-200">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={item.product.image} 
                        alt={item.product.name} 
                        className="w-14 h-14 object-cover rounded-xl" 
                        onError={(e) => {
                          const fallback = FALLBACK_IMAGES[item.product.category] || FALLBACK_IMAGES.default;
                          (e.target as HTMLImageElement).src = fallback;
                        }}
                      />
                      <div>
                        <h4 className="font-bold text-sm text-[#1A1615]">{item.product.name}</h4>
                        <p className="text-xs text-stone-500">Rp {item.product.price.toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button onClick={() => updateCartQty(item.product.id, -1)} className="w-7 h-7 rounded-lg bg-stone-200 font-bold">-</button>
                      <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                      <button onClick={() => updateCartQty(item.product.id, 1)} className="w-7 h-7 rounded-lg bg-stone-200 font-bold">+</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-stone-200 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal</span>
                    <span>Rp {cartTotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Ongkir</span>
                    <span>Rp {shippingFee.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-base text-[#1A1615] pt-2 border-t border-stone-100">
                    <span>Total Pembayaran</span>
                    <span className="text-[#D4AF37]">Rp {grandTotal.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="Nama Penerima"
                    required
                    value={checkoutData.name}
                    onChange={(e) => setCheckoutData({ ...checkoutData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                  <input 
                    type="text" 
                    placeholder="Nomor WhatsApp"
                    required
                    value={checkoutData.whatsapp}
                    onChange={(e) => setCheckoutData({ ...checkoutData, whatsapp: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                  <textarea 
                    rows={2}
                    placeholder="Alamat Pengiriman Lengkap"
                    required
                    value={checkoutData.address}
                    onChange={(e) => setCheckoutData({ ...checkoutData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                  ></textarea>

                  <button 
                    type="submit"
                    className="w-full bg-[#1A1615] text-[#D4AF37] hover:bg-stone-800 font-bold py-3.5 rounded-xl shadow-lg transition text-sm flex items-center justify-center space-x-2"
                  >
                    <span>Proses Checkout & Upload Bukti</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= AI CONSULTANT MODAL ================= */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-6 md:p-8 relative">
            <button 
              onClick={() => setIsAiModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl hover:bg-stone-100 text-stone-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-[#D4AF37] flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1A1615]">Konsultan Rasa AI Crunchova</h3>
                <p className="text-xs text-stone-500">Didukung oleh Google Gemini API (Pakar Camilan Artisan)</p>
              </div>
            </div>

            {/* Chat History List */}
            <div className="space-y-3 mb-4 max-h-72 overflow-y-auto pr-2">
              {aiHistory.length === 0 ? (
                <div className="text-center py-6 text-stone-400 text-sm italic bg-stone-50 rounded-2xl border border-stone-200 p-4">
                  Belum ada percakapan. Silakan tanyakan seputar harga, rasa, atau rekomendasi camilan di bawah ini!
                </div>
              ) : (
                aiHistory.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-[#1A1615] text-white rounded-br-none shadow' : 'bg-stone-50 text-stone-900 rounded-bl-none border border-stone-200'}`}>
                      <div className="text-[10px] font-bold mb-1 opacity-70">
                        {msg.role === 'user' ? 'Anda' : 'Konsultan AI'}
                      </div>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {aiSource === 'fallback' && (
              <div className="mb-3 text-[11px] font-semibold bg-amber-50 text-amber-800 px-3 py-1.5 rounded-xl border border-amber-200 flex items-center justify-between">
                <span>⚠️ Katalog lokal aktif ({getFriendlyReason(aiReason)})</span>
                <button onClick={() => setAiHistory([])} className="underline text-amber-900 ml-2">Reset</button>
              </div>
            )}

            <form onSubmit={handleAskAI} className="space-y-3">
              <textarea 
                rows={2}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Tuliskan pertanyaan (misal: 'harganya berapa', 'kacang', 'yang paling pedas', 'yang termurah')..."
                className="w-full p-3.5 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37] text-sm bg-white"
              ></textarea>
              <button 
                type="submit"
                disabled={aiLoading}
                className="w-full bg-gradient-to-r from-amber-600 to-[#D4AF37] text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center space-x-2"
              >
                {aiLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>AI Sedang Meracik Jawaban...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Kirim Pertanyaan ke AI</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= PRODUCT DETAIL MODAL ================= */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden relative">
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-6 right-6 z-10 p-2 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-stone-100 text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative bg-stone-200 aspect-square md:aspect-auto">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    const fallback = FALLBACK_IMAGES[selectedProduct.category] || FALLBACK_IMAGES.default;
                    (e.target as HTMLImageElement).src = fallback;
                  }}
                />
              </div>
              <div className="p-8 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold text-stone-500 uppercase">{selectedProduct.category}</span>
                  <h3 className="text-2xl font-extrabold text-[#1A1615] mt-1 mb-2">{selectedProduct.name}</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
                    </div>
                    <span className="text-sm font-bold text-stone-700">{selectedProduct.rating}</span>
                    <span className="text-stone-400 text-xs">({selectedProduct.reviewsCount} ulasan)</span>
                  </div>
                  <p className="text-stone-600 text-sm leading-relaxed mb-6">{selectedProduct.description}</p>
                  <div className="mb-6">
                    <span className="text-xs text-stone-500">Kemasan Jar / Pouch</span>
                    <p className="text-2xl font-extrabold text-[#D4AF37]">Rp {selectedProduct.price.toLocaleString('id-ID')} <span className="text-xs text-stone-500 font-normal">({selectedProduct.weight})</span></p>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="w-full bg-[#1A1615] text-[#D4AF37] hover:bg-stone-800 font-bold py-3.5 rounded-xl transition flex items-center justify-center space-x-2"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Tambah ke Keranjang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#1A1615] text-stone-400 pt-16 pb-12 border-t border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#D4AF37] flex items-center justify-center text-[#1A1615] font-bold">
                <Package className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white">Crunchova Snack</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              {APP_CONFIG.tagline}. Menyajikan camilan artisan berkualitas tinggi dengan kemasan jar higienis.
            </p>
            <p className="text-xs text-stone-500">
              {APP_CONFIG.contact.address}
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wider uppercase">Menu Cepat</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => setActiveTab('catalog')} className="hover:text-[#D4AF37] transition">Katalog Produk</button></li>
              <li><button onClick={() => setActiveTab('custom')} className="hover:text-[#D4AF37] transition">Pesan Custom</button></li>
              <li><button onClick={() => setActiveTab('gallery')} className="hover:text-[#D4AF37] transition">Galeri Visual</button></li>
              <li><button onClick={() => setActiveTab('faq')} className="hover:text-[#D4AF37] transition">Pusat Bantuan (FAQ)</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wider uppercase">Kontak & Admin</h4>
            <ul className="space-y-2.5 text-sm">
              <li>WhatsApp: +{APP_CONFIG.contact.whatsapp}</li>
              <li>Email: {APP_CONFIG.contact.email}</li>
              <li>IG: {APP_CONFIG.contact.instagram}</li>
              <li>TikTok: {APP_CONFIG.contact.tiktok}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-4 tracking-wider uppercase">Edisi Akademik</h4>
            <p className="text-xs leading-relaxed text-stone-400 mb-4">
              Prototype e-commerce UMKM berbasis jurnal rujukan INFOTECH Vol. 11 No. 2, Desember 2025 dengan pemesanan custom & alur admin lengkap.
            </p>
            <div className="bg-stone-900 p-3 rounded-xl border border-stone-800 text-[11px] text-stone-300">
              Status: 100% Responsif & Production Ready
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-stone-800 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} Crunchova Snack. All rights reserved. Built with React, Tailwind CSS, & Google GenAI.
        </div>
        </footer>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1A1615]">
                {authMode === 'login' ? 'Login Akun' : 'Daftar Akun'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setAuthModalOpen(false);
                  setAuthError('');
                }}
                className="text-sm text-stone-500 hover:text-stone-800"
              >
                Tutup
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthError('');
                try {
                  if (authMode === 'login') {
                    await handleLogin(authEmail, authPassword);
                  } else {
                    await handleRegister(authName, authEmail, authPassword);
                  }
                  setAuthModalOpen(false);
                  setAuthPassword('');
                } catch (err: any) {
                  setAuthError(err?.message || 'Terjadi kesalahan');
                }
              }}
              className="space-y-3"
            >
              {authMode === 'register' && (
                <input
                  type="text"
                  placeholder="Nama lengkap"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  required
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                required
              />
              {authError && <p className="text-xs text-red-600">{authError}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#D4AF37] py-2 text-sm font-semibold text-[#1A1615]"
              >
                {authMode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
              </button>
            </form>

            <div className="mt-4 text-center text-xs text-stone-600">
              {authMode === 'login' ? (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className="underline"
                >
                  Belum punya akun? Daftar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className="underline"
                >
                  Sudah punya akun? Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
  );
}