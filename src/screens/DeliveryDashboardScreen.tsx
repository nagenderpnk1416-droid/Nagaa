import { useState } from 'react';
import { DeliveryCollectionSummary } from '../components/DeliveryCollectionSummary';
import { useStore } from '../context/StoreContext';

export function DeliveryDashboardScreen() {
  const {
    currentUser,
    isLoggedIn,
    orders,
    deliveryPartners,
    updateOrderStatus,
    setDeliveryOtpOrderId,
    navigate,
  } = useStore();

  const trimmedUser = isLoggedIn && currentUser.name ? currentUser.name.trim() : '';
  const hasOwnOrders =
    Boolean(trimmedUser) &&
    (deliveryPartners.some((dp) => dp.name.toLowerCase() === trimmedUser.toLowerCase()) ||
      orders.some((o) => o.deliveryBoy.toLowerCase() === trimmedUser.toLowerCase()));
  const activePartnerName = hasOwnOrders ? trimmedUser : 'Raju';

  const partnerOrders = orders.filter(
    (o) => o.deliveryBoy.toLowerCase() === activePartnerName.toLowerCase()
  );

  const assignedOrders = orders.filter(
    (o) =>
      o.deliveryBoy.toLowerCase() === activePartnerName.toLowerCase() ||
      o.status === 'Assigned' ||
      o.status === 'Out for Delivery'
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    assignedOrders[1]?.id || assignedOrders[0]?.id || '#NGS-2026-1042'
  );
  const [mapFilter, setMapFilter] = useState<'active' | 'all'>('active');

  const pendingCount = assignedOrders.filter(
    (o) => o.status === 'Assigned' || o.status === 'Picked Up'
  ).length;
  const outCount = assignedOrders.filter((o) => o.status === 'Out for Delivery').length;
  const deliveredCount = assignedOrders.filter((o) => o.status === 'Delivered').length;

  const selectedOrder =
    assignedOrders.find((o) => o.id === selectedOrderId) || assignedOrders[0];

  const visibleOrders =
    mapFilter === 'active'
      ? assignedOrders.filter((o) => o.status !== 'Delivered')
      : assignedOrders;

  const handleTriggerOtpDelivery = (orderId: string) => {
    setDeliveryOtpOrderId(orderId);
    navigate('delivery-otp');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Delivery Partner Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-11 h-11 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                two_wheeler
              </span>
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-light-on-surface">
                NAGAA DELIVERY PARTNER
              </h1>
              <p className="font-body text-label-md text-light-on-surface-variant">
                {isLoggedIn && currentUser.name ? currentUser.name : 'Raju'} • Chegunta Village Route
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
              On Duty
            </span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span>Switch Role</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Delivery Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-page-margin py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Delivery Summary Cards */}
        <section aria-label="Delivery summary" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">Assigned Today</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {assignedOrders.length}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">Pending Pickup</span>
            <span className="font-headline text-headline-lg text-warning tabular-nums">
              {pendingCount}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Out for Delivery
            </span>
            <span className="font-headline text-headline-lg text-light-primary tabular-nums">
              {outCount}
            </span>
          </article>
          <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant">Delivered</span>
            <span className="font-headline text-headline-lg text-success tabular-nums">
              {deliveredCount}
            </span>
          </article>
        </section>

        {/* Delivery Boy Daily Cash, Online & Total Collection */}
        <DeliveryCollectionSummary
          orders={partnerOrders}
          title="Daily Cash, Online & Total Collection"
          subtitle="Track daily Cash (COD), Online (UPI), buy product amount, and delivery charges with date filters"
        />

        {/* Assigned Today Task List + Interactive Route Map */}
        <section aria-labelledby="assigned-heading" className="flex flex-col gap-gutter-md">
          <div>
            <h2
              id="assigned-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface"
            >
              Assigned Today &amp; Route Map
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Select an order or tap a map pin to view the Chegunta delivery route
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Task List */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              {assignedOrders.map((o) => {
                const isSelected = o.id === selectedOrder?.id;
                const badgeClass =
                  o.status === 'Delivered'
                    ? 'bg-success-container text-on-success-container'
                    : o.status === 'Out for Delivery'
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-warning-container text-on-warning-container';

                return (
                  <article
                    key={o.id}
                    onClick={() => setSelectedOrderId(o.id)}
                    className={`cursor-pointer rounded-xl bg-light-surface-container-lowest border-2 p-gutter-lg flex flex-col gap-gutter-md transition-colors duration-state-change ${
                      isSelected
                        ? 'border-light-primary shadow-sm'
                        : 'border-light-outline-variant hover:border-light-primary/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-mono text-mono-md text-light-primary bg-light-surface-container-low px-3 py-1 rounded-full">
                          {o.id}
                        </span>
                        <span className={`px-3 py-1 rounded-full ${badgeClass} font-label text-label-md`}>
                          {o.status}
                        </span>
                        <span className="font-mono text-mono-md text-light-on-surface-variant">
                          {o.distance} • {o.orderDate}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-title text-title-lg text-light-on-surface tabular-nums">
                          ₹{o.total}
                        </span>
                        <span className="block font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                          Product ₹{o.subtotal} + Delivery ₹{o.deliveryFee}
                        </span>
                        <span className="block font-mono text-label-sm text-light-primary tabular-nums">
                          Fee Split: App ₹{(Math.round(o.deliveryFee * 50) / 100).toLocaleString('en-IN')} • Your 50% ₹
                          {(Math.round((o.deliveryFee - Math.round(o.deliveryFee * 50) / 100) * 100) / 100).toLocaleString('en-IN')}
                        </span>
                        <span className="block font-label text-label-md text-light-on-surface-variant">
                          {o.payment}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="flex flex-col gap-1">
                        <span className="font-title text-title-md text-light-on-surface">
                          {o.customer}
                        </span>
                        <span className="font-mono text-mono-md text-light-primary">{o.mobile}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          {o.itemsSummary}
                        </span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-md text-light-on-surface-variant">
                          Delivery Address
                        </span>
                        <span className="font-body text-body-md text-light-on-surface">{o.address}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Landmark: {o.landmark}
                        </span>
                      </div>
                    </div>

                    <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateOrderStatus(o.id, 'Picked Up');
                          setSelectedOrderId(o.id);
                        }}
                        className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                          o.status === 'Picked Up'
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                        }`}
                      >
                        Picked Up
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateOrderStatus(o.id, 'Out for Delivery');
                          setSelectedOrderId(o.id);
                        }}
                        className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                          o.status === 'Out for Delivery'
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                        }`}
                      >
                        Out for Delivery
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTriggerOtpDelivery(o.id);
                        }}
                        className={`px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change ${
                          o.status === 'Delivered'
                            ? 'bg-success text-on-success'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        {o.status === 'Delivered' ? 'Delivered' : 'Confirm Delivery (OTP)'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Right: Interactive Route Map */}
            <aside
              aria-label="Interactive delivery route map"
              className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    map
                  </span>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Chegunta Route Map
                  </h3>
                </div>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setMapFilter('active')}
                    className={`px-3 py-1 rounded-full font-label text-label-md transition-colors duration-state-change ${
                      mapFilter === 'active'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFilter('all')}
                    className={`px-3 py-1 rounded-full font-label text-label-md transition-colors duration-state-change ${
                      mapFilter === 'all'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    All
                  </button>
                </div>
              </div>

              {/* Interactive SVG + Pin Map Canvas */}
              <div className="relative w-full h-80 rounded-lg bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
                <svg viewBox="0 0 400 320" className="w-full h-full" aria-hidden="true">
                  <rect x="0" y="0" width="400" height="320" fill="#F0F5EC" />
                  <rect x="24" y="24" width="110" height="72" rx="10" fill="#E4EAE1" />
                  <rect x="160" y="24" width="110" height="72" rx="10" fill="#E4EAE1" />
                  <rect x="292" y="24" width="84" height="110" rx="10" fill="#E4EAE1" />
                  <rect x="24" y="128" width="110" height="84" rx="10" fill="#E4EAE1" />
                  <rect x="160" y="128" width="110" height="84" rx="10" fill="#E4EAE1" />
                  <rect x="24" y="236" width="170" height="62" rx="10" fill="#E4EAE1" />
                  <rect x="220" y="236" width="156" height="62" rx="10" fill="#E4EAE1" />

                  <path d="M 0 112 L 400 112" stroke="#FFFFFF" strokeWidth="10" fill="none" />
                  <path d="M 148 0 L 148 320" stroke="#FFFFFF" strokeWidth="10" fill="none" />
                  <path d="M 280 0 L 280 320" stroke="#FFFFFF" strokeWidth="8" fill="none" />
                  <path d="M 0 224 L 400 224" stroke="#FFFFFF" strokeWidth="8" fill="none" />

                  <text x="16" y="106" fontSize="10" fill="#3F493F" fontFamily="Instrument Sans, sans-serif">
                    Main Road (Chegunta)
                  </text>
                  <text x="156" y="218" fontSize="10" fill="#3F493F" fontFamily="Instrument Sans, sans-serif">
                    Hanuman Temple Rd
                  </text>

                  {selectedOrder && (
                    <path
                      d={selectedOrder.routeD}
                      stroke="#00652C"
                      strokeWidth="3.5"
                      strokeDasharray="6 4"
                      fill="none"
                    />
                  )}
                </svg>

                {/* Store Origin Pin */}
                <div
                  style={{ left: '20%', top: '35%', transform: 'translate(-50%, -50%)' }}
                  className="absolute flex flex-col items-center pointer-events-none"
                >
                  <div className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary border-2 border-light-surface-container-lowest shadow-sm flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      storefront
                    </span>
                  </div>
                  <span className="mt-0.5 px-2 py-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-md text-light-on-surface whitespace-nowrap shadow-sm">
                    Nagaa Store
                  </span>
                </div>

                {/* Dynamic Customer Pins */}
                <div className="absolute inset-0">
                  {visibleOrders.map((o) => {
                    const isSelected = o.id === selectedOrder?.id;
                    const pinColor =
                      o.status === 'Delivered'
                        ? 'bg-success text-on-success'
                        : isSelected
                          ? 'bg-light-tertiary text-light-on-tertiary ring-4 ring-light-primary/30'
                          : 'bg-light-surface-container-lowest text-light-primary border-2 border-light-primary';

                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedOrderId(o.id)}
                        style={{
                          left: `${o.pinX}%`,
                          top: `${o.pinY}%`,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute flex flex-col items-center group focus:outline-none"
                        aria-label={`Select order ${o.id} for ${o.customer}`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full ${pinColor} shadow-sm flex items-center justify-center transition-transform duration-state-change group-hover:scale-110`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            location_on
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 px-2 py-0.5 rounded-full font-label text-label-md whitespace-nowrap shadow-sm ${
                            isSelected
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                          }`}
                        >
                          {o.customer.split(' ')[0]} • {o.distance}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Stop Details Card */}
              {selectedOrder && (
                <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-light-primary">
                      {selectedOrder.id} • {selectedOrder.distance}
                    </span>
                    <span className="font-title text-title-md text-light-on-surface tabular-nums">
                      ₹{selectedOrder.total}
                    </span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {selectedOrder.customer} ({selectedOrder.mobile})
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {selectedOrder.address} — {selectedOrder.landmark}
                  </p>
                </div>
              )}
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
