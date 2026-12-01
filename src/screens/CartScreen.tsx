import { ResilientImage } from '../components/ResilientImage';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { I18N } from '../data/storeData';

const QUICK_ADD_IDS = ['p3', 'p5', 'p7', 'p4'];

export function CartScreen() {
  const {
    language,
    selectedVillage,
    products,
    cart,
    cartTotals,
    addToCart,
    updateCartItem,
    removeCartItem,
    navigate,
  } = useStore();

  const copy = I18N[language];
  const unlockedFree = cartTotals.subtotal >= 499;
  const neededForFree = Math.max(0, 499 - cartTotals.subtotal);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="freeDelivery" />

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
                {copy.tagline}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <span className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface">
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                location_on
              </span>
              <span className="font-label text-label-md">{selectedVillage}</span>
            </span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person
              </span>
              <span className="font-label text-label-lg">{copy.loginBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Cart Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-section">
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {copy.cartHeading}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {cartTotals.totalCount} item{cartTotals.totalCount === 1 ? '' : 's'} in your basket •{' '}
                {selectedVillage} delivery
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg whitespace-nowrap">{copy.continueBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              {cart.length === 0 ? (
                <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                  <span
                    className="material-symbols-outlined text-display-lg text-light-on-surface-variant"
                    aria-hidden="true"
                  >
                    shopping_cart
                  </span>
                  <p className="font-title text-title-lg text-light-on-surface">Your cart is empty</p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Add groceries from the quick-add list below or return to the store.
                  </p>
                </div>
              ) : (
                cart.map((item) => {
                  const p = products.find((prod) => prod.id === item.id);
                  if (!p) return null;
                  const itemSub = p.price * item.qty;
                  return (
                    <article
                      key={p.id}
                      className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                    >
                      <div className="flex items-center gap-gutter-md">
                        <ResilientImage
                          src={p.image}
                          alt={p.name}
                          className="w-20 h-20 rounded-md object-cover bg-light-surface-container-low shrink-0"
                        />
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-label-md text-light-on-surface-variant">
                            {p.brand} • {p.unit}
                          </span>
                          <h3 className="font-title text-title-md text-light-on-surface">
                            {language === 'te' ? p.teName : p.name}
                          </h3>
                          <div className="flex items-baseline gap-2">
                            <span className="font-title text-title-md text-light-on-surface tabular-nums">
                              ₹{p.price}
                            </span>
                            <span className="font-body text-body-md text-light-on-surface-variant line-through tabular-nums">
                              ₹{p.mrp}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-gutter-lg">
                        <div className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-low">
                          <button
                            type="button"
                            onClick={() => updateCartItem(p.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center font-label text-label-lg hover:text-light-primary"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-label text-label-md tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartItem(p.id, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center font-label text-label-lg hover:text-light-primary"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-20">
                          <p className="font-label text-label-md text-light-on-surface-variant">Subtotal</p>
                          <p className="font-title text-title-lg text-light-on-surface tabular-nums">
                            ₹{itemSub}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeCartItem(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="p-2 rounded-full text-light-error hover:bg-light-error-container transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            delete
                          </span>
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Bill Details Sidebar */}
            <aside className="lg:col-span-4 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">{copy.billTitle}</h2>

              <div
                className={`p-gutter-sm rounded-md flex items-center gap-gutter-xs ${
                  unlockedFree
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {unlockedFree ? 'verified' : 'local_shipping'}
                </span>
                <span className="font-label text-label-md">
                  {unlockedFree
                    ? 'You unlocked FREE village delivery!'
                    : `Add ₹${neededForFree} more for FREE delivery.`}
                </span>
              </div>

              <div className="flex flex-col gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Items Subtotal</span>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">
                    ₹{cartTotals.subtotal}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Total MRP Savings
                  </span>
                  <span className="font-label text-label-md text-success tabular-nums">
                    -₹{cartTotals.savings}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">Delivery Charge</span>
                  <span className="font-label text-label-md text-success tabular-nums">
                    {cartTotals.deliveryFee === 0 ? 'FREE' : `₹${cartTotals.deliveryFee}`}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-title text-title-lg text-light-on-surface">Total Amount</span>
                  <span className="font-title text-title-lg text-light-primary tabular-nums">
                    ₹{cartTotals.total}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">{copy.proceedBtn}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change font-label text-label-lg"
                >
                  {copy.continueBtn}
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* Quick Add Essentials */}
        <section aria-labelledby="quick-add-heading" className="flex flex-col gap-gutter-md">
          <h2 id="quick-add-heading" className="font-headline text-headline-md text-light-on-surface">
            {copy.quickAddTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {QUICK_ADD_IDS.map((id) => {
              const p = products.find((prod) => prod.id === id);
              if (!p) return null;
              return (
                <div
                  key={p.id}
                  className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex items-center gap-gutter-sm justify-between"
                >
                  <ResilientImage
                    src={p.image}
                    alt={p.name}
                    className="w-14 h-14 rounded-md object-cover bg-light-surface-container-low shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-title-md text-light-on-surface truncate">
                      {language === 'te' ? p.teName : p.name}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {p.unit} • ₹{p.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(p.id, 1)}
                    className="px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-primary hover:text-light-on-primary font-label text-label-md transition-colors duration-state-change shrink-0"
                  >
                    + Add
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant mt-auto">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Nagaa General Store • Chegunta Village, Telangana
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Home Delivery Available Only in Our Village
          </span>
        </div>
      </footer>
    </div>
  );
}
