import { ResilientImage } from '../components/ResilientImage';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { I18N } from '../data/storeData';

const RECOMMENDED_IDS = ['p1', 'p2', 'p3', 'p5'];

export function CustomerDashboardScreen() {
  const {
    language,
    currentUser,
    isLoggedIn,
    logout,
    products,
    cartTotals,
    addToCart,
    orders,
    activeTrackingOrderId,
    navigate,
  } = useStore();
  const copy = I18N[language];

  const activeOrder =
    orders.find((o) => o.id === activeTrackingOrderId) ||
    orders.find((o) => o.id === '#NGS-2026-1042') ||
    orders[0];

  const progressPct = Math.min(100, Math.max(15, Math.round(((activeOrder.activeStepIndex + 1) / 7) * 100)));

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="none" />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-gutter-sm text-left"
          >
            <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                storefront
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface tracking-tight">
                {copy.storeName}
              </span>
              <span className="font-body text-label-md text-light-on-surface-variant">
                {language === 'te'
                  ? `${isLoggedIn && currentUser.name ? currentUser.name : 'కస్టమర్ ఖాతా'} • చేగుంట గ్రామం`
                  : `${isLoggedIn && currentUser.name ? currentUser.name : 'Customer Account'} • Chegunta Village`}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                store
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">Shop Store</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_cart
              </span>
              <span className="font-label text-label-lg tabular-nums">
                Cart ({cartTotals.totalCount})
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-section">
        {/* Personalized Welcome + Quick Links */}
        <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  location_on
                </span>
                Chegunta Village • PIN 502255
              </span>
              {isLoggedIn && currentUser.gender && (
                <span className="inline-flex w-fit items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    {currentUser.gender === 'female' ? 'female' : 'male'}
                  </span>
                  {currentUser.gender === 'female' ? 'Female' : 'Male'}
                </span>
              )}
            </div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {isLoggedIn && currentUser.name
                ? language === 'te'
                  ? `నమస్తే, ${currentUser.name}`
                  : `Namaste, ${currentUser.name}`
                : copy.welcomeTitle}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">{copy.welcomeSub}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('tracking')}
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary p-gutter-md flex flex-col items-center text-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                receipt_long
              </span>
              <span className="font-label text-label-lg text-light-on-surface">My Orders</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('cart')}
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary p-gutter-md flex flex-col items-center text-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                shopping_basket
              </span>
              <span className="font-label text-label-lg text-light-on-surface">My Cart</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('chat')}
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary p-gutter-md flex flex-col items-center text-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                chat
              </span>
              <span className="font-label text-label-lg text-light-on-surface">Store Chat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isLoggedIn) logout();
                navigate('login');
              }}
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary p-gutter-md flex flex-col items-center text-center gap-gutter-xs transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                {isLoggedIn ? 'logout' : 'account_circle'}
              </span>
              <span className="font-label text-label-lg text-light-on-surface">
                {isLoggedIn ? 'Switch / Logout' : 'Login'}
              </span>
            </button>
          </div>
        </section>

        {/* Active Delivery Tracking Summary */}
        <section
          aria-labelledby="active-delivery-heading"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <h2 id="active-delivery-heading" className="font-headline text-headline-md text-light-on-surface">
                Active Delivery
              </h2>
              <span className="px-3 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-md">
                {activeOrder.id}
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
              {activeOrder.status} • {activeOrder.status === 'Delivered' ? 'Completed' : 'Arriving ~10:30 AM'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-center">
            <div className="md:col-span-2 flex flex-col gap-gutter-sm">
              <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
                <div className="h-full bg-light-primary rounded-full transition-all duration-300" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="flex justify-between font-label text-label-md text-light-on-surface-variant">
                <span>Placed</span>
                <span>Packed</span>
                <span>Picked Up</span>
                <span className="text-light-primary">{activeOrder.status}</span>
                <span>Delivered</span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {activeOrder.itemsSummary} • Total{' '}
                <strong className="text-light-on-surface tabular-nums">₹{activeOrder.total}</strong> (
                {activeOrder.payment}) • Delivery Boy:{' '}
                <strong className="text-light-on-surface">
                  {activeOrder.deliveryBoy} ({activeOrder.deliveryBoyPhone || '+91 98480 12345'})
                </strong>
              </p>
            </div>

            <div className="flex md:justify-end">
              <button
                type="button"
                onClick={() => navigate('tracking')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  local_shipping
                </span>
                <span className="font-label text-label-lg">Track Live Status</span>
              </button>
            </div>
          </div>
        </section>

        {/* Buy Again & Recommended Essentials */}
        <section aria-labelledby="recommended-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 id="recommended-heading" className="font-headline text-headline-md text-light-on-surface">
                Buy Again &amp; Recommended Essentials
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Quickly reorder your household staples for Chegunta delivery
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Browse All Categories
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {RECOMMENDED_IDS.map((id, index) => {
              const p = products.find((prod) => prod.id === id);
              if (!p) return null;
              return (
                <article
                  key={p.id}
                  className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="aspect-square rounded-md bg-light-surface-container-low overflow-hidden">
                      <ResilientImage src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {p.brand} • {p.unit}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {language === 'te' ? p.teName : p.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-gutter-xs">
                    <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                      ₹{p.price}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(p.id, 1);
                        navigate('cart');
                      }}
                      className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      {index < 2 ? 'Reorder' : 'Add to Cart'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
