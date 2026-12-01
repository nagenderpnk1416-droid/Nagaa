import { useStore } from '../context/StoreContext';

export function DeliverySuccessScreen() {
  const { orders, lastDeliveredOrderId, navigate } = useStore();

  const order =
    orders.find((o) => o.id === lastDeliveredOrderId) ||
    orders.find((o) => o.id === '#NGS-2026-1042') ||
    orders[0];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Compact Mobile Brand Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-md mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                two_wheeler
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface">Nagaa Delivery</span>
              <span className="font-label text-label-md text-light-on-surface-variant">
                {order.deliveryBoy || 'Raju'} • Chegunta Route
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
            Completed
          </span>
        </div>
      </header>

      {/* Main Delivery Successful Content */}
      <main className="flex-1 max-w-md w-full mx-auto px-gutter-md py-gutter-xl flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-lg">
          {/* Hero Confirmation Block */}
          <section
            aria-labelledby="success-heading"
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col items-center text-center gap-gutter-md"
          >
            <div className="w-24 h-24 rounded-full bg-success-container flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-success text-on-success flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-display-lg-mobile"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 id="success-heading" className="font-headline text-headline-lg-mobile text-light-on-surface text-balance">
                Delivery Successful
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
                The order has been delivered and confirmed with the customer. Thank you for completing this drop on time.
              </p>
            </div>
          </section>

          {/* Delivered Order Summary Card */}
          <section
            aria-label="Delivered order summary"
            className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
              <span className="font-title text-title-md text-light-on-surface">Order Summary</span>
              <span className="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md">
                Delivered
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant">Order ID</span>
                <span className="font-mono text-mono-md text-light-primary">{order.id}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant">Customer Name</span>
                <span className="font-title text-title-md text-light-on-surface">{order.customer}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Payment Collected
                </span>
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  ₹{order.total} • {order.payment.includes('Cash') ? 'Cash' : 'UPI'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface-variant">Location</span>
                <span className="font-body text-body-md text-light-on-surface text-right">
                  {order.village}, {order.landmark}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Primary Return Action */}
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('delivery')}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              dashboard
            </span>
            <span className="font-label text-label-lg">Back to Dashboard</span>
          </button>
        </div>
      </main>
    </div>
  );
}
