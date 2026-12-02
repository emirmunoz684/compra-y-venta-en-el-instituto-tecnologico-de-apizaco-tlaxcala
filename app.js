// Búhos Market ITA - Instituto Tecnológico de Apizaco, Tlaxcala
// Lógica completa de catálogo, categorías, ofertas, subida de productos, carrito, pagos por WhatsApp y cuenta.

const STORAGE_KEY = 'buhos_market_ita_v1';
const ITA_SUPPORT_WHATSAPP = '522411002026';

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function makeProductArt(emoji, bg1, bg2, badgeText) {
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
            <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="${bg1}"/>
                <stop offset="100%" stop-color="${bg2}"/>
            </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#g)"/>
        <circle cx="340" cy="50" r="70" fill="rgba(255,255,255,0.12)"/>
        <circle cx="60" cy="270" r="85" fill="rgba(255,255,255,0.08)"/>
        <text x="200" y="165" font-size="108" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
        <rect x="24" y="254" width="160" height="34" rx="17" fill="rgba(11,37,69,0.72)"/>
        <text x="104" y="276" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">${badgeText}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg.trim());
}

const CATEGORIES = [
    { id: 'all', name: 'Todas', emoji: '🏫', color: 'bg-slate-100 text-slate-800' },
    { id: 'electronica', name: 'Electrónica y Arduino', emoji: '🔌', color: 'bg-blue-50 text-blue-700' },
    { id: 'libros', name: 'Libros y Apuntes', emoji: '📚', color: 'bg-indigo-50 text-indigo-700' },
    { id: 'comida', name: 'Comida y Snacks', emoji: '🥪', color: 'bg-amber-50 text-amber-700' },
    { id: 'ropa', name: 'Ropa y Merch Tec', emoji: '🧥', color: 'bg-sky-50 text-sky-700' },
    { id: 'laboratorio', name: 'Bata y Herramientas', emoji: '🔬', color: 'bg-emerald-50 text-emerald-700' },
    { id: 'servicios', name: 'Asesorías e Imp. 3D', emoji: '🖨️', color: 'bg-purple-50 text-purple-700' }
];

const COUPONS = {
    BUHO10: { code: 'BUHO10', type: 'percent', value: 10, min: 0, label: '10% de descuento estudiantil' },
    TEC2026: { code: 'TEC2026', type: 'fixed', value: 30, min: 250, label: '$30 MXN de descuento (mín. $250)' }
};

const DEFAULT_PRODUCTS = [
    {
        id: 'ita-1',
        title: 'Kit Arduino Uno R3 + Protoboard + Cables Jumper',
        price: 340,
        oldPrice: 430,
        category: 'electronica',
        condition: 'Nuevo',
        seller: 'Diego Hernández',
        career: 'Ing. Mecatrónica 6°',
        whatsapp: '2411234501',
        location: 'Edificio de Mecatrónica / Electrónica',
        description: 'Kit completo listo para prácticas de Microcontroladores y Sistemas Digitales. Incluye placa Arduino Uno, cable USB, protoboard 830 puntos, resistencias y LEDs.',
        image: makeProductArt('🤖', '#0B2545', '#2563EB', 'ITA Mecatrónica'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 1000000
    },
    {
        id: 'ita-2',
        title: 'Sudadera Oficial Búhos TecNM Apizaco (Talla M y G)',
        price: 390,
        oldPrice: 460,
        category: 'ropa',
        condition: 'Nuevo',
        seller: 'Valeria Paredes',
        career: 'Ing. Gestión Empresarial 7°',
        whatsapp: '2411234502',
        location: 'Explanada Principal ITA',
        description: 'Sudadera azul marino con logo bordado del Instituto Tecnológico de Apizaco en pecho y espalda. Tela gruesa afelpada ideal para las mañanas frías en Tlaxcala.',
        image: makeProductArt('🦉', '#0B2545', '#1E40AF', 'Orgullo Búho'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 950000
    },
    {
        id: 'ita-3',
        title: 'Calculadora Científica Casio fx-991EX ClassWiz',
        price: 420,
        oldPrice: 550,
        category: 'electronica',
        condition: 'Seminuevo',
        seller: 'Luis Ángel Torres',
        career: 'Ing. Industrial 8°',
        whatsapp: '2411234503',
        location: 'Biblioteca / Centro de Información',
        description: 'En excelente estado con tapa original. Resuelve matrices, integrales, ecuaciones y estadística. Se prueba al entregar en el campus.',
        image: makeProductArt('🧮', '#1E3A8A', '#0EA5E9', 'Cálculo y Álgebra'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 900000
    },
    {
        id: 'ita-4',
        title: 'Combo Chapata de Pollo + Agua de Horchata 1L',
        price: 75,
        oldPrice: 90,
        category: 'comida',
        condition: 'Hecho en el Tec / Comida',
        seller: 'Mariana López',
        career: 'Ing. Civil 4°',
        whatsapp: '2411234504',
        location: 'Cafetería Central',
        description: 'Preparado fresco cada mañana. Entregas rápidas entre cambios de clase de 10:00 a 15:00 hrs en cafetería o explanada.',
        image: makeProductArt('🥪', '#D97706', '#F59E0B', 'Combo Campus'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 850000
    },
    {
        id: 'ita-5',
        title: 'Libro Cálculo de Una Variable (James Stewart) 8va Ed.',
        price: 260,
        oldPrice: 350,
        category: 'libros',
        condition: 'Seminuevo',
        seller: 'Sofía Ramírez',
        career: 'Ing. en Sistemas 5°',
        whatsapp: '2411234505',
        location: 'Edificio de Sistemas y Computación',
        description: 'Pasta blanda sin hojas rotas ni rayones. Indispensable para Cálculo Diferencial e Integral de primeros semestres.',
        image: makeProductArt('📘', '#312E81', '#4F46E5', 'Ciencias Básicas'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 800000
    },
    {
        id: 'ita-6',
        title: 'Bata Blanca de Laboratorio 100% Algodón + Lentes',
        price: 230,
        oldPrice: 0,
        category: 'laboratorio',
        condition: 'Nuevo',
        seller: 'Jorge Morales',
        career: 'Ing. Electromecánica 6°',
        whatsapp: '2411234506',
        location: 'Entrada Principal (Caseta)',
        description: 'Bata reglamentaria manga larga con escudo discreto y lentes de seguridad transparentes para talleres y química.',
        image: makeProductArt('🥼', '#065F46', '#10B981', 'Lab Seguro'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 750000
    },
    {
        id: 'ita-7',
        title: 'Impresión 3D de Piezas y Prototipos en PLA (por hora)',
        price: 45,
        oldPrice: 60,
        category: 'servicios',
        condition: 'Servicio',
        seller: 'Club Maker Búhos',
        career: 'Ing. Mecatrónica 7°',
        whatsapp: '2411234507',
        location: 'Edificio de Mecatrónica / Electrónica',
        description: 'Imprimimos tus archivos .STL para proyectos de residencia, diseño mecánico o maquetas. Colores azul, blanco, negro y naranja.',
        image: makeProductArt('🖨️', '#581C87', '#9333EA', 'Servicio Maker'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 700000
    },
    {
        id: 'ita-8',
        title: 'Brownies Caseros con Nuez (Caja de 4 piezas)',
        price: 55,
        oldPrice: 0,
        category: 'comida',
        condition: 'Hecho en el Tec / Comida',
        seller: 'Fernanda Cruz',
        career: 'Ing. Administración 3°',
        whatsapp: '2411234508',
        location: 'Explanada Principal ITA',
        description: 'Horneados el mismo día. Ideales para aguantar el turno vespertino o compartir con tu equipo de proyecto.',
        image: makeProductArt('🍫', '#78350F', '#B45309', 'Postre Búho'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 650000
    },
    {
        id: 'ita-9',
        title: 'Multímetro Digital + Cautín 60W + Pasta Soldar',
        price: 295,
        oldPrice: 360,
        category: 'laboratorio',
        condition: 'Nuevo',
        seller: 'Ricardo Vázquez',
        career: 'Ing. Electrónica 7°',
        whatsapp: '2411234509',
        location: 'Edificio de Mecatrónica / Electrónica',
        description: 'Combo básico para armar tus placas y circuitos. Incluye puntas de prueba, batería de 9V y rollo de estaño.',
        image: makeProductArt('⚡', '#0F766E', '#14B8A6', 'Taller Eléctrico'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 600000
    },
    {
        id: 'ita-10',
        title: 'Asesorías de Programación en Python, Java y C++ (1 hr)',
        price: 80,
        oldPrice: 110,
        category: 'servicios',
        condition: 'Servicio',
        seller: 'Emir Sánchez',
        career: 'Ing. en Sistemas 8°',
        whatsapp: '2411234510',
        location: 'Biblioteca / Centro de Información',
        description: 'Regularización en Estructura de Datos, POO, Bases de Datos SQL y ayuda para tus proyectos finales en biblioteca.',
        image: makeProductArt('💻', '#1E293B', '#3B82F6', 'Asesoría ISC'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 550000
    },
    {
        id: 'ita-11',
        title: 'Gorra Bordada TecNM Campus Apizaco Azul Rey',
        price: 165,
        oldPrice: 0,
        category: 'ropa',
        condition: 'Nuevo',
        seller: 'Valeria Paredes',
        career: 'Ing. Gestión Empresarial 7°',
        whatsapp: '2411234502',
        location: 'Explanada Principal ITA',
        description: 'Gorra ajustable tipo trucker con parche bordado de Búhos ITA. Entrega inmediata en explanada.',
        image: makeProductArt('🧢', '#1D4ED8', '#0284C7', 'Edición Campus'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 500000
    },
    {
        id: 'ita-12',
        title: 'Compendio Impreso + PDF Apuntes de Ecuaciones Diferenciales',
        price: 95,
        oldPrice: 130,
        category: 'libros',
        condition: 'Nuevo',
        seller: 'Academia Estudiantil ITA',
        career: 'Ing. Industrial 6°',
        whatsapp: '2411234512',
        location: 'Edificio de Industrial y Gestión',
        description: 'Más de 80 ejercicios resueltos paso a paso de transformada de Laplace, series y ecuaciones de primer y segundo orden.',
        image: makeProductArt('📝', '#4338CA', '#6366F1', 'Guía de Examen'),
        isMine: false,
        sold: false,
        createdAt: Date.now() - 450000
    }
];

const DEFAULT_USER = {
    name: 'Estudiante ITA',
    controlNumber: '22370100',
    career: 'Ing. en Sistemas Computacionales',
    semester: '6° Semestre',
    whatsapp: '2411002026',
    preferredLocation: 'Explanada Principal ITA'
};

class BuhosMarketApp {
    constructor() {
        this.state = this.loadState();
        this.currentSection = 'inicio';
        this.accountTab = 'profile';
        this.activeCategory = 'all';
        this.searchQuery = '';
        this.sortBy = 'recent';
        this.uploadedImageData = '';
        this.init();
    }

    loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                return {
                    products: Array.isArray(parsed.products) ? parsed.products : [...DEFAULT_PRODUCTS],
                    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
                    favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
                    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
                    user: parsed.user ? { ...DEFAULT_USER, ...parsed.user } : { ...DEFAULT_USER },
                    coupon: parsed.coupon || null
                };
            }
        } catch (e) {
            console.warn('No se pudo leer estado guardado:', e);
        }
        return {
            products: [...DEFAULT_PRODUCTS],
            cart: [],
            favorites: [],
            orders: [],
            user: { ...DEFAULT_USER },
            coupon: null
        };
    }

    saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch (e) {
            this.showToast('Aviso: espacio de almacenamiento lleno, intenta usar una imagen más ligera.', 'error');
        }
    }

    resetDemo() {
        localStorage.removeItem(STORAGE_KEY);
        this.state = {
            products: [...DEFAULT_PRODUCTS],
            cart: [],
            favorites: [],
            orders: [],
            user: { ...DEFAULT_USER },
            coupon: null
        };
        this.saveState();
        this.renderAll();
        this.showToast('Datos demo del Instituto Tecnológico de Apizaco restablecidos.', 'info');
    }

    init() {
        this.populateCategorySelects();
        this.bindEvents();
        this.prefillSellFormFromUser();

        const hashSection = window.location.hash.replace('#', '');
        const validSections = ['inicio', 'categorias', 'ofertas', 'vender', 'carrito', 'checkout', 'cuenta', 'contacto'];
        if (validSections.includes(hashSection)) {
            this.navigate(hashSection, false);
        } else {
            this.navigate('inicio', false);
        }
        this.renderAll();
    }

    bindEvents() {
        const headerSearch = document.getElementById('header-search');
        const mobileSearch = document.getElementById('mobile-search');
        const catalogSearch = document.getElementById('catalog-search');
        const catalogSort = document.getElementById('catalog-sort');

        const handleSearch = (val) => {
            this.searchQuery = val;
            if (headerSearch && headerSearch.value !== val) headerSearch.value = val;
            if (mobileSearch && mobileSearch.value !== val) mobileSearch.value = val;
            if (catalogSearch && catalogSearch.value !== val) catalogSearch.value = val;
            if (this.currentSection !== 'categorias' && val.trim().length > 0) {
                this.navigate('categorias');
            } else {
                this.renderCatalogSection();
            }
        };

        headerSearch?.addEventListener('input', (e) => handleSearch(e.target.value));
        mobileSearch?.addEventListener('input', (e) => handleSearch(e.target.value));
        catalogSearch?.addEventListener('input', (e) => handleSearch(e.target.value));
        catalogSort?.addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.renderCatalogSection();
        });

        // Subida de imagen en formulario Vender
        document.getElementById('sell-image-file')?.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (evt) => {
                this.resizeImage(evt.target.result, 700, (resized) => {
                    this.uploadedImageData = resized;
                    this.updateSellImagePreview(resized);
                });
            };
            reader.readAsDataURL(file);
        });

        document.getElementById('sell-image-url')?.addEventListener('input', (e) => {
            const url = e.target.value.trim();
            if (url) {
                this.uploadedImageData = url;
                this.updateSellImagePreview(url);
            } else if (!document.getElementById('sell-image-file').value) {
                this.uploadedImageData = '';
                this.updateSellImagePreview('');
            }
        });

        document.getElementById('sell-product-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSellSubmit();
        });

        document.getElementById('contact-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleContactSubmit();
        });

        window.addEventListener('hashchange', () => {
            const sec = window.location.hash.replace('#', '');
            if (sec && sec !== this.currentSection) {
                this.navigate(sec, false);
            }
        });
    }

    resizeImage(dataUrl, maxWidth, callback) {
        const img = new Image();
        img.onload = () => {
            const ratio = Math.min(1, maxWidth / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * ratio);
            canvas.height = Math.round(img.height * ratio);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            callback(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => callback(dataUrl);
        img.src = dataUrl;
    }

    updateSellImagePreview(src) {
        const img = document.getElementById('sell-image-preview');
        const placeholder = document.getElementById('sell-image-placeholder');
        if (src) {
            img.src = src;
            img.classList.remove('hidden');
            placeholder.classList.add('hidden');
        } else {
            img.src = '';
            img.classList.add('hidden');
            placeholder.classList.remove('hidden');
        }
    }

    populateCategorySelects() {
        const sellCat = document.getElementById('sell-category');
        if (sellCat) {
            sellCat.innerHTML = CATEGORIES.filter(c => c.id !== 'all')
                .map(c => `<option value="${c.id}">${c.emoji} ${escapeHtml(c.name)}</option>`)
                .join('');
        }
    }

    prefillSellFormFromUser() {
        if (!document.getElementById('sell-edit-id').value) {
            const u = this.state.user;
            const sellerEl = document.getElementById('sell-seller');
            const careerEl = document.getElementById('sell-career');
            const waEl = document.getElementById('sell-whatsapp');
            const locEl = document.getElementById('sell-location');
            if (sellerEl && !sellerEl.value && u.name !== DEFAULT_USER.name) sellerEl.value = u.name;
            if (careerEl && !careerEl.value) careerEl.value = `${u.career} ${u.semester}`.trim();
            if (waEl && !waEl.value) waEl.value = u.whatsapp;
            if (locEl && u.preferredLocation) locEl.value = u.preferredLocation;
        }
    }

    navigate(sectionId, updateHash = true) {
        const sections = document.querySelectorAll('.app-section');
        const target = document.getElementById(`section-${sectionId}`);
        if (!target) return;

        sections.forEach(s => s.classList.add('hidden'));
        target.classList.remove('hidden');
        this.currentSection = sectionId;

        if (updateHash) {
            window.location.hash = sectionId;
        }

        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.nav === sectionId);
        });

        if (sectionId === 'carrito') this.renderCartPage();
        if (sectionId === 'checkout') this.renderCheckoutPage();
        if (sectionId === 'cuenta') this.renderAccountSection();
        if (sectionId === 'ofertas') this.renderOffersSection();
        if (sectionId === 'categorias') this.renderCatalogSection();
        if (sectionId === 'inicio') this.renderHomeSection();

        window.scrollTo({ top: 0, behavior: 'smooth' });
        lucide.createIcons();
    }

    toggleMobileMenu(force) {
        const menu = document.getElementById('mobile-menu');
        if (!menu) return;
        if (typeof force === 'boolean') {
            menu.classList.toggle('hidden', !force);
        } else {
            menu.classList.toggle('hidden');
        }
    }

    renderAll() {
        this.updateHeaderBadges();
        this.renderHomeSection();
        this.renderCatalogSection();
        this.renderOffersSection();
        this.renderCartDrawer();
        this.renderCartPage();
        this.renderCheckoutPage();
        this.renderAccountSection();
        lucide.createIcons();
    }

    updateHeaderBadges() {
        const totalItems = this.state.cart.reduce((sum, item) => sum + item.qty, 0);
        const badge = document.getElementById('cart-count-badge');
        const pill = document.getElementById('nav-cart-pill');
        if (badge) {
            badge.textContent = totalItems;
            badge.classList.toggle('hidden', totalItems === 0);
        }
        if (pill) {
            pill.textContent = totalItems;
            pill.classList.toggle('hidden', totalItems === 0);
        }
        const userLabel = document.getElementById('header-user-name');
        if (userLabel) {
            const firstName = (this.state.user.name || 'Mi Cuenta').split(' ')[0];
            userLabel.textContent = firstName;
        }
        const statProducts = document.getElementById('stat-total-products');
        if (statProducts) {
            statProducts.textContent = this.state.products.filter(p => !p.sold).length;
        }
    }

    formatMoney(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            maximumFractionDigits: 0
        }).format(Number(amount) || 0);
    }

    getCategoryMeta(catId) {
        return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
    }

    getDiscountPercent(product) {
        if (!product.oldPrice || product.oldPrice <= product.price) return 0;
        return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
    }

    cleanPhoneForWhatsApp(phone) {
        const digits = String(phone || '').replace(/\D/g, '');
        if (!digits) return ITA_SUPPORT_WHATSAPP;
        if (digits.length === 10) return '52' + digits;
        if (digits.startsWith('52') && digits.length >= 12) return digits;
        return '52' + digits.slice(-10);
    }

    buildDirectProductWhatsAppUrl(product) {
        const phone = this.cleanPhoneForWhatsApp(product.whatsapp);
        const buyer = this.state.user.name || 'Compañero del ITA';
        const text =
            `¡Hola ${product.seller}! 👋 Soy ${buyer} de *Búhos Market ITA (Apizaco)*.\n\n` +
            `Me interesa comprar tu producto:\n` +
            `• *${product.title}*\n` +
            `• Precio: *${this.formatMoney(product.price)}*\n` +
            `• Punto de entrega sugerido: *${product.location}*\n\n` +
            `¿Aún lo tienes disponible y a qué hora nos podemos ver en el Tec?`;
        return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    }

    renderProductCard(product) {
        const cat = this.getCategoryMeta(product.category);
        const discount = this.getDiscountPercent(product);
        const isFav = this.state.favorites.includes(product.id);
        const directWaUrl = this.buildDirectProductWhatsAppUrl(product);

        return `
        <article class="product-card bg-white border border-slate-200 rounded-3xl overflow-hidden flex flex-col ${product.sold ? 'opacity-75' : ''}">
            <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer" onclick="app.openProductModal('${product.id}')">
                <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="w-full h-full object-cover transition-transform duration-300 hover:scale-105">
                <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    ${discount > 0 ? `<span class="bg-rose-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow">-${discount}% OFF</span>` : ''}
                    ${product.isMine ? `<span class="bg-amber-400 text-[#0B2545] text-[10px] font-black px-2.5 py-1 rounded-full shadow">Tu Publicación</span>` : ''}
                    ${product.sold ? `<span class="bg-slate-900 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow">Vendido</span>` : ''}
                </div>
                <button onclick="event.stopPropagation(); app.toggleFavorite('${product.id}')" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center transition ${isFav ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}" title="Guardar en favoritos">
                    <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-current' : ''}"></i>
                </button>
            </div>

            <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                        <span class="font-bold px-2 py-0.5 rounded-full ${cat.color}">${cat.emoji} ${escapeHtml(cat.name)}</span>
                        <span class="text-slate-400 font-medium">${escapeHtml(product.condition)}</span>
                    </div>
                    <h3 onclick="app.openProductModal('${product.id}')" class="font-extrabold text-sm sm:text-base text-[#0B2545] line-clamp-2 cursor-pointer hover:text-blue-600 transition">
                        ${escapeHtml(product.title)}
                    </h3>
                    <div class="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-blue-500 shrink-0"></i>
                        <span class="truncate">${escapeHtml(product.location)}</span>
                    </div>
                    <div class="text-[11px] text-slate-500 truncate">
                        Vende: <strong class="text-slate-700">${escapeHtml(product.seller)}</strong> · ${escapeHtml(product.career)}
                    </div>
                </div>

                <div class="pt-2 border-t border-slate-100 space-y-2.5">
                    <div class="flex items-baseline gap-2">
                        <span class="text-xl font-black text-[#0B2545]">${this.formatMoney(product.price)}</span>
                        ${product.oldPrice > product.price ? `<span class="text-xs text-slate-400 line-through">${this.formatMoney(product.oldPrice)}</span>` : ''}
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <button ${product.sold ? 'disabled' : ''} onclick="app.addToCart('${product.id}')" class="flex items-center justify-center gap-1 bg-[#0B2545] hover:bg-blue-800 disabled:bg-slate-300 text-white text-xs font-bold py-2.5 px-2 rounded-xl transition">
                            <i data-lucide="shopping-cart" class="w-3.5 h-3.5"></i>
                            <span>Agregar</span>
                        </button>
                        <a href="${directWaUrl}" target="_blank" rel="noopener" class="flex items-center justify-center gap-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold py-2.5 px-2 rounded-xl transition">
                            <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
                            <span>WhatsApp</span>
                        </a>
                    </div>
                </div>
            </div>
        </article>`;
    }

    renderHomeSection() {
        const catGrid = document.getElementById('home-categories-grid');
        if (catGrid) {
            catGrid.innerHTML = CATEGORIES.filter(c => c.id !== 'all').map(c => {
                const count = this.state.products.filter(p => p.category === c.id && !p.sold).length;
                return `
                <button onclick="app.selectCategoryAndGo('${c.id}')" class="bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md rounded-2xl p-4 text-left transition group">
                    <div class="text-2xl mb-2 group-hover:scale-110 transition-transform inline-block">${c.emoji}</div>
                    <div class="font-extrabold text-xs sm:text-sm text-[#0B2545] leading-snug">${escapeHtml(c.name)}</div>
                    <div class="text-[11px] text-slate-500 mt-1">${count} disponibles</div>
                </button>`;
            }).join('');
        }

        const featuredGrid = document.getElementById('home-featured-grid');
        if (featuredGrid) {
            const featured = this.state.products.filter(p => !p.sold).slice(0, 8);
            featuredGrid.innerHTML = featured.map(p => this.renderProductCard(p)).join('');
        }
    }

    selectCategoryAndGo(catId) {
        this.activeCategory = catId;
        this.navigate('categorias');
    }

    renderCatalogSection() {
        const chipsEl = document.getElementById('catalog-category-chips');
        if (chipsEl) {
            chipsEl.innerHTML = CATEGORIES.map(c => {
                const count = c.id === 'all'
                    ? this.state.products.length
                    : this.state.products.filter(p => p.category === c.id).length;
                const active = this.activeCategory === c.id;
                return `
                <button onclick="app.setCategory('${c.id}')" class="px-3.5 py-2 rounded-full text-xs font-bold border transition flex items-center gap-1.5 ${active ? 'bg-[#0B2545] text-white border-[#0B2545] shadow-sm' : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'}">
                    <span>${c.emoji}</span>
                    <span>${escapeHtml(c.name)}</span>
                    <span class="px-1.5 py-0.5 rounded-full text-[10px] ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}">${count}</span>
                </button>`;
            }).join('');
        }

        let list = [...this.state.products];

        if (this.activeCategory !== 'all') {
            list = list.filter(p => p.category === this.activeCategory);
        }

        if (this.searchQuery.trim()) {
            const q = this.searchQuery.trim().toLowerCase();
            list = list.filter(p =>
                p.title.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q) ||
                p.seller.toLowerCase().includes(q) ||
                p.career.toLowerCase().includes(q) ||
                p.location.toLowerCase().includes(q)
            );
        }

        if (this.sortBy === 'price-asc') {
            list.sort((a, b) => a.price - b.price);
        } else if (this.sortBy === 'price-desc') {
            list.sort((a, b) => b.price - a.price);
        } else if (this.sortBy === 'offers') {
            list = list.filter(p => p.oldPrice > p.price);
        } else {
            list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }

        const label = document.getElementById('catalog-results-label');
        if (label) {
            label.textContent = `Mostrando ${list.length} producto${list.length === 1 ? '' : 's'} en el Instituto Tecnológico de Apizaco`;
        }

        const grid = document.getElementById('catalog-products-grid');
        if (grid) {
            if (list.length === 0) {
                grid.innerHTML = `
                <div class="col-span-full bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                    <div class="text-4xl">🔍</div>
                    <h3 class="font-black text-lg text-[#0B2545]">No encontramos productos con ese filtro</h3>
                    <p class="text-sm text-slate-500">Prueba con otra palabra clave o publica tú mismo ese artículo en el campus.</p>
                    <div class="flex justify-center gap-3 pt-2">
                        <button onclick="app.clearCatalogFilters()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50">Ver todo el catálogo</button>
                        <button onclick="app.navigate('vender')" class="px-4 py-2 rounded-xl bg-amber-400 text-[#0B2545] text-xs font-extrabold">Publicar producto</button>
                    </div>
                </div>`;
            } else {
                grid.innerHTML = list.map(p => this.renderProductCard(p)).join('');
            }
        }
        lucide.createIcons();
    }

    setCategory(catId) {
        this.activeCategory = catId;
        this.renderCatalogSection();
    }

    clearCatalogFilters() {
        this.activeCategory = 'all';
        this.searchQuery = '';
        this.sortBy = 'recent';
        ['header-search', 'mobile-search', 'catalog-search'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const sortEl = document.getElementById('catalog-sort');
        if (sortEl) sortEl.value = 'recent';
        this.renderCatalogSection();
    }

    renderOffersSection() {
        const grid = document.getElementById('offers-products-grid');
        if (!grid) return;
        const offers = this.state.products.filter(p => p.oldPrice > p.price && !p.sold);
        if (offers.length === 0) {
            grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-8 text-center text-slate-500">Por el momento no hay ofertas activas.</div>`;
        } else {
            grid.innerHTML = offers.map(p => this.renderProductCard(p)).join('');
        }
        lucide.createIcons();
    }

    openProductModal(productId) {
        const p = this.state.products.find(item => item.id === productId);
        if (!p) return;
        const cat = this.getCategoryMeta(p.category);
        const discount = this.getDiscountPercent(p);
        const directWa = this.buildDirectProductWhatsAppUrl(p);
        const isFav = this.state.favorites.includes(p.id);

        const body = document.getElementById('product-modal-body');
        body.innerHTML = `
        <div class="grid md:grid-cols-2">
            <div class="bg-slate-100 aspect-square md:aspect-auto flex items-center justify-center overflow-hidden rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-cover max-h-[420px]">
            </div>
            <div class="p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div class="space-y-3">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="text-xs font-bold px-2.5 py-1 rounded-full ${cat.color}">${cat.emoji} ${escapeHtml(cat.name)}</span>
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">${escapeHtml(p.condition)}</span>
                        ${discount > 0 ? `<span class="text-xs font-black px-2.5 py-1 rounded-full bg-rose-500 text-white">-${discount}% OFF</span>` : ''}
                    </div>
                    <h3 class="text-xl sm:text-2xl font-black text-[#0B2545]">${escapeHtml(p.title)}</h3>
                    <div class="flex items-baseline gap-2.5">
                        <span class="text-3xl font-black text-[#0B2545]">${this.formatMoney(p.price)}</span>
                        ${p.oldPrice > p.price ? `<span class="text-sm text-slate-400 line-through">${this.formatMoney(p.oldPrice)}</span>` : ''}
                    </div>
                    <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(p.description)}</p>

                    <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5 text-xs">
                        <div class="flex items-center gap-2 text-slate-700">
                            <i data-lucide="user" class="w-4 h-4 text-blue-600"></i>
                            <span>Vendedor: <strong>${escapeHtml(p.seller)}</strong> (${escapeHtml(p.career)})</span>
                        </div>
                        <div class="flex items-center gap-2 text-slate-700">
                            <i data-lucide="map-pin" class="w-4 h-4 text-amber-500"></i>
                            <span>Entrega en ITA: <strong>${escapeHtml(p.location)}</strong></span>
                        </div>
                        <div class="flex items-center gap-2 text-slate-700">
                            <i data-lucide="phone" class="w-4 h-4 text-emerald-600"></i>
                            <span>WhatsApp: <strong>${escapeHtml(p.whatsapp)}</strong></span>
                        </div>
                    </div>
                </div>

                <div class="space-y-2.5 pt-2">
                    <div class="flex gap-2">
                        <button ${p.sold ? 'disabled' : ''} onclick="app.addToCart('${p.id}'); app.closeProductModal();" class="flex-1 bg-[#0B2545] hover:bg-blue-800 disabled:bg-slate-300 text-white font-extrabold text-sm py-3 rounded-2xl transition flex items-center justify-center gap-2">
                            <i data-lucide="shopping-cart" class="w-4 h-4"></i> Agregar al Carrito
                        </button>
                        <button onclick="app.toggleFavorite('${p.id}'); app.openProductModal('${p.id}');" class="px-4 rounded-2xl border border-slate-200 hover:border-rose-300 flex items-center justify-center ${isFav ? 'text-rose-500 bg-rose-50' : 'text-slate-500'}">
                            <i data-lucide="heart" class="w-5 h-5 ${isFav ? 'fill-current' : ''}"></i>
                        </button>
                    </div>
                    <a href="${directWa}" target="_blank" rel="noopener" class="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-sm py-3 rounded-2xl transition flex items-center justify-center gap-2 shadow-sm">
                        <i data-lucide="message-circle" class="w-5 h-5"></i> Comprar Directo por WhatsApp
                    </a>
                </div>
            </div>
        </div>`;

        document.getElementById('product-modal').classList.remove('hidden');
        lucide.createIcons();
    }

    closeProductModal() {
        document.getElementById('product-modal').classList.add('hidden');
    }

    toggleFavorite(productId) {
        const idx = this.state.favorites.indexOf(productId);
        if (idx >= 0) {
            this.state.favorites.splice(idx, 1);
            this.showToast('Eliminado de favoritos.', 'info');
        } else {
            this.state.favorites.push(productId);
            this.showToast('Guardado en tus favoritos.', 'success');
        }
        this.saveState();
        this.renderHomeSection();
        this.renderCatalogSection();
        this.renderOffersSection();
        this.renderAccountSection();
    }

    // ==================== SUBIR / EDITAR PRODUCTO ====================
    handleSellSubmit() {
        const editId = document.getElementById('sell-edit-id').value;
        const title = document.getElementById('sell-title').value.trim();
        const price = Number(document.getElementById('sell-price').value);
        const oldPrice = Number(document.getElementById('sell-old-price').value) || 0;
        const category = document.getElementById('sell-category').value;
        const condition = document.getElementById('sell-condition').value;
        const seller = document.getElementById('sell-seller').value.trim();
        const career = document.getElementById('sell-career').value.trim();
        const whatsapp = document.getElementById('sell-whatsapp').value.trim();
        const location = document.getElementById('sell-location').value;
        const description = document.getElementById('sell-description').value.trim();

        if (!title || price <= 0 || !seller || !whatsapp || !description) {
            this.showToast('Por favor completa todos los campos obligatorios.', 'error');
            return;
        }

        const catMeta = this.getCategoryMeta(category);
        const fallbackImage = makeProductArt(catMeta.emoji, '#0B2545', '#1D4ED8', 'Nuevo en ITA');
        const finalImage = this.uploadedImageData || fallbackImage;

        if (editId) {
            const idx = this.state.products.findIndex(p => p.id === editId);
            if (idx >= 0) {
                this.state.products[idx] = {
                    ...this.state.products[idx],
                    title, price, oldPrice, category, condition, seller, career, whatsapp, location, description,
                    image: this.uploadedImageData || this.state.products[idx].image
                };
                this.showToast('¡Publicación actualizada correctamente!', 'success');
            }
        } else {
            const newProduct = {
                id: 'ita-' + Date.now(),
                title,
                price,
                oldPrice,
                category,
                condition,
                seller,
                career,
                whatsapp,
                location,
                description,
                image: finalImage,
                isMine: true,
                sold: false,
                createdAt: Date.now()
            };
            this.state.products.unshift(newProduct);
            this.showToast('¡Tu producto ya está publicado en Búhos Market ITA!', 'success');
        }

        this.saveState();
        this.resetSellForm();
        this.renderAll();
        this.navigate('categorias');
    }

    resetSellForm() {
        document.getElementById('sell-product-form').reset();
        document.getElementById('sell-edit-id').value = '';
        document.getElementById('sell-form-title').textContent = 'Subir Nuevo Producto a la Venta';
        document.getElementById('sell-submit-label').textContent = 'Publicar Producto en Búhos Market';
        document.getElementById('cancel-edit-btn').classList.add('hidden');
        this.uploadedImageData = '';
        this.updateSellImagePreview('');
        this.prefillSellFormFromUser();
    }

    editMyProduct(productId) {
        const p = this.state.products.find(item => item.id === productId);
        if (!p) return;
        document.getElementById('sell-edit-id').value = p.id;
        document.getElementById('sell-title').value = p.title;
        document.getElementById('sell-price').value = p.price;
        document.getElementById('sell-old-price').value = p.oldPrice || '';
        document.getElementById('sell-category').value = p.category;
        document.getElementById('sell-condition').value = p.condition;
        document.getElementById('sell-seller').value = p.seller;
        document.getElementById('sell-career').value = p.career;
        document.getElementById('sell-whatsapp').value = p.whatsapp;
        document.getElementById('sell-location').value = p.location;
        document.getElementById('sell-description').value = p.description;
        this.uploadedImageData = p.image;
        this.updateSellImagePreview(p.image);
        document.getElementById('sell-form-title').textContent = 'Editar Publicación';
        document.getElementById('sell-submit-label').textContent = 'Guardar Cambios';
        document.getElementById('cancel-edit-btn').classList.remove('hidden');
        this.navigate('vender');
    }

    toggleProductSold(productId) {
        const p = this.state.products.find(item => item.id === productId);
        if (!p) return;
        p.sold = !p.sold;
        this.saveState();
        this.renderAll();
        this.showToast(p.sold ? 'Producto marcado como vendido.' : 'Producto disponible nuevamente.', 'info');
    }

    deleteMyProduct(productId) {
        this.state.products = this.state.products.filter(p => p.id !== productId);
        this.state.cart = this.state.cart.filter(c => c.productId !== productId);
        this.saveState();
        this.renderAll();
        this.showToast('Publicación eliminada.', 'info');
    }

    // ==================== CARRITO Y CUPONES ====================
    addToCart(productId) {
        const product = this.state.products.find(p => p.id === productId);
        if (!product || product.sold) return;

        const existing = this.state.cart.find(c => c.productId === productId);
        if (existing) {
            existing.qty += 1;
        } else {
            this.state.cart.push({ productId, qty: 1 });
        }
        this.saveState();
        this.updateHeaderBadges();
        this.renderCartDrawer();
        this.renderCartPage();
        this.renderCheckoutPage();
        this.showToast(`"${product.title}" agregado al carrito.`, 'success');
    }

    updateCartQty(productId, delta) {
        const item = this.state.cart.find(c => c.productId === productId);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
            this.state.cart = this.state.cart.filter(c => c.productId !== productId);
        }
        this.saveState();
        this.renderAll();
    }

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(c => c.productId !== productId);
        this.saveState();
        this.renderAll();
        this.showToast('Producto retirado del carrito.', 'info');
    }

    clearCart() {
        this.state.cart = [];
        this.state.coupon = null;
        this.saveState();
        this.renderAll();
    }

    getCartDetails() {
        const items = this.state.cart.map(c => {
            const product = this.state.products.find(p => p.id === c.productId);
            if (!product) return null;
            return { ...c, product, lineTotal: product.price * c.qty };
        }).filter(Boolean);

        const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
        let discount = 0;
        const coupon = this.state.coupon ? COUPONS[this.state.coupon] : null;
        if (coupon && subtotal >= coupon.min) {
            discount = coupon.type === 'percent'
                ? Math.round(subtotal * (coupon.value / 100))
                : coupon.value;
        }
        const total = Math.max(0, subtotal - discount);
        return { items, subtotal, discount, total, coupon };
    }

    applyCouponCode(codeInput) {
        const code = (codeInput || '').trim().toUpperCase();
        if (!code) {
            this.state.coupon = null;
            this.saveState();
            this.renderAll();
            return;
        }
        const coupon = COUPONS[code];
        if (!coupon) {
            this.showToast(`El cupón "${code}" no es válido. Prueba BUHO10 o TEC2026.`, 'error');
            return;
        }
        const { subtotal } = this.getCartDetails();
        if (subtotal > 0 && subtotal < coupon.min) {
            this.showToast(`El cupón ${code} requiere una compra mínima de ${this.formatMoney(coupon.min)}.`, 'error');
            return;
        }
        this.state.coupon = code;
        this.saveState();
        this.renderAll();
        this.showToast(`Cupón ${code} aplicado (${coupon.label}).`, 'success');
    }

    toggleCartDrawer(open) {
        const drawer = document.getElementById('cart-drawer');
        const backdrop = document.getElementById('cart-drawer-backdrop');
        if (!drawer || !backdrop) return;
        if (open) {
            this.renderCartDrawer();
            backdrop.classList.remove('hidden');
            drawer.classList.remove('translate-x-full');
        } else {
            backdrop.classList.add('hidden');
            drawer.classList.add('translate-x-full');
        }
    }

    renderCartDrawer() {
        const itemsEl = document.getElementById('cart-drawer-items');
        const footerEl = document.getElementById('cart-drawer-footer');
        if (!itemsEl || !footerEl) return;

        const { items, subtotal, discount, total } = this.getCartDetails();

        if (items.length === 0) {
            itemsEl.innerHTML = `
            <div class="text-center py-12 space-y-3">
                <div class="text-5xl">🛒</div>
                <div class="font-bold text-slate-800">Tu carrito está vacío</div>
                <p class="text-xs text-slate-500">Explora el catálogo del Instituto Tecnológico de Apizaco y agrega productos.</p>
                <button onclick="app.toggleCartDrawer(false); app.navigate('categorias');" class="bg-[#0B2545] text-white text-xs font-bold px-4 py-2.5 rounded-xl">Explorar productos</button>
            </div>`;
            footerEl.innerHTML = '';
            return;
        }

        itemsEl.innerHTML = items.map(({ product, qty, lineTotal }) => `
        <div class="flex gap-3 bg-slate-50 border border-slate-200 rounded-2xl p-3">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="w-16 h-16 rounded-xl object-cover shrink-0">
            <div class="flex-1 min-w-0">
                <div class="font-bold text-xs text-[#0B2545] truncate">${escapeHtml(product.title)}</div>
                <div class="text-[11px] text-slate-500">${escapeHtml(product.seller)}</div>
                <div class="flex items-center justify-between mt-2">
                    <div class="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5">
                        <button onclick="app.updateCartQty('${product.id}', -1)" class="w-5 h-5 text-xs font-bold text-slate-600 hover:text-blue-600">-</button>
                        <span class="text-xs font-bold px-1">${qty}</span>
                        <button onclick="app.updateCartQty('${product.id}', 1)" class="w-5 h-5 text-xs font-bold text-slate-600 hover:text-blue-600">+</button>
                    </div>
                    <span class="font-black text-sm text-[#0B2545]">${this.formatMoney(lineTotal)}</span>
                </div>
            </div>
        </div>`).join('');

        footerEl.innerHTML = `
        <div class="space-y-1 text-xs">
            <div class="flex justify-between text-slate-600"><span>Subtotal</span><span>${this.formatMoney(subtotal)}</span></div>
            ${discount > 0 ? `<div class="flex justify-between text-emerald-600 font-bold"><span>Descuento cupón</span><span>-${this.formatMoney(discount)}</span></div>` : ''}
            <div class="flex justify-between text-base font-black text-[#0B2545] pt-1 border-t border-slate-200"><span>Total</span><span>${this.formatMoney(total)}</span></div>
        </div>
        <div class="grid grid-cols-2 gap-2">
            <button onclick="app.toggleCartDrawer(false); app.navigate('carrito');" class="py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100">Ver Carrito</button>
            <button onclick="app.toggleCartDrawer(false); app.navigate('checkout');" class="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-1">
                <i data-lucide="message-circle" class="w-4 h-4"></i> Pagar WhatsApp
            </button>
        </div>`;
        lucide.createIcons();
    }

    renderCartPage() {
        const container = document.getElementById('cart-page-content');
        if (!container) return;
        const { items, subtotal, discount, total, coupon } = this.getCartDetails();

        if (items.length === 0) {
            container.innerHTML = `
            <div class="lg:col-span-12 bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-4">
                <div class="text-6xl">🛒</div>
                <h3 class="text-xl font-black text-[#0B2545]">Aún no tienes productos en tu carrito</h3>
                <p class="text-sm text-slate-500 max-w-md mx-auto">Agrega libros, comida, electrónica o servicios de la comunidad del Instituto Tecnológico de Apizaco.</p>
                <div class="flex justify-center gap-3">
                    <button onclick="app.navigate('categorias')" class="bg-[#0B2545] text-white font-bold text-sm px-6 py-3 rounded-2xl">Ver Catálogo</button>
                    <button onclick="app.navigate('ofertas')" class="bg-amber-400 text-[#0B2545] font-extrabold text-sm px-6 py-3 rounded-2xl">Ver Ofertas</button>
                </div>
            </div>`;
            return;
        }

        container.innerHTML = `
        <div class="lg:col-span-8 space-y-3">
            ${items.map(({ product, qty, lineTotal }) => `
            <div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" class="w-20 h-20 rounded-xl object-cover shrink-0">
                <div class="flex-1 min-w-0 space-y-1">
                    <div class="font-extrabold text-sm sm:text-base text-[#0B2545]">${escapeHtml(product.title)}</div>
                    <div class="text-xs text-slate-500">Vendedor: <strong>${escapeHtml(product.seller)}</strong> · Entrega: ${escapeHtml(product.location)}</div>
                    <div class="text-xs font-bold text-blue-600">${this.formatMoney(product.price)} c/u</div>
                </div>
                <div class="flex items-center gap-3 self-end sm:self-center">
                    <div class="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                        <button onclick="app.updateCartQty('${product.id}', -1)" class="px-3 py-1.5 font-bold text-slate-700 hover:text-blue-600">-</button>
                        <span class="px-2 text-sm font-black">${qty}</span>
                        <button onclick="app.updateCartQty('${product.id}', 1)" class="px-3 py-1.5 font-bold text-slate-700 hover:text-blue-600">+</button>
                    </div>
                    <div class="text-right min-w-[75px]">
                        <div class="font-black text-base text-[#0B2545]">${this.formatMoney(lineTotal)}</div>
                    </div>
                    <button onclick="app.removeFromCart('${product.id}')" class="p-2 text-slate-400 hover:text-rose-500" title="Eliminar">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>`).join('')}
        </div>

        <div class="lg:col-span-4">
            <div class="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 sticky top-28">
                <h3 class="font-black text-lg text-[#0B2545]">Resumen de Compra</h3>

                <div class="space-y-2">
                    <label class="text-xs font-bold text-slate-600">¿Tienes un cupón estudiantil?</label>
                    <div class="flex gap-2">
                        <input id="cart-coupon-input" type="text" value="${coupon ? escapeHtml(coupon.code) : ''}" placeholder="Ej. BUHO10" class="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl uppercase focus:outline-none">
                        <button onclick="app.applyCouponCode(document.getElementById('cart-coupon-input').value)" class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Aplicar</button>
                    </div>
                    <div class="text-[11px] text-slate-400">Disponibles: <code>BUHO10</code> (10%) · <code>TEC2026</code> ($30 en +$250)</div>
                </div>

                <div class="border-t border-slate-100 pt-3 space-y-2 text-sm">
                    <div class="flex justify-between text-slate-600"><span>Subtotal</span><span>${this.formatMoney(subtotal)}</span></div>
                    ${discount > 0 ? `<div class="flex justify-between text-emerald-600 font-bold"><span>Descuento (${coupon.code})</span><span>-${this.formatMoney(discount)}</span></div>` : ''}
                    <div class="flex justify-between text-slate-600"><span>Entrega en Campus ITA</span><span class="text-emerald-600 font-bold">Gratis</span></div>
                    <div class="flex justify-between text-lg font-black text-[#0B2545] border-t border-slate-200 pt-2"><span>Total</span><span>${this.formatMoney(total)}</span></div>
                </div>

                <button onclick="app.navigate('checkout')" class="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-md transition flex items-center justify-center gap-2">
                    <span>Ir a Pagos y Finalizar Compra</span>
                    <i data-lucide="arrow-right" class="w-4 h-4"></i>
                </button>
                <button onclick="app.clearCart()" class="w-full text-xs font-bold text-slate-400 hover:text-rose-500 py-1">Vaciar carrito</button>
            </div>
        </div>`;
        lucide.createIcons();
    }

    // ==================== PAGOS Y FINALIZAR COMPRA POR WHATSAPP ====================
    renderCheckoutPage() {
        const container = document.getElementById('checkout-page-content');
        if (!container) return;
        const { items, subtotal, discount, total, coupon } = this.getCartDetails();
        const u = this.state.user;

        if (items.length === 0) {
            container.innerHTML = `
            <div class="lg:col-span-12 bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
                <div class="text-5xl">💳</div>
                <h3 class="text-xl font-black text-[#0B2545]">No hay productos para finalizar</h3>
                <p class="text-sm text-slate-500">Agrega al menos un producto al carrito para generar tu orden de compra por WhatsApp.</p>
                <button onclick="app.navigate('categorias')" class="bg-[#0B2545] text-white font-bold text-sm px-6 py-3 rounded-2xl">Ir al Catálogo</button>
            </div>`;
            return;
        }

        // Agrupar vendedores únicos en el carrito
        const sellersMap = {};
        items.forEach(it => {
            const key = it.product.whatsapp + '|' + it.product.seller;
            if (!sellersMap[key]) {
                sellersMap[key] = { seller: it.product.seller, whatsapp: it.product.whatsapp, items: [], subtotal: 0 };
            }
            sellersMap[key].items.push(it);
            sellersMap[key].subtotal += it.lineTotal;
        });
        const sellerGroups = Object.values(sellersMap);

        container.innerHTML = `
        <form id="checkout-form" class="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
            <h3 class="text-lg font-black text-[#0B2545] border-b border-slate-100 pb-3">1. Datos de Entrega en el ITA Apizaco</h3>

            <div class="grid sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Nombre completo *</label>
                    <input id="chk-name" type="text" required value="${escapeHtml(u.name)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">No. de Control / Carrera *</label>
                    <input id="chk-career" type="text" required value="${escapeHtml(u.controlNumber + ' · ' + u.career)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none">
                </div>
            </div>

            <div class="grid sm:grid-cols-2 gap-4">
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Tu WhatsApp *</label>
                    <input id="chk-phone" type="tel" required value="${escapeHtml(u.whatsapp)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none">
                </div>
                <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">Horario preferido en el Tec *</label>
                    <select id="chk-schedule" class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none">
                        <option value="09:00 - 11:00 hrs (Mañana)">09:00 - 11:00 hrs (Mañana)</option>
                        <option value="11:00 - 13:00 hrs (Mediodía)">11:00 - 13:00 hrs (Mediodía)</option>
                        <option value="13:00 - 15:00 hrs (Comida)">13:00 - 15:00 hrs (Comida)</option>
                        <option value="15:00 - 18:00 hrs (Vespertino)">15:00 - 18:00 hrs (Vespertino)</option>
                    </select>
                </div>
            </div>

            <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Punto de entrega dentro del Instituto Tecnológico de Apizaco *</label>
                <select id="chk-location" class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none">
                    <option ${u.preferredLocation === 'Explanada Principal ITA' ? 'selected' : ''} value="Explanada Principal ITA">Explanada Principal ITA (Asta Bandera)</option>
                    <option ${u.preferredLocation === 'Cafetería Central' ? 'selected' : ''} value="Cafetería Central">Cafetería Central</option>
                    <option ${u.preferredLocation === 'Biblioteca / Centro de Información' ? 'selected' : ''} value="Biblioteca / Centro de Información">Biblioteca / Centro de Información</option>
                    <option ${u.preferredLocation === 'Edificio de Sistemas y Computación' ? 'selected' : ''} value="Edificio de Sistemas y Computación">Edificio de Sistemas y Computación</option>
                    <option ${u.preferredLocation === 'Edificio de Mecatrónica / Electrónica' ? 'selected' : ''} value="Edificio de Mecatrónica / Electrónica">Edificio de Mecatrónica / Electrónica</option>
                    <option ${u.preferredLocation === 'Edificio de Industrial y Gestión' ? 'selected' : ''} value="Edificio de Industrial y Gestión">Edificio de Industrial y Gestión</option>
                    <option ${u.preferredLocation === 'Entrada Principal (Caseta)' ? 'selected' : ''} value="Entrada Principal (Caseta)">Entrada Principal (Caseta)</option>
                </select>
            </div>

            <h3 class="text-lg font-black text-[#0B2545] border-b border-slate-100 pb-3 pt-2">2. Método de Pago</h3>
            <div class="grid sm:grid-cols-3 gap-3 text-xs">
                <label class="cursor-pointer border border-slate-200 rounded-2xl p-3.5 flex items-start gap-2.5 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50">
                    <input type="radio" name="payment-method" value="Efectivo contra entrega en el ITA" checked class="mt-0.5">
                    <div>
                        <div class="font-bold text-slate-900">💵 Efectivo</div>
                        <div class="text-slate-500">Pagas al recibir en el Tec</div>
                    </div>
                </label>
                <label class="cursor-pointer border border-slate-200 rounded-2xl p-3.5 flex items-start gap-2.5 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50">
                    <input type="radio" name="payment-method" value="Transferencia SPEI al entregar" class="mt-0.5">
                    <div>
                        <div class="font-bold text-slate-900">📱 Transferencia</div>
                        <div class="text-slate-500">SPEI / CoDi al entregar</div>
                    </div>
                </label>
                <label class="cursor-pointer border border-slate-200 rounded-2xl p-3.5 flex items-start gap-2.5 has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50">
                    <input type="radio" name="payment-method" value="Depósito / OXXO previo acuerdo" class="mt-0.5">
                    <div>
                        <div class="font-bold text-slate-900">🏪 OXXO / Acuerdo</div>
                        <div class="text-slate-500">Según acuerdo en chat</div>
                    </div>
                </label>
            </div>

            <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Notas adicionales para el vendedor (opcional)</label>
                <input id="chk-notes" type="text" placeholder="Ej. Traigo playera azul, o pedir talla G..." class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none">
            </div>

            <button type="submit" class="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-black text-base py-4 rounded-2xl shadow-lg transition flex items-center justify-center gap-2">
                <i data-lucide="message-circle" class="w-5 h-5"></i>
                <span>Confirmar Pedido y Pagar por WhatsApp (${this.formatMoney(total)})</span>
            </button>
            <p class="text-[11px] text-center text-slate-500">Al confirmar, guardaremos tu folio en "Mi Cuenta" y abriremos WhatsApp con tu ticket listo para enviar.</p>
        </form>

        <div class="lg:col-span-5 space-y-4">
            <div class="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
                <h3 class="font-black text-lg text-[#0B2545]">Resumen del Pedido</h3>
                <div class="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    ${items.map(({ product, qty, lineTotal }) => `
                    <div class="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2">
                        <div>
                            <div class="font-bold text-slate-800">${qty}x ${escapeHtml(product.title)}</div>
                            <div class="text-slate-400">Vende: ${escapeHtml(product.seller)}</div>
                        </div>
                        <span class="font-black text-[#0B2545]">${this.formatMoney(lineTotal)}</span>
                    </div>`).join('')}
                </div>
                <div class="space-y-1.5 text-sm pt-2">
                    <div class="flex justify-between text-slate-600"><span>Subtotal</span><span>${this.formatMoney(subtotal)}</span></div>
                    ${discount > 0 ? `<div class="flex justify-between text-emerald-600 font-bold"><span>Cupón (${coupon.code})</span><span>-${this.formatMoney(discount)}</span></div>` : ''}
                    <div class="flex justify-between text-xl font-black text-[#0B2545] border-t border-slate-200 pt-2"><span>Total a Pagar</span><span>${this.formatMoney(total)}</span></div>
                </div>
            </div>

            ${sellerGroups.length > 1 ? `
            <div class="bg-amber-50 border border-amber-200 rounded-3xl p-5 space-y-3">
                <div class="text-xs font-extrabold text-amber-800 flex items-center gap-1.5">
                    <i data-lucide="users" class="w-4 h-4"></i> Tienes productos de ${sellerGroups.length} vendedores distintos
                </div>
                <p class="text-[11px] text-amber-700">También puedes escribirle directo a cada vendedor por separado:</p>
                <div class="space-y-2">
                    ${sellerGroups.map(g => {
                        const msg = `Hola ${g.seller}! Soy ${u.name} del ITA. Quiero pedir:\n` +
                            g.items.map(i => `• ${i.qty}x ${i.product.title} (${this.formatMoney(i.lineTotal)})`).join('\n') +
                            `\nTotal: ${this.formatMoney(g.subtotal)}.`;
                        const url = `https://wa.me/${this.cleanPhoneForWhatsApp(g.whatsapp)}?text=${encodeURIComponent(msg)}`;
                        return `<a href="${url}" target="_blank" rel="noopener" class="flex items-center justify-between bg-white border border-amber-200 hover:border-emerald-400 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 transition">
                            <span>Chat con ${escapeHtml(g.seller)} (${this.formatMoney(g.subtotal)})</span>
                            <span class="text-emerald-600">Abrir WhatsApp →</span>
                        </a>`;
                    }).join('')}
                </div>
            </div>` : ''}
        </div>`;

        document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.finalizeWhatsAppCheckout();
        });
        lucide.createIcons();
    }

    finalizeWhatsAppCheckout() {
        const name = document.getElementById('chk-name').value.trim();
        const career = document.getElementById('chk-career').value.trim();
        const phone = document.getElementById('chk-phone').value.trim();
        const schedule = document.getElementById('chk-schedule').value;
        const location = document.getElementById('chk-location').value;
        const notes = document.getElementById('chk-notes').value.trim();
        const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'Efectivo contra entrega';

        const { items, subtotal, discount, total, coupon } = this.getCartDetails();
        if (items.length === 0) return;

        const folio = 'ITA-' + Math.floor(1000 + Math.random() * 9000);
        const sellers = [...new Set(items.map(i => i.product.whatsapp))];
        const targetPhone = sellers.length === 1
            ? this.cleanPhoneForWhatsApp(sellers[0])
            : ITA_SUPPORT_WHATSAPP;

        const lines = items.map(i => `• ${i.qty}x ${i.product.title} (${this.formatMoney(i.lineTotal)}) - Vende: ${i.product.seller}`).join('\n');
        const waText =
            `🦉 *PEDIDO BÚHOS MARKET - ITA APIZACO*\n` +
            `📋 *Folio:* ${folio}\n` +
            `👤 *Comprador:* ${name} (${career})\n` +
            `📱 *WhatsApp:* ${phone}\n` +
            `📍 *Entrega en ITA:* ${location}\n` +
            `🕒 *Horario:* ${schedule}\n` +
            `💳 *Método de pago:* ${paymentMethod}\n\n` +
            `🛍️ *Productos:*\n${lines}\n\n` +
            `Subtotal: ${this.formatMoney(subtotal)}\n` +
            (discount > 0 ? `Descuento (${coupon.code}): -${this.formatMoney(discount)}\n` : '') +
            `💰 *TOTAL A PAGAR: ${this.formatMoney(total)}*\n` +
            (notes ? `📝 *Notas:* ${notes}\n` : '') +
            `\n¿Me confirmas el pedido por favor?`;

        const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(waText)}`;

        const orderRecord = {
            folio,
            date: new Date().toLocaleString('es-MX'),
            buyer: name,
            location,
            schedule,
            paymentMethod,
            total,
            waUrl,
            items: items.map(i => ({ title: i.product.title, qty: i.qty, price: i.product.price }))
        };

        this.state.orders.unshift(orderRecord);
        this.state.cart = [];
        this.state.coupon = null;
        this.saveState();
        this.renderAll();

        window.open(waUrl, '_blank', 'noopener');
        this.showToast(`¡Pedido ${folio} generado! Abriendo WhatsApp...`, 'success');
        this.accountTab = 'orders';
        this.navigate('cuenta');
    }

    // ==================== MI CUENTA ====================
    switchAccountTab(tab) {
        this.accountTab = tab;
        this.renderAccountSection();
    }

    renderAccountSection() {
        const u = this.state.user;
        const avatarEl = document.getElementById('account-avatar');
        const nameEl = document.getElementById('account-display-name');
        const metaEl = document.getElementById('account-display-meta');
        if (avatarEl) avatarEl.textContent = (u.name || 'B')[0].toUpperCase();
        if (nameEl) nameEl.textContent = u.name;
        if (metaEl) metaEl.textContent = `${u.career} · ${u.semester} · Control ${u.controlNumber}`;

        const myListings = this.state.products.filter(p => p.isMine);
        const myOrders = this.state.orders;
        const myFavs = this.state.products.filter(p => this.state.favorites.includes(p.id));

        const lCount = document.getElementById('acc-listings-count');
        const oCount = document.getElementById('acc-orders-count');
        const fCount = document.getElementById('acc-favs-count');
        if (lCount) lCount.textContent = myListings.length;
        if (oCount) oCount.textContent = myOrders.length;
        if (fCount) fCount.textContent = myFavs.length;

        document.querySelectorAll('.acc-tab-btn').forEach((btn, idx) => {
            const keys = ['profile', 'listings', 'orders', 'favorites'];
            btn.classList.toggle('active', keys[idx] === this.accountTab);
        });

        const body = document.getElementById('account-tab-body');
        if (!body) return;

        if (this.accountTab === 'profile') {
            body.innerHTML = `
            <form id="profile-form" class="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-3xl space-y-4">
                <h3 class="text-lg font-black text-[#0B2545]">Datos de tu Perfil Estudiantil ITA</h3>
                <div class="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Nombre completo</label>
                        <input id="prof-name" type="text" value="${escapeHtml(u.name)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Número de Control</label>
                        <input id="prof-control" type="text" value="${escapeHtml(u.controlNumber)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Carrera en el ITA</label>
                        <input id="prof-career" type="text" value="${escapeHtml(u.career)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Semestre</label>
                        <input id="prof-semester" type="text" value="${escapeHtml(u.semester)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Tu WhatsApp</label>
                        <input id="prof-whatsapp" type="tel" value="${escapeHtml(u.whatsapp)}" class="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-xs font-bold text-slate-700 mb-1">Punto de entrega frecuente</label>
                        <select id="prof-location" class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white">
                            <option ${u.preferredLocation === 'Explanada Principal ITA' ? 'selected' : ''}>Explanada Principal ITA</option>
                            <option ${u.preferredLocation === 'Cafetería Central' ? 'selected' : ''}>Cafetería Central</option>
                            <option ${u.preferredLocation === 'Biblioteca / Centro de Información' ? 'selected' : ''}>Biblioteca / Centro de Información</option>
                            <option ${u.preferredLocation === 'Edificio de Sistemas y Computación' ? 'selected' : ''}>Edificio de Sistemas y Computación</option>
                            <option ${u.preferredLocation === 'Edificio de Mecatrónica / Electrónica' ? 'selected' : ''}>Edificio de Mecatrónica / Electrónica</option>
                            <option ${u.preferredLocation === 'Entrada Principal (Caseta)' ? 'selected' : ''}>Entrada Principal (Caseta)</option>
                        </select>
                    </div>
                </div>
                <button type="submit" class="bg-[#0B2545] hover:bg-blue-800 text-white font-bold text-sm px-6 py-3 rounded-xl transition">Guardar Perfil</button>
            </form>`;

            document.getElementById('profile-form')?.addEventListener('submit', (e) => {
                e.preventDefault();
                this.state.user = {
                    name: document.getElementById('prof-name').value.trim() || DEFAULT_USER.name,
                    controlNumber: document.getElementById('prof-control').value.trim() || DEFAULT_USER.controlNumber,
                    career: document.getElementById('prof-career').value.trim() || DEFAULT_USER.career,
                    semester: document.getElementById('prof-semester').value.trim() || DEFAULT_USER.semester,
                    whatsapp: document.getElementById('prof-whatsapp').value.trim() || DEFAULT_USER.whatsapp,
                    preferredLocation: document.getElementById('prof-location').value
                };
                this.saveState();
                this.renderAll();
                this.showToast('Perfil actualizado correctamente.', 'success');
            });
        } else if (this.accountTab === 'listings') {
            if (myListings.length === 0) {
                body.innerHTML = `
                <div class="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                    <div class="text-4xl">📦</div>
                    <h3 class="font-black text-lg text-[#0B2545]">Todavía no has publicado productos</h3>
                    <p class="text-sm text-slate-500">Sube libros, snacks, electrónica o asesorías para venderle a compañeros del ITA.</p>
                    <button onclick="app.navigate('vender')" class="bg-amber-400 text-[#0B2545] font-extrabold text-xs px-5 py-3 rounded-xl">+ Subir mi primer producto</button>
                </div>`;
            } else {
                body.innerHTML = `
                <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${myListings.map(p => `
                    <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                        <div class="flex gap-3">
                            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="w-16 h-16 rounded-xl object-cover">
                            <div class="min-w-0 flex-1">
                                <div class="font-bold text-sm text-[#0B2545] truncate">${escapeHtml(p.title)}</div>
                                <div class="text-sm font-black text-blue-600">${this.formatMoney(p.price)}</div>
                                <div class="text-[11px] ${p.sold ? 'text-rose-600 font-bold' : 'text-emerald-600 font-bold'}">${p.sold ? 'Vendido' : 'Activo en catálogo'}</div>
                            </div>
                        </div>
                        <div class="grid grid-cols-3 gap-2 text-xs font-bold">
                            <button onclick="app.editMyProduct('${p.id}')" class="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700">Editar</button>
                            <button onclick="app.toggleProductSold('${p.id}')" class="py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800">${p.sold ? 'Reactivar' : 'Vendido'}</button>
                            <button onclick="app.deleteMyProduct('${p.id}')" class="py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600">Eliminar</button>
                        </div>
                    </div>`).join('')}
                </div>`;
            }
        } else if (this.accountTab === 'orders') {
            if (myOrders.length === 0) {
                body.innerHTML = `
                <div class="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                    <div class="text-4xl">🧾</div>
                    <h3 class="font-black text-lg text-[#0B2545]">No tienes compras registradas aún</h3>
                    <p class="text-sm text-slate-500">Cuando finalices un pedido por WhatsApp aparecerá aquí con su folio.</p>
                </div>`;
            } else {
                body.innerHTML = `
                <div class="space-y-3">
                    ${myOrders.map(o => `
                    <div class="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div class="space-y-1">
                            <div class="flex items-center gap-2">
                                <span class="bg-blue-100 text-blue-800 text-xs font-black px-2.5 py-0.5 rounded-full">${escapeHtml(o.folio)}</span>
                                <span class="text-xs text-slate-400">${escapeHtml(o.date)}</span>
                            </div>
                            <div class="text-sm font-bold text-[#0B2545]">${o.items.map(i => `${i.qty}x ${escapeHtml(i.title)}`).join(', ')}</div>
                            <div class="text-xs text-slate-500">Entrega: ${escapeHtml(o.location)} (${escapeHtml(o.schedule)}) · Pago: ${escapeHtml(o.paymentMethod)}</div>
                        </div>
                        <div class="flex items-center gap-3">
                            <span class="text-lg font-black text-[#0B2545]">${this.formatMoney(o.total)}</span>
                            <a href="${escapeHtml(o.waUrl)}" target="_blank" rel="noopener" class="bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5">
                                <i data-lucide="message-circle" class="w-4 h-4"></i> Reabrir WhatsApp
                            </a>
                        </div>
                    </div>`).join('')}
                </div>`;
            }
        } else if (this.accountTab === 'favorites') {
            if (myFavs.length === 0) {
                body.innerHTML = `
                <div class="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                    <div class="text-4xl">❤️</div>
                    <h3 class="font-black text-lg text-[#0B2545]">Tu lista de favoritos está vacía</h3>
                    <p class="text-sm text-slate-500">Toca el corazón en cualquier producto para guardarlo aquí.</p>
                </div>`;
            } else {
                body.innerHTML = `<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">${myFavs.map(p => this.renderProductCard(p)).join('')}</div>`;
            }
        }
        lucide.createIcons();
    }

    // ==================== CONTACTO ====================
    handleContactSubmit() {
        const name = document.getElementById('contact-name').value.trim();
        const phone = document.getElementById('contact-phone').value.trim();
        const topic = document.getElementById('contact-topic').value;
        const message = document.getElementById('contact-message').value.trim();

        const text =
            `🦉 *ATENCIÓN AL CLIENTE - BÚHOS MARKET ITA*\n` +
            `👤 *Nombre:* ${name}\n` +
            `📱 *WhatsApp:* ${phone}\n` +
            `📌 *Motivo:* ${topic}\n` +
            `💬 *Mensaje:* ${message}`;

        const url = `https://wa.me/${ITA_SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank', 'noopener');
        document.getElementById('contact-form').reset();
        this.showToast('Mensaje preparado y abierto en WhatsApp de Soporte ITA.', 'success');
    }

    // ==================== TOASTS ====================
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const colors = {
            success: 'bg-emerald-600 text-white',
            error: 'bg-rose-600 text-white',
            info: 'bg-[#0B2545] text-white'
        };
        const toast = document.createElement('div');
        toast.className = `${colors[type] || colors.info} px-4 py-3 rounded-2xl shadow-lg text-xs font-bold flex items-center gap-2 transition-all`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 3200);
    }
}

const app = new BuhosMarketApp();
