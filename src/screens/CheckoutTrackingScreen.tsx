import { useEffect, useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { TopBanner } from '../components/TopBanner';
import { useStore } from '../context/StoreContext';
import { I18N, TRACKING_STEPS_META } from '../data/storeData';

const VALID_PINCODE = '502255';
const MAX_RADIUS_KM = 4.0;
const OUTSIDE_TOWNS = [
  'hyderabad',
  'secunderabad',
  'medak',
  'siddipet',
  'gajwel',
  'toopran',
  'sangareddy',
  'moinabad',
];

interface CheckoutTrackingScreenProps {
  initialView?: 'checkout' | 'tracking';
}

export function CheckoutTrackingScreen({ initialView = 'checkout' }: CheckoutTrackingScreenProps) {
  const {
    language,
    currentUser,
    isLoggedIn,
    products,
    cart,
    cartTotals,
    orders,
    activeTrackingOrderId,
    placeCustomerOrder,
    advanceTrackingStep,
    navigate,
  } = useStore();

  const copy = I18N[language];
  const [view, setView] = useState<'checkout' | 'tracking'>(initialView);

  // Checkout form state
  const [custName, setCustName] = useState(() => (isLoggedIn && currentUser.name ? currentUser.name : ''));
  const [custMobile, setCustMobile] = useState(() => (isLoggedIn && currentUser.phone ? currentUser.phone : ''));
  const [custVillage, setCustVillage] = useState('Chegunta Village');
  const [custPincode, setCustPincode] = useState('502255');
  const [custLandmark, setCustLandmark] = useState('Near Hanuman Temple, Ward 4');
  const [custAddress, setCustAddress] = useState('H.No 4-112, Main Road, Chegunta Village');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'Online Payment (UPI)'>(
    'Cash on Delivery'
  );

  useEffect(() => {
    if (isLoggedIn) {
      if (currentUser.name) setCustName(currentUser.name);
      if (currentUser.phone) setCustMobile(currentUser.phone);
    }
  }, [isLoggedIn, currentUser.name, currentUser.phone]);

  // Dynamic distance & radius validation matching Stitch logic
  const locationCheck = useMemo(() => {
    const combined = `${custAddress} ${custLandmark}`.toLowerCase();
    const mentionsOutsideTown = OUTSIDE_TOWNS.some((t) => combined.includes(t));

    let distanceKm = 1.2;
    if (custVillage === 'Chegunta Mandal') {
      distanceKm = 3.4;
    } else if (combined.includes('bus stand') || combined.includes('ward 1')) {
      distanceKm = 0.6;
    } else if (
      combined.includes('main road') ||
      combined.includes('hanuman temple') ||
      combined.includes('ward 4')
    ) {
      distanceKm = 1.2;
    } else if (
      combined.includes('5 km') ||
      combined.includes('6 km') ||
      combined.includes('10 km') ||
      mentionsOutsideTown
    ) {
      distanceKm = 6.5;
    } else {
      let hash = 0;
      const trimmed = combined.trim();
      for (let i = 0; i < trimmed.length; i++) {
        hash = (hash * 31 + trimmed.charCodeAt(i)) % 35;
      }
      distanceKm = Number((0.5 + hash * 0.1).toFixed(1));
    }

    const pinValid = custPincode.trim() === VALID_PINCODE;
    const villageValid = custVillage !== 'Outside';
    const radiusValid = distanceKm <= MAX_RADIUS_KM;
    const isValid = pinValid && villageValid && radiusValid && !mentionsOutsideTown;

    const fee = distanceKm <= 1.0 ? 15 : distanceKm <= 2.5 ? 25 : 35;
    return { distanceKm, fee, isValid, radiusValid };
  }, [custVillage, custPincode, custAddress, custLandmark]);

  const checkoutItems = useMemo(() => {
    if (cart.length > 0) {
      return cart
        .map((c) => {
          const p = products.find((prod) => prod.id === c.id);
          if (!p) return null;
          return { ...p, qty: c.qty };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);
    }
    return [
      products[0] ? { ...products[0], qty: 1 } : null,
      products[1] ? { ...products[1], qty: 1 } : null,
      products[5] ? { ...products[5], qty: 2 } : null,
    ].filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, products]);

  const itemsSubtotal = cart.length > 0 ? cartTotals.subtotal : 545;
  const itemsCount = cart.length > 0 ? cartTotals.totalCount : 4;
  const totalPayable = itemsSubtotal + locationCheck.fee;

  const activeOrder =
    orders.find((o) => o.id === activeTrackingOrderId) ||
    orders.find((o) => o.id === '#NGS-2026-1042') ||
    orders[0];

  const handlePlaceOrder = () => {
    if (!locationCheck.isValid) return;
    placeCustomerOrder({
      name: custName,
      mobile: custMobile,
      village: custVillage,
      pincode: custPincode,
      landmark: custLandmark,
      address: custAddress,
      payment: paymentMethod,
      distanceKm: locationCheck.distanceKm,
      deliveryFee: locationCheck.fee,
    });
    setView('tracking');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopBanner variant="chegunta" rightHint="distanceDelivery" />

      {/* Contextual Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">{copy.backStore}</span>
            </button>

            <div className="flex items-center gap-gutter-sm">
              <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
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
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Checkout and tracking views"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              role="tab"
              type="button"
              aria-selected={view === 'checkout'}
              onClick={() => setView('checkout')}
              className={`px-4 py-1.5 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                view === 'checkout'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {copy.tabCheckout}
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={view === 'tracking'}
              onClick={() => setView('tracking')}
              className={`px-4 py-1.5 rounded-full font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                view === 'tracking'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {copy.tabTracking}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl">
        {view === 'checkout' ? (
          <section aria-labelledby="checkout-heading" className="flex flex-col gap-gutter-lg">
            <div>
              <h1 id="checkout-heading" className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                {copy.checkoutTitle}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">{copy.checkoutSub}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              {/* Left Column: Customer Details + Payment */}
              <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
                {/* Delivery Details Card */}
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {copy.deliveryDetailsTitle}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                      Chegunta Mandal • 3–4 km radius
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">Full Name</span>
                      <input
                        type="text"
                        required
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">Mobile Number</span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        value={custMobile}
                        onChange={(e) => setCustMobile(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">Village</span>
                      <select
                        value={custVillage}
                        onChange={(e) => setCustVillage(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      >
                        <option value="Chegunta Village">Chegunta Village (PIN 502255)</option>
                        <option value="Outside">Outside Service Area</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">Pin Code</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={custPincode}
                        onChange={(e) => setCustPincode(e.target.value)}
                        placeholder="502255"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-light-on-surface">Landmark</span>
                      <input
                        type="text"
                        value={custLandmark}
                        onChange={(e) => setCustLandmark(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">
                      House No. / Street Delivery Address
                    </span>
                    <textarea
                      rows={2}
                      value={custAddress}
                      onChange={(e) => setCustAddress(e.target.value)}
                      placeholder="Type your street, ward, or landmark to validate service area..."
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </label>

                  {/* Dynamic Distance & Fee Breakdown */}
                  <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                        distance
                      </span>
                      <div>
                        <p className="font-label text-label-md text-light-on-surface">
                          Distance from Store:{' '}
                          <span className="font-mono text-mono-md text-light-primary">
                            {locationCheck.isValid
                              ? `${locationCheck.distanceKm.toFixed(1)} km`
                              : !locationCheck.radiusValid
                                ? `${locationCheck.distanceKm.toFixed(1)} km (> 4 km)`
                                : 'Outside Service Area'}
                          </span>
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          ₹15 (0–1 km) • ₹25 (1–2.5 km) • ₹35 (2.5–4 km)
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md tabular-nums">
                      {locationCheck.isValid ? `Delivery Fee: ₹${locationCheck.fee}` : 'Not available'}
                    </span>
                  </div>

                  {/* Service Area Verification Alert */}
                  {locationCheck.isValid ? (
                    <div className="p-gutter-md rounded-md bg-success-container text-on-success-container flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined" aria-hidden="true">
                        check_circle
                      </span>
                      <span className="font-label text-label-lg">{copy.areaOkText}</span>
                    </div>
                  ) : (
                    <div
                      className="p-gutter-md rounded-md bg-light-error-container text-light-on-error-container flex items-start gap-gutter-sm"
                      role="alert"
                    >
                      <span className="material-symbols-outlined shrink-0" aria-hidden="true">
                        block
                      </span>
                      <div className="flex flex-col">
                        <span className="font-title text-title-md">{copy.areaBlockedTitle}</span>
                        <span className="font-body text-body-md">{copy.areaBlockedText}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Method Card */}
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {copy.paymentTitle}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    <label
                      className={`cursor-pointer rounded-lg p-gutter-md flex items-start gap-gutter-sm ${
                        paymentMethod === 'Cash on Delivery'
                          ? 'border-2 border-light-primary bg-light-surface-container-low'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment-method"
                        value="Cash on Delivery"
                        checked={paymentMethod === 'Cash on Delivery'}
                        onChange={() => setPaymentMethod('Cash on Delivery')}
                        className="mt-1 text-light-primary focus:ring-light-primary"
                      />
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-light-on-surface">
                          Cash on Delivery
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Pay cash or UPI to the delivery boy at your door.
                        </span>
                      </div>
                    </label>

                    <label
                      className={`cursor-pointer rounded-lg p-gutter-md flex items-start gap-gutter-sm ${
                        paymentMethod === 'Online Payment (UPI)'
                          ? 'border-2 border-light-primary bg-light-surface-container-low'
                          : 'border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment-method"
                        value="Online Payment (UPI)"
                        checked={paymentMethod === 'Online Payment (UPI)'}
                        onChange={() => setPaymentMethod('Online Payment (UPI)')}
                        className="mt-1 text-light-primary focus:ring-light-primary"
                      />
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-light-on-surface">
                          Online Payment (UPI)
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          PhonePe, Google Pay, or Paytm instant checkout.
                        </span>
                      </div>
                    </label>
                  </div>

                  {paymentMethod === 'Online Payment (UPI)' && (
                    <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-light-primary text-headline-md"
                          aria-hidden="true"
                        >
                          qr_code_2
                        </span>
                        <div>
                          <p className="font-title text-title-md text-light-on-surface">
                            UPI ID: nagaastore@ybl
                          </p>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            Instant confirmation on order placement.
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                        UPI Ready
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Order Summary */}
              <aside className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {copy.summaryTitle}
                </h2>

                <div className="flex flex-col gap-gutter-sm divide-y divide-light-outline-variant">
                  {checkoutItems.map((item) => (
                    <div key={item.id} className="pt-gutter-sm first:pt-gutter-xs flex items-center gap-gutter-sm">
                      <ResilientImage
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-md object-cover bg-light-surface-container-low shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-md text-light-on-surface truncate">
                          {language === 'te' ? item.teName : item.name}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {item.unit} • Qty {item.qty}
                        </p>
                      </div>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      Items Subtotal ({itemsCount} items)
                    </span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      ₹{itemsSubtotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      Delivery Charge (
                      <span className="font-mono text-mono-md">
                        {locationCheck.distanceKm.toFixed(1)} km
                      </span>
                      )
                    </span>
                    <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                      ₹{locationCheck.fee}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-title text-title-lg text-light-on-surface">Total Payable</span>
                    <span className="font-title text-title-lg text-light-primary tabular-nums">
                      ₹{totalPayable}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!locationCheck.isValid}
                  onClick={handlePlaceOrder}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full transition-colors duration-state-change ${
                    locationCheck.isValid
                      ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      : 'bg-light-surface-container-highest text-light-on-surface-variant cursor-not-allowed'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shopping_bag
                  </span>
                  <span className="font-label text-label-lg tabular-nums">
                    {copy.placeOrderBtn} • ₹{totalPayable}
                  </span>
                </button>
              </aside>
            </div>
          </section>
        ) : (
          <section aria-labelledby="tracking-heading" className="flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <div className="flex items-center gap-gutter-sm">
                  <h1
                    id="tracking-heading"
                    className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface"
                  >
                    {copy.trackingTitle}
                  </h1>
                  <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-md">
                    {activeOrder.id}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Live status updates from Nagaa General Store to your doorstep
                </p>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('chat')}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                    chat
                  </span>
                  <span className="font-label text-label-lg">Message Store</span>
                </button>

                <button
                  type="button"
                  onClick={() => advanceTrackingStep(activeOrder.id)}
                  className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    fast_forward
                  </span>
                  <span className="font-label text-label-lg">Preview Next Status</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
              {/* 7-Step Visual Progress Tracker */}
              <div className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Delivery Progress
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                    {TRACKING_STEPS_META[activeOrder.activeStepIndex]?.label || activeOrder.status}
                  </span>
                </div>

                <ol className="flex flex-col gap-gutter-md pt-gutter-xs">
                  {TRACKING_STEPS_META.map((step, idx) => {
                    const done = idx < activeOrder.activeStepIndex;
                    const current = idx === activeOrder.activeStepIndex;
                    return (
                      <li key={step.label} className="flex items-start gap-gutter-md">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              done || current
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              {done ? 'check' : current ? 'local_shipping' : 'radio_button_unchecked'}
                            </span>
                          </div>
                          {idx < TRACKING_STEPS_META.length - 1 && (
                            <div
                              className={`w-0.5 h-6 mt-1 ${
                                done ? 'bg-light-primary' : 'bg-light-outline-variant'
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex-1 pb-gutter-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-title text-title-md ${
                                done || current ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                              }`}
                            >
                              {language === 'te' ? step.teLabel : step.label}
                            </span>
                            <span className="font-mono text-mono-md text-light-on-surface-variant">
                              {idx <= activeOrder.activeStepIndex
                                ? step.time === 'Pending'
                                  ? 'Just now'
                                  : step.time
                                : 'Pending'}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-light-on-surface-variant">{step.desc}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Order Details Card */}
              <aside className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">Order Details</h2>

                <div className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">Order ID</span>
                    <span className="font-mono text-mono-md text-light-on-surface">{activeOrder.id}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Payment Method
                    </span>
                    <span className="font-label text-label-md text-light-on-surface">
                      {activeOrder.payment}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Delivery Boy
                    </span>
                    <span className="font-label text-label-md text-light-primary">
                      {activeOrder.deliveryBoy} • {activeOrder.deliveryBoyPhone || '+91 98480 12345'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Delivery Address
                  </span>
                  <p className="font-body text-body-md text-light-on-surface">
                    {isLoggedIn && currentUser.name && activeOrder.customer === 'Chegunta Customer'
                      ? currentUser.name
                      : activeOrder.customer}{' '}
                    ({isLoggedIn && currentUser.phone && activeOrder.customer === 'Chegunta Customer'
                      ? currentUser.phone
                      : activeOrder.mobile})
                    <br />
                    {activeOrder.address}
                    <br />
                    Landmark: {activeOrder.landmark}
                  </p>
                </div>

                <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Ordered Items
                  </span>
                  {activeOrder.items.map((item) => (
                    <div key={item.productId} className="flex justify-between font-body text-body-md">
                      <span>
                        {item.name} ({item.unit}) × {item.qty}
                      </span>
                      <span className="tabular-nums">₹{item.price * item.qty}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-body text-body-md text-light-on-surface-variant">
                    <span>
                      Delivery Charge (<span className="font-mono text-mono-md">{activeOrder.distance}</span>)
                    </span>
                    <span className="tabular-nums">₹{activeOrder.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-title text-title-md text-light-on-surface">Total Amount</span>
                    <span className="font-title text-title-lg text-light-primary tabular-nums">
                      ₹{activeOrder.total}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}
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
