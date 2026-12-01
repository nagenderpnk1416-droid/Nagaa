import { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, HERO_GROCERY_IMAGE, I18N } from '../data/storeData';
import { CollectionName } from '../types';

const COLLECTIONS: CollectionName[] = [
  'All',
  'Popular Products',
  'Best Sellers',
  'Special Offers',
  'Recently Added',
];

export function HomeScreen() {
  const {
    language,
    selectedVillage,
    setSelectedVillage,
    products,
    cart,
    cartTotals,
    addToCart,
    updateCartItem,
    removeCartItem,
    navigate,
    currentUser,
    isLoggedIn,
  } = useStore();

  const copy = I18N[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCollection, setSelectedCollection] = useState<CollectionName>('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [areaUnavailable, setAreaUnavailable] = useState(false);

  const getQty = (id: string) => quantities[id] || 1;
  const adjustQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = (prev[id] || 1) + delta;
      if (next < 1 || next > 20) return prev;
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = (id: string) => {
    addToCart(id, getQty(id));
    setCartDrawerOpen(true);
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchCol = selectedCollection === 'All' || p.collection === selectedCollection;
    const q = searchQuery.toLowerCase().trim();
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.teName.includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchCat && matchCol && matchQ;
  });

  const handleSelectVillage = (name: string, available: boolean) => {
    if (available) {
      setSelectedVillage(name);
      setAreaUnavailable(false);
      setAreaModalOpen(false);
    } else {
      setAreaUnavailable(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="freeDelivery" />

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-gutter-sm text-left"
          >
            <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                storefront
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface tracking-tight whitespace-nowrap">
                {copy.storeName}
              </span>
              <span className="font-body text-label-md text-light-on-surface-variant">
                {copy.tagline}
              </span>
            </div>
          </button>

          {/* Search Bar */}
          <div className="order-3 lg:order-2 w-full lg:flex-1 lg:max-w-md">
            <label className="relative flex items-center w-full">
              <span className="sr-only">Search groceries</span>
              <span
                className="material-symbols-outlined absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rice, dal, oil, spices, dairy..."
                className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-10 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>

          {/* Header Actions */}
          <div className="order-2 lg:order-3 flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setAreaUnavailable(false);
                setAreaModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                location_on
              </span>
              <span className="font-label text-label-md">{selectedVillage}</span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                expand_more
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(
                  currentUser.role === 'admin'
                    ? 'admin'
                    : currentUser.role === 'delivery'
                      ? 'delivery'
                      : 'customer-dashboard'
                )
              }
              className="hidden md:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                receipt_long
              </span>
              <span className="font-label text-label-lg">
                {currentUser.role === 'customer' ? 'My Account' : 'Dashboard'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('login')}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person
              </span>
              <span className="font-label text-label-lg hidden md:inline">
                {isLoggedIn && currentUser.name ? currentUser.name : copy.loginBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_cart
              </span>
              <span className="font-label text-label-lg tabular-nums">₹{cartTotals.subtotal}</span>
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-md tabular-nums">
                {cartTotals.totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-section">
        {/* Hero Section */}
        <section
          aria-labelledby="hero-heading"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-7 p-gutter-lg md:p-gutter-xl flex flex-col items-start justify-center gap-gutter-md">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                verified
              </span>
              {copy.heroBadge}
            </span>

            <h1
              id="hero-heading"
              className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance"
            >
              {copy.heroTitle}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
              {copy.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <a
                href="#products-section"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="font-label text-label-lg">{copy.shopNow}</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setAreaUnavailable(false);
                  setAreaModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  map
                </span>
                <span className="font-label text-label-lg">{copy.checkArea}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 h-64 sm:h-80 lg:h-full min-h-[280px] bg-light-surface-container-low">
            <ResilientImage
              src={HERO_GROCERY_IMAGE}
              alt="Fresh Indian groceries, rice, lentils, cooking oil, and vegetables from Nagaa General Store"
              className="w-full h-full object-cover"
              fallbackIcon="storefront"
            />
          </div>
        </section>

        {/* Categories Grid */}
        <section id="categories" aria-labelledby="categories-heading" className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <h2 id="categories-heading" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {copy.catHeading}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">{copy.catSub}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              {copy.viewAllCats}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-gutter-md items-stretch">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              const label = language === 'te' ? cat.te : cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(active ? 'All' : cat.id)}
                  className={`h-full rounded-lg p-gutter-md border flex flex-col items-center justify-center text-center gap-gutter-sm transition-colors duration-state-change ${
                    active
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      active
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </div>
                  <span className="font-label text-label-md leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Collections & Catalog */}
        <section id="products-section" aria-labelledby="products-heading" className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 id="products-heading" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {copy.productsHeading}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} shown
                {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
              </p>
            </div>

            <div className="overflow-x-auto max-w-full">
              <div
                role="tablist"
                aria-label="Product collections"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant"
              >
                {COLLECTIONS.map((col) => {
                  const isSelected = selectedCollection === col;
                  return (
                    <button
                      key={col}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => setSelectedCollection(col)}
                      className={`px-4 py-1.5 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                        isSelected
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-12 text-center rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl">
              <p className="font-title text-title-lg text-light-on-surface">No matching groceries found</p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Try clearing your search or selecting "All" categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  setSelectedCollection('All');
                }}
                className="mt-4 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md items-stretch">
              {filteredProducts.map((p) => {
                const discountPct = Math.round(((p.mrp - p.price) / p.mrp) * 100);
                const isOut = p.stock === 0;
                const isLow = p.stock > 0 && p.stock <= 5;
                return (
                  <article
                    key={p.id}
                    className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-light-primary transition-colors duration-state-change"
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="relative aspect-square rounded-md bg-light-surface-container-low overflow-hidden">
                        <ResilientImage
                          src={p.image}
                          alt={p.name}
                          className={`w-full h-full object-cover ${isOut ? 'opacity-50 grayscale' : ''}`}
                        />
                        {discountPct > 0 && (
                          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-light-tertiary text-light-on-tertiary font-label text-label-md tabular-nums">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface-variant truncate">
                          {p.brand}
                        </span>
                        {isOut ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md whitespace-nowrap">
                            {copy.outOfStock}
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap">
                            {copy.lowStock} ({p.stock})
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
                            {copy.inStock}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                          {language === 'te' ? p.teName : p.name}
                        </h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">{p.unit}</p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                            ₹{p.price}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                            ₹{p.mrp}
                          </span>
                        </div>
                        {!isOut && (
                          <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low">
                            <button
                              type="button"
                              onClick={() => adjustQty(p.id, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center font-label text-label-lg text-light-on-surface hover:text-light-primary"
                            >
                              -
                            </button>
                            <span className="w-6 text-center font-label text-label-md tabular-nums">
                              {getQty(p.id)}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustQty(p.id, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center font-label text-label-lg text-light-on-surface hover:text-light-primary"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(p.id)}
                        disabled={isOut}
                        className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full transition-colors duration-state-change ${
                          isOut
                            ? 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {isOut ? 'block' : 'add_shopping_cart'}
                        </span>
                        <span className="font-label text-label-lg whitespace-nowrap">
                          {isOut ? copy.outOfStock : copy.addToCart}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Village Trust & Delivery Promise Banner */}
        <section
          aria-label="Store delivery promise"
          className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"
        >
          <div className="flex items-start gap-gutter-md">
            <div className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                home_pin
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">Chegunta Village Only</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Dedicated local delivery within Chegunta Village (PIN 502255) for fresh, reliable service.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-gutter-md">
            <div className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                payments
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">Cash on Delivery &amp; UPI</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Pay when your groceries reach your doorstep, or use instant UPI at checkout.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-gutter-md">
            <div className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                inventory
              </span>
            </div>
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">Real-Time Store Stock</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Clear In Stock and Out of Stock labels synced with Nagaa General Store.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-headline text-title-lg text-light-on-surface">NAGAA GENERAL STORE</span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Main Road, Near Bus Stand, Chegunta Village &amp; Mandal, Medak District, Telangana - 502255.
            </p>
            <p className="font-mono text-mono-md text-light-primary">Store Hours: 7:00 AM – 9:30 PM</p>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-title text-title-md text-light-on-surface">Customer Links</span>
            <div className="flex flex-wrap gap-x-gutter-lg gap-y-gutter-xs font-body text-body-md text-light-on-surface-variant">
              <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-light-primary">
                Home
              </button>
              <a href="#categories" className="hover:text-light-primary">
                Categories
              </a>
              <a href="#products-section" className="hover:text-light-primary">
                Products
              </a>
              <button type="button" onClick={() => navigate('cart')} className="hover:text-light-primary">
                My Cart
              </button>
              <button type="button" onClick={() => navigate('tracking')} className="hover:text-light-primary">
                My Orders &amp; Tracking
              </button>
              <button type="button" onClick={() => navigate('chat')} className="hover:text-light-primary">
                Store Chat
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-title text-title-md text-light-on-surface">Delivery Policy</span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Home Delivery Available Only in Chegunta Village. Orders outside Chegunta Village service area are not accepted.
            </p>
          </div>
        </div>
      </footer>

      {/* Slide-Over Cart Drawer */}
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
          <div className="fixed inset-0 bg-light-on-surface/40" onClick={() => setCartDrawerOpen(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-light-surface-container-lowest shadow-xl flex flex-col">
            <div className="p-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="cart-drawer-title" className="font-headline text-headline-md text-light-on-surface">
                Your Cart
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('cart');
                  }}
                  className="font-label text-label-md text-light-primary hover:underline px-2"
                >
                  Full Cart View
                </button>
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  aria-label="Close cart"
                  className="w-10 h-10 rounded-full bg-light-surface-container-low hover:bg-light-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-gutter-md flex flex-col gap-gutter-md">
              {cart.length === 0 ? (
                <div className="py-12 text-center text-light-on-surface-variant font-body text-body-md">
                  Your cart is empty. Add fresh groceries to get started!
                </div>
              ) : (
                cart.map((item) => {
                  const p = products.find((prod) => prod.id === item.id);
                  if (!p) return null;
                  const subtotal = p.price * item.qty;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-gutter-md p-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-lowest"
                    >
                      <ResilientImage
                        src={p.image}
                        alt={p.name}
                        className="w-16 h-16 rounded-md object-cover shrink-0 bg-light-surface-container-low"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {language === 'te' ? p.teName : p.name}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                          ₹{p.price} × {item.qty} ={' '}
                          <strong className="text-light-on-surface">₹{subtotal}</strong>
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            type="button"
                            onClick={() => updateCartItem(p.id, -1)}
                            className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center font-label"
                          >
                            -
                          </button>
                          <span className="font-label text-label-md tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartItem(p.id, 1)}
                            className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center font-label"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCartItem(p.id)}
                            className="ml-auto font-label text-label-md text-light-error hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Delivery ({selectedVillage})
                </span>
                <span className="font-label text-label-lg text-success tabular-nums">
                  {cartTotals.deliveryFee === 0 ? 'FREE' : `₹${cartTotals.deliveryFee}`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-light-on-surface">Total Amount</span>
                <span className="font-title text-title-lg text-light-primary tabular-nums">
                  ₹{cartTotals.total}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => setCartDrawerOpen(false)}
                  className="px-4 py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:bg-light-surface-variant"
                >
                  Continue Shopping
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('checkout');
                  }}
                  className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Village Delivery Area Checker Modal */}
      {areaModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="area-modal-title"
        >
          <div className="fixed inset-0 bg-light-on-surface/40" onClick={() => setAreaModalOpen(false)} />
          <div className="relative w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="area-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Select Delivery Village
              </h2>
              <button
                type="button"
                onClick={() => setAreaModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Home Delivery Available Only in Chegunta Village (PIN 502255). Confirm your village below:
            </p>
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleSelectVillage('Chegunta Village', true)}
                className="w-full text-left px-4 py-3 rounded-md border border-light-outline-variant hover:border-light-primary flex items-center justify-between"
              >
                <span className="font-title text-title-md">Chegunta Village (PIN 502255)</span>
                <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                  Available
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectVillage('Outside Service Area', false)}
                className="w-full text-left px-4 py-3 rounded-md border border-light-outline-variant hover:border-light-error flex items-center justify-between"
              >
                <span className="font-title text-title-md">Outside Service Area</span>
                <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">
                  Not Available
                </span>
              </button>
            </div>
            {areaUnavailable && (
              <div className="p-gutter-md rounded-md bg-light-error-container text-light-on-error-container font-body text-body-md">
                Sorry! Nagaa General Store currently delivers only within our village.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
