import React, { useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';

export function DeliveryOtpScreen() {
  const {
    orders,
    deliveryOtpOrderId,
    updateOrderStatus,
    setLastDeliveredOrderId,
    navigate,
  } = useStore();

  const order =
    orders.find((o) => o.id === deliveryOtpOrderId) ||
    orders.find((o) => o.id === '#NGS-2026-1042') ||
    orders[0];

  const [digits, setDigits] = useState(['', '', '', '']);
  const [error, setError] = useState(false);
  const [resent, setResent] = useState(false);
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError(false);
    if (clean && idx < 3) {
      inputRefs[idx + 1].current?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs[idx - 1].current?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.some((d) => !d)) {
      setError(true);
      return;
    }
    updateOrderStatus(order.id, 'Delivered');
    setLastDeliveredOrderId(order.id);
    navigate('delivery-success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Mobile-Friendly Header */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant shadow-sm">
        <div className="max-w-md mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('delivery')}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-3.5 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-lg">Back</span>
          </button>

          <div className="flex flex-col items-center text-center">
            <h1 className="font-headline text-title-lg text-light-on-surface">Confirm Delivery</h1>
            <span className="font-label text-label-md text-light-on-surface-variant">
              {order.deliveryBoy || 'Raju'} • Chegunta Route
            </span>
          </div>

          <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              two_wheeler
            </span>
          </div>
        </div>
      </header>

      {/* Main OTP Verification Content */}
      <main className="flex-1 max-w-md w-full mx-auto px-gutter-md py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Order Summary Handoff Card */}
        <section
          aria-label="Order summary"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-light-surface-container-low font-mono text-mono-md text-light-primary">
              {order.id}
            </span>
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
              {order.status}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-gutter-xs">
            <div>
              <p className="font-title text-title-md text-light-on-surface">{order.customer}</p>
              <p className="font-mono text-mono-md text-light-primary">+91 {order.mobile}</p>
            </div>
            <div className="text-right">
              <p className="font-title text-title-lg text-light-on-surface tabular-nums">
                ₹{order.total}
              </p>
              <p className="font-label text-label-md text-light-on-surface-variant">{order.payment}</p>
            </div>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant border-t border-light-outline-variant pt-gutter-sm">
            {order.address} — {order.landmark}
          </p>
        </section>

        {/* 4-Digit OTP Verification Card */}
        <section
          aria-labelledby="otp-heading"
          className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col items-center text-center gap-gutter-md"
        >
          <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              verified_user
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h2 id="otp-heading" className="font-headline text-headline-lg-mobile text-light-on-surface">
              Enter Customer OTP
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Ask {order.customer} for the 4-digit delivery code sent to +91 {order.mobile}.
            </p>
          </div>

          <form onSubmit={handleVerify} className="w-full flex flex-col gap-gutter-md">
            <div className="grid grid-cols-4 gap-gutter-sm" role="group" aria-label="4-digit delivery OTP">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={inputRefs[idx]}
                  type="password"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  aria-label={`OTP digit ${idx + 1}`}
                  className="w-full h-14 text-center rounded-md border border-light-outline-variant bg-light-surface-container-low font-mono text-headline-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              ))}
            </div>

            {error && (
              <div
                className="p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container font-label text-label-md"
                role="alert"
              >
                Please enter all 4 digits of the customer&apos;s OTP.
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                check_circle
              </span>
              <span className="font-label text-label-lg">Verify &amp; Confirm</span>
            </button>
          </form>

          <div className="w-full pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-body text-body-md text-light-on-surface-variant">
              {resent ? 'New 4-digit OTP sent to customer!' : "Didn't receive code?"}
            </span>
            <button
              type="button"
              onClick={() => setResent(true)}
              className="font-label text-label-lg text-light-primary hover:underline"
            >
              Resend OTP
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
