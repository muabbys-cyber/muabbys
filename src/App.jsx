import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import BrandCurtainPreloader from './components/BrandCurtainPreloader';
import { ScrollProgressBar } from './components/EditorialReveal';
import MagneticCursor from './components/MagneticCursor';
import RoomGuide from './components/RoomGuide';
import Navbar from './components/Navbar';
import HeroCarousel from './components/HeroCarousel';
import KineticFootwearRibbon from './components/KineticFootwearRibbon';
import BoutiqueShoeRack from './components/BoutiqueShoeRack';
import OccasionStrip, { OCCASIONS } from './components/OccasionStrip';
import CategoryDoors from './components/CategoryDoors';
import ProductGrid from './components/ProductGrid';
import CraftAnatomySection from './components/CraftAnatomySection';
import WholesaleBuilder from './components/WholesaleBuilder';
import LookbookAndReviews from './components/LookbookAndReviews';
import CorporateBannerStrip from './components/CorporateBannerStrip';
import AboutPage from './pages/AboutPage';
import CorporateTradePage from './pages/CorporateTradePage';
import ContactPage from './pages/ContactPage';
import PolicyPage from './pages/PolicyPage';
import CookieConsentBanner from './components/CookieConsentBanner';
import ProductQuickView from './components/ProductQuickView';
import SizeGuideModal from './components/SizeGuideModal';
import BagCheckoutDrawer from './components/BagCheckoutDrawer';
import SavedRackDrawer from './components/SavedRackDrawer';
import FixedShoeboxDock from './components/FixedShoeboxDock';
import OrderTrackerModal from './components/OrderTrackerModal';
import SearchModal from './components/SearchModal';
import { trackPixelAddToCart, trackPixelViewContent } from './lib/metaPixel';
import Footer from './components/Footer';
import { DEFAULT_SETTINGS, fetchStoreData } from './lib/supabase';
import { updateRouteSeo } from './lib/seo';
import fallbackCatalog from './data/catalog.json';
import fallbackHeroSlides from './data/heroSlides.json';

const BAG_STORAGE_KEY = 'muabbys_bag_v1';
const SAVED_STORAGE_KEY = 'muabbys_saved_v1';
const ROOM_IDS = ['top', 'shoe-rack', 'occasions', 'collection', 'craft', 'wholesale', 'lookbook', 'house'];

function normalizePath(p) {
  const clean = (p || '/').replace(/\/+$/, '') || '/';
  return ['/about', '/corporate', '/contact', '/delivery', '/returns', '/privacy', '/terms'].includes(clean)
    ? clean
    : '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [products, setProducts] = useState(fallbackCatalog);
  const [heroSlides, setHeroSlides] = useState(fallbackHeroSlides);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeOccasion, setActiveOccasion] = useState(null);
  const [pricingMode, setPricingMode] = useState('retail');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    if (quickViewProduct) {
      trackPixelViewContent(quickViewProduct);
    }
  }, [quickViewProduct]);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [cookiePrefsOpen, setCookiePrefsOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState('top');
  const [dropEvent, setDropEvent] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  const lenisRef = useRef(null);

  const [bag, setBag] = useState(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [savedSlugs, setSavedSlugs] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Browser Back / Forward sync for clean multi-page corporate routes
  useEffect(() => {
    const onPop = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateTo = (path, scrollSectionId = null) => {
    const next = normalizePath(path);
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setCurrentPath(next);
    if (scrollSectionId) {
      setTimeout(() => jumpToRoom(scrollSectionId), 90);
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // PWA Install Prompt capture
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  const handleInstallApp = async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    setDeferredInstallPrompt(null);
  };

  // Silky Lenis smooth scroll
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock Lenis scroll when drawer/modal is open
  useEffect(() => {
    const locked =
      bagOpen ||
      savedOpen ||
      Boolean(quickViewProduct) ||
      trackerOpen ||
      sizeGuideOpen ||
      searchOpen ||
      mobileMenuOpen;
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
  }, [bagOpen, savedOpen, quickViewProduct, trackerOpen, sizeGuideOpen, searchOpen, mobileMenuOpen]);

  // Track active storefront section for right-edge RoomGuide
  useEffect(() => {
    const observers = [];
    ROOM_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveRoom(id);
          });
        },
        { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const loadLiveStore = () => {
    setCatalogLoading(true);
    fetchStoreData()
      .then(({ products: p, heroSlides: h, settings: s }) => {
        setProducts(p);
        setHeroSlides(h);
        setSettings(s);
      })
      .finally(() => {
        setCatalogLoading(false);
      });
  };

  useEffect(() => {
    loadLiveStore();
  }, []);

  // Keep page title, meta description, canonical URL, OpenGraph & Product JSON-LD synced per page & pair
  useEffect(() => {
    updateRouteSeo(currentPath, quickViewProduct);
  }, [currentPath, quickViewProduct]);

  // Auto-open a specific pair in Quick View when visiting a shared WhatsApp link (?pair=slug)
  useEffect(() => {
    if (typeof window === 'undefined' || !products.length) return;
    const params = new URLSearchParams(window.location.search);
    const pairSlug = params.get('pair');
    if (!pairSlug) return;
    const match = products.find((p) => p.slug === pairSlug);
    if (match) {
      setQuickViewProduct(match);
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, '', cleanUrl);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // ignore storage quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedSlugs));
    } catch {
      // ignore storage quota errors
    }
  }, [savedSlugs]);

  const savedProducts = useMemo(
    () => products.filter((p) => savedSlugs.includes(p.slug)),
    [products, savedSlugs]
  );

  const handleToggleSave = (product) => {
    if (!product?.slug) return;
    setSavedSlugs((prev) => {
      const exists = prev.includes(product.slug);
      showToast(exists ? `Removed ${product.name} from My Rack` : `Saved ${product.name} to My Rack`);
      return exists ? prev.filter((s) => s !== product.slug) : [product.slug, ...prev];
    });
  };

  // Filter products when a Ghanaian occasion is selected
  const activeOccasionObj = useMemo(
    () => OCCASIONS.find((o) => o.id === activeOccasion) || null,
    [activeOccasion]
  );

  const occasionProducts = useMemo(() => {
    if (!activeOccasionObj) return products;
    const matched = products.filter(activeOccasionObj.match);
    return matched.length > 0 ? matched : products;
  }, [products, activeOccasionObj]);

  const jumpToRoom = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -74 });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    clearTimeout(window.__muabbyToast);
    window.__muabbyToast = setTimeout(() => setToastMsg(''), 2800);
  };

  const handleAddToBag = (product, mode, size = 42, customQty = null, startRect = null) => {
    const isWholesale = mode === 'wholesale';
    const qty = customQty || (isWholesale ? product.wholesale_moq || 6 : 1);
    const unit_price = isWholesale ? product.wholesale_price : product.retail_price;
    const key = `${product.slug}__${mode}__${isWholesale ? 'mixed' : size}`;

    trackPixelAddToCart({
      id: product.id || product.slug,
      slug: product.slug,
      name: product.name,
      category: product.category,
      qty,
      unit_price,
    });

    setBag((prev) => {
      const idx = prev.findIndex((x) => x.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          id: product.id || product.slug,
          slug: product.slug,
          name: product.name,
          category: product.category,
          mode,
          size: isWholesale ? 'Mixed' : size,
          qty,
          unit_price,
          image_url: product.image_url,
          is_preorder: Boolean(product.is_preorder),
          preorder_eta: product.preorder_eta || 'Ready in 5–7 days',
        },
      ];
    });

    setDropEvent({
      id: `${Date.now()}-${Math.random()}`,
      image: product.image_url,
      startRect,
    });

    const preLabel = product.is_preorder ? 'Pre-Order: ' : '';
    showToast(
      isWholesale
        ? `${preLabel}Packed ${qty}-pair wholesale set of ${product.name}`
        : `${preLabel}Packed ${product.name} (Size ${size}) in shoebox`
    );
  };

  const handleAddWholesaleCarton = (groupedManifest, tierName) => {
    if (!groupedManifest || groupedManifest.length === 0) return;
    const batchTs = Date.now();
    setBag((prev) => [
      ...prev,
      ...groupedManifest.map((g, i) => ({
        key: `${g.product.slug}__wholesale__${batchTs}_${i}`,
        id: g.product.id || g.product.slug,
        slug: g.product.slug,
        name: g.product.name,
        category: g.product.category,
        mode: 'wholesale',
        size: 'Mixed',
        sizeBreakdown: `${tierName} · ${g.sizeBreakdown}`,
        qty: g.qty,
        unit_price: g.unitPrice,
        image_url: g.product.image_url,
      })),
    ]);
    setDropEvent({
      id: `${batchTs}-carton`,
      image: groupedManifest[0].product.image_url,
      startRect: null,
    });
    setTimeout(() => setBagOpen(true), 1150);
  };

  const handleUpdateQty = (idx, delta) => {
    setBag((prev) => {
      const next = [...prev];
      const item = next[idx];
      if (!item) return prev;
      const step = item.mode === 'wholesale' ? 6 : 1;
      const updatedQty = item.qty + delta * step;
      if (updatedQty <= 0) next.splice(idx, 1);
      else next[idx] = { ...item, qty: updatedQty };
      return next;
    });
  };

  const handleRemoveItem = (idx) => {
    setBag((prev) => prev.filter((_, i) => i !== idx));
  };

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const bagSubtotal = bag.reduce((sum, item) => sum + item.qty * item.unit_price, 0);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-slate-900 flex flex-col">
      <BrandCurtainPreloader />
      <ScrollProgressBar />
      <MagneticCursor />
      {currentPath === '/' && <RoomGuide activeRoom={activeRoom} onJumpTo={jumpToRoom} />}

      <Navbar
        settings={settings}
        currentPath={currentPath}
        onNavigate={navigateTo}
        activeCategory={activeCategory}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setActiveOccasion(null);
          if (currentPath !== '/') navigateTo('/', 'collection');
        }}
        pricingMode={pricingMode}
        onChangePricingMode={setPricingMode}
        bagCount={bagCount}
        savedCount={savedProducts.length}
        onOpenBag={() => setBagOpen(true)}
        onOpenSaved={() => setSavedOpen(true)}
        onOpenTracker={() => setTrackerOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onMobileDrawerChange={setMobileMenuOpen}
      />

      <main className="flex-1 w-full max-w-full overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentPath === '/about' ? (
          <AboutPage settings={settings} productCount={products.length} onNavigate={navigateTo} />
        ) : currentPath === '/corporate' ? (
          <CorporateTradePage
            settings={settings}
            onJumpToWholesale={() => {
              setPricingMode('wholesale');
              navigateTo('/', 'wholesale');
            }}
          />
        ) : currentPath === '/contact' ? (
          <ContactPage settings={settings} />
        ) : currentPath === '/delivery' ||
          currentPath === '/returns' ||
          currentPath === '/privacy' ||
          currentPath === '/terms' ? (
          <PolicyPage currentPath={currentPath} settings={settings} onNavigate={navigateTo} />
        ) : (
          <>
            <HeroCarousel
              slides={heroSlides}
              products={products}
              pricingMode={pricingMode}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setActiveOccasion(null);
              }}
              onOpenWholesale={() => {
                setPricingMode('wholesale');
                jumpToRoom('wholesale');
              }}
              onQuickViewProduct={(p) => setQuickViewProduct(p)}
              onAddToBag={handleAddToBag}
              savedSlugs={savedSlugs}
              onToggleSave={handleToggleSave}
            />

            <KineticFootwearRibbon />

            {/* Interactive 3-Shelf Photorealistic Boutique Shoe Rack + 2.2x Craft Loupe */}
            <BoutiqueShoeRack
              products={occasionProducts}
              settings={settings}
              pricingMode={pricingMode}
              onChangePricingMode={setPricingMode}
              activeOccasionLabel={activeOccasionObj?.label || null}
              onClearOccasion={() => setActiveOccasion(null)}
              onAddToBag={handleAddToBag}
              onQuickView={(p) => setQuickViewProduct(p)}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
              savedSlugs={savedSlugs}
              onToggleSave={handleToggleSave}
            />

            {/* Shop by Occasion Strip (Built for Real Ghanaian Buyers) */}
            <OccasionStrip
              products={products}
              activeOccasion={activeOccasion}
              onSelectOccasion={(occ) => {
                setActiveOccasion(occ);
                setActiveCategory('All');
              }}
            />

            <CategoryDoors
              products={products}
              activeCategory={activeCategory}
              onSelectCategory={(cat) => {
                setActiveCategory(cat);
                setActiveOccasion(null);
              }}
            />

            <ProductGrid
              products={occasionProducts}
              settings={settings}
              isLoading={catalogLoading}
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              pricingMode={pricingMode}
              onChangePricingMode={setPricingMode}
              onAddToBag={handleAddToBag}
              onQuickView={(p) => setQuickViewProduct(p)}
              savedSlugs={savedSlugs}
              onToggleSave={handleToggleSave}
            />

            {/* Dual Split Campaign Banner: Personal Wear (Retail) vs. Wholesale Stock */}
            <CraftAnatomySection
              products={products}
              settings={settings}
              onSelectRetail={() => {
                setPricingMode('retail');
                jumpToRoom('collection');
              }}
              onSelectWholesale={() => {
                setPricingMode('wholesale');
                jumpToRoom('wholesale');
              }}
            />

            <WholesaleBuilder
              products={products}
              settings={settings}
              onAddWholesaleCarton={handleAddWholesaleCarton}
            />

            {/* Worn Cleanly · Shop-This-Look Portraits & Solid Material Reviews */}
            <LookbookAndReviews
              products={products}
              settings={settings}
              pricingMode={pricingMode}
              onQuickView={(p) => setQuickViewProduct(p)}
              onAddToBag={handleAddToBag}
            />

            {/* Corporate House Teaser Strip Linking to Dedicated About, Corporate & Contact Pages */}
            <CorporateBannerStrip onNavigate={navigateTo} />
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        settings={settings}
        onNavigate={navigateTo}
        onSelectCategory={(cat) => {
          setActiveCategory(cat);
          setActiveOccasion(null);
          navigateTo('/', 'collection');
        }}
        onOpenTracker={() => setTrackerOpen(true)}
        onOpenSizeGuide={() => setSizeGuideOpen(true)}
        onOpenCookieSettings={() => setCookiePrefsOpen(true)}
        canInstallApp={Boolean(deferredInstallPrompt)}
        onInstallApp={handleInstallApp}
      />

      {/* Permanent Fixed 3D Opening-Lid Muabby's Shoebox + Flying Shoe Arc */}
      <FixedShoeboxDock
        items={bag}
        count={bagCount}
        subtotal={bagSubtotal}
        dropEvent={dropEvent}
        onFinishDrop={() => setDropEvent(null)}
        onOpenBag={() => setBagOpen(true)}
        hidden={bagOpen || savedOpen || trackerOpen || sizeGuideOpen || searchOpen || mobileMenuOpen}
      />

      {/* Global Quick Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        settings={settings}
        pricingMode={pricingMode}
        onQuickView={(p) => setQuickViewProduct(p)}
        onAddToBag={handleAddToBag}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          settings={settings}
          initialMode={pricingMode}
          onClose={() => setQuickViewProduct(null)}
          onAddToBag={handleAddToBag}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          isSaved={savedSlugs.includes(quickViewProduct.slug)}
          onToggleSave={handleToggleSave}
        />
      )}

      {/* Interactive EU / UK / CM Footwear Size & Fit Guide */}
      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {/* Slide-Over Saved Favorites ("My Rack") Drawer */}
      <SavedRackDrawer
        open={savedOpen}
        savedProducts={savedProducts}
        settings={settings}
        pricingMode={pricingMode}
        onClose={() => setSavedOpen(false)}
        onToggleSave={handleToggleSave}
        onClearSaved={() => setSavedSlugs([])}
        onAddToBag={handleAddToBag}
        onQuickView={(p) => setQuickViewProduct(p)}
      />

      {/* Slide-Over Bag & Dual Checkout Drawer */}
      <BagCheckoutDrawer
        open={bagOpen}
        items={bag}
        settings={settings}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBag([])}
      />

      {/* Customer Order Tracker Modal */}
      <OrderTrackerModal open={trackerOpen} onClose={() => setTrackerOpen(false)} />

      {/* Full-Width Smooth Bottom Fly-In Cookie Consent Banner */}
      <CookieConsentBanner
        onNavigate={navigateTo}
        forceOpen={cookiePrefsOpen}
        onCloseForce={() => setCookiePrefsOpen(false)}
      />

      {/* Desktop Floating Toast (parked cleanly left of the fixed Shoebox) */}
      {toastMsg && !dropEvent && !bagOpen && (
        <div className="hidden md:flex fixed bottom-6 right-[230px] z-50 bg-[#0C4A6E] text-white text-xs font-medium px-4 py-3 shadow-xl border border-sky-700/40 items-center gap-3">
          <span>{toastMsg}</span>
          <button
            onClick={() => setBagOpen(true)}
            className="text-[#DDF2FC] underline font-semibold hover:text-white cursor-pointer"
          >
            View Box
          </button>
        </div>
      )}
    </div>
  );
}
