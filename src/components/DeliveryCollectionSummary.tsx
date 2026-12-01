import { useMemo, useState } from 'react';
import { DeliveryPartner, Order } from '../types';

type DatePreset = 'all' | 'today' | 'yesterday' | 'last7' | 'custom';
type PaymentModeFilter = 'all' | 'cash' | 'online';
type ChartViewMode = 'payment' | 'cost';

interface DeliveryCollectionSummaryProps {
  orders: Order[];
  title?: string;
  subtitle?: string;
  deliveryPartners?: DeliveryPartner[];
  allowPartnerFilter?: boolean;
  defaultPartner?: string;
  defaultDatePreset?: Exclude<DatePreset, 'custom'>;
}

function getIsoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-CA');
}

function formatDisplayDate(isoDate: string, todayIso: string, yesterdayIso: string): string {
  if (isoDate === todayIso) return 'Today';
  if (isoDate === yesterdayIso) return 'Yesterday';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
}

function isCashPayment(payment: string): boolean {
  const lower = payment.toLowerCase();
  return lower.includes('cash') || lower.includes('cod');
}

function formatRupees(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function DeliveryCollectionSummary({
  orders,
  title = 'Daily Cash & Online Collection',
  subtitle = 'Track daily Cash (COD), Online (UPI), product amount, delivery charges, and total collection',
  deliveryPartners = [],
  allowPartnerFilter = false,
  defaultPartner = 'All',
  defaultDatePreset = 'all',
}: DeliveryCollectionSummaryProps) {
  const todayIso = useMemo(() => getIsoDaysAgo(0), []);
  const yesterdayIso = useMemo(() => getIsoDaysAgo(1), []);
  const sevenDaysAgoIso = useMemo(() => getIsoDaysAgo(6), []);

  const initialDates = useMemo(() => {
    if (defaultDatePreset === 'today') return { from: todayIso, to: todayIso };
    if (defaultDatePreset === 'yesterday') return { from: yesterdayIso, to: yesterdayIso };
    if (defaultDatePreset === 'last7') return { from: sevenDaysAgoIso, to: todayIso };
    return { from: '', to: '' };
  }, [defaultDatePreset, todayIso, yesterdayIso, sevenDaysAgoIso]);

  const [datePreset, setDatePreset] = useState<DatePreset>(defaultDatePreset);
  const [fromDate, setFromDate] = useState<string>(initialDates.from);
  const [toDate, setToDate] = useState<string>(initialDates.to);
  const [partnerFilter, setPartnerFilter] = useState<string>(defaultPartner);
  const [paymentFilter, setPaymentFilter] = useState<PaymentModeFilter>('all');
  const [chartView, setChartView] = useState<ChartViewMode>('payment');
  const [showOrderRows, setShowOrderRows] = useState<boolean>(false);

  const applyPreset = (preset: Exclude<DatePreset, 'custom'>) => {
    setDatePreset(preset);
    if (preset === 'all') {
      setFromDate('');
      setToDate('');
    } else if (preset === 'today') {
      setFromDate(todayIso);
      setToDate(todayIso);
    } else if (preset === 'yesterday') {
      setFromDate(yesterdayIso);
      setToDate(yesterdayIso);
    } else if (preset === 'last7') {
      setFromDate(sevenDaysAgoIso);
      setToDate(todayIso);
    }
  };

  const handleFromDateChange = (val: string) => {
    setFromDate(val);
    setDatePreset(!val && !toDate ? 'all' : 'custom');
  };

  const handleToDateChange = (val: string) => {
    setToDate(val);
    setDatePreset(!fromDate && !val ? 'all' : 'custom');
  };

  const resetFilters = () => {
    setDatePreset('all');
    setFromDate('');
    setToDate('');
    setPartnerFilter(defaultPartner);
    setPaymentFilter('all');
  };

  const partnerScopedOrders = useMemo(() => {
    if (!allowPartnerFilter || partnerFilter === 'All') {
      return orders.filter((o) => o.deliveryBoy !== 'Unassigned');
    }
    return orders.filter(
      (o) => o.deliveryBoy.toLowerCase() === partnerFilter.toLowerCase()
    );
  }, [orders, allowPartnerFilter, partnerFilter]);

  const dateFilteredOrders = useMemo(() => {
    return partnerScopedOrders.filter((o) => {
      if (fromDate && o.orderDate < fromDate) return false;
      if (toDate && o.orderDate > toDate) return false;
      if (paymentFilter === 'cash' && !isCashPayment(o.payment)) return false;
      if (paymentFilter === 'online' && isCashPayment(o.payment)) return false;
      return true;
    });
  }, [partnerScopedOrders, fromDate, toDate, paymentFilter]);

  const deliveredOrders = useMemo(
    () =>
      [...dateFilteredOrders]
        .filter((o) => o.status === 'Delivered')
        .sort((a, b) =>
          a.orderDate === b.orderDate
            ? b.id.localeCompare(a.id)
            : b.orderDate.localeCompare(a.orderDate)
        ),
    [dateFilteredOrders]
  );

  const pendingOrders = useMemo(
    () => dateFilteredOrders.filter((o) => o.status !== 'Delivered'),
    [dateFilteredOrders]
  );

  const productAmount = useMemo(
    () => deliveredOrders.reduce((sum, o) => sum + o.subtotal, 0),
    [deliveredOrders]
  );
  const deliveryCharges = useMemo(
    () => deliveredOrders.reduce((sum, o) => sum + o.deliveryFee, 0),
    [deliveredOrders]
  );
  const appDeliveryShare = useMemo(
    () => Math.round(deliveryCharges * 50) / 100,
    [deliveryCharges]
  );
  const deliveryBoyShare = useMemo(
    () => Math.round((deliveryCharges - appDeliveryShare) * 100) / 100,
    [deliveryCharges, appDeliveryShare]
  );
  const storeSettlementAmount = useMemo(
    () => Math.round((productAmount + appDeliveryShare) * 100) / 100,
    [productAmount, appDeliveryShare]
  );
  const totalAmount = useMemo(
    () => deliveredOrders.reduce((sum, o) => sum + o.total, 0),
    [deliveredOrders]
  );

  const codOrders = useMemo(
    () => deliveredOrders.filter((o) => isCashPayment(o.payment)),
    [deliveredOrders]
  );
  const onlineOrders = useMemo(
    () => deliveredOrders.filter((o) => !isCashPayment(o.payment)),
    [deliveredOrders]
  );

  const codAmount = useMemo(
    () => codOrders.reduce((sum, o) => sum + o.total, 0),
    [codOrders]
  );
  const onlineAmount = useMemo(
    () => onlineOrders.reduce((sum, o) => sum + o.total, 0),
    [onlineOrders]
  );

  const pendingTotal = useMemo(
    () => pendingOrders.reduce((sum, o) => sum + o.total, 0),
    [pendingOrders]
  );

  const codSharePct =
    totalAmount > 0 ? Math.round((codAmount / totalAmount) * 100) : 0;
  const onlineSharePct = totalAmount > 0 ? 100 - codSharePct : 0;

  const productSharePct =
    totalAmount > 0 ? Math.round((productAmount / totalAmount) * 100) : 0;
  const deliverySharePct = totalAmount > 0 ? 100 - productSharePct : 0;

  const dailySeries = useMemo(() => {
    const map = new Map<
      string,
      {
        date: string;
        cash: number;
        online: number;
        product: number;
        delivery: number;
        total: number;
        count: number;
      }
    >();
    for (const o of deliveredOrders) {
      const existing = map.get(o.orderDate) || {
        date: o.orderDate,
        cash: 0,
        online: 0,
        product: 0,
        delivery: 0,
        total: 0,
        count: 0,
      };
      if (isCashPayment(o.payment)) {
        existing.cash += o.total;
      } else {
        existing.online += o.total;
      }
      existing.product += o.subtotal;
      existing.delivery += o.deliveryFee;
      existing.total += o.total;
      existing.count += 1;
      map.set(o.orderDate, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }, [deliveredOrders]);

  const dailyRowsNewestFirst = useMemo(
    () => [...dailySeries].sort((a, b) => b.date.localeCompare(a.date)),
    [dailySeries]
  );

  const maxDailyTotal = useMemo(
    () => Math.max(1, ...dailySeries.map((d) => d.total)),
    [dailySeries]
  );

  const hasActiveFilter =
    datePreset !== 'all' ||
    paymentFilter !== 'all' ||
    (allowPartnerFilter && partnerFilter !== defaultPartner);

  return (
    <section
      aria-label={title}
      className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-lg"
    >
      {/* Header + Filter Controls */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                payments
              </span>
              <span>{title}</span>
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
              {subtitle}
            </p>
          </div>

          {pendingOrders.length > 0 && (
            <div className="px-3 py-1.5 rounded-lg bg-warning-container text-on-warning-container font-label text-label-md tabular-nums">
              Pending Delivery: {pendingOrders.length} orders (₹{pendingTotal.toLocaleString('en-IN')})
            </div>
          )}
        </div>

        {/* Date + Payment Mode + Partner Filter Bar */}
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All Dates' },
                  { id: 'today', label: 'Today' },
                  { id: 'yesterday', label: 'Yesterday' },
                  { id: 'last7', label: 'Last 7 Days' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => applyPreset(btn.id)}
                  className={`px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                    datePreset === btn.id
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
                Payment Mode:
              </span>
              {(
                [
                  { id: 'all', label: 'All (Cash + Online)' },
                  { id: 'cash', label: 'Cash Only' },
                  { id: 'online', label: 'Online (UPI) Only' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setPaymentFilter(mode.id)}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    paymentFilter === mode.id
                      ? 'bg-light-secondary-container text-light-on-secondary-container border border-light-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-gutter-sm">
            {allowPartnerFilter && deliveryPartners.length > 0 && (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Delivery Boy
                </span>
                <select
                  value={partnerFilter}
                  onChange={(e) => setPartnerFilter(e.target.value)}
                  className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 font-body text-body-md text-light-on-surface"
                >
                  <option value="All">All Partners</option>
                  {deliveryPartners.map((dp) => (
                    <option key={dp.id} value={dp.name}>
                      {dp.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                From Date
              </span>
              <input
                type="date"
                value={fromDate}
                max={toDate || todayIso}
                onChange={(e) => handleFromDateChange(e.target.value)}
                className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 font-mono text-mono-md text-light-on-surface"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                To Date
              </span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                max={todayIso}
                onChange={(e) => handleToDateChange(e.target.value)}
                className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-3 py-1.5 font-mono text-mono-md text-light-on-surface"
              />
            </label>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3.5 py-2 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant font-label text-label-md"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Core Collection Metric Cards: Cash | Online | Product + Delivery | Grand Total */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        <article className="rounded-lg bg-warning-container/40 border border-warning/30 p-gutter-md flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-warning-container">
              Cash Collection (COD)
            </span>
            <span className="material-symbols-outlined text-warning text-title-md" aria-hidden="true">
              currency_rupee
            </span>
          </div>
          <span className="font-headline text-headline-lg text-warning tabular-nums">
            ₹{codAmount.toLocaleString('en-IN')}
          </span>
          <span className="font-body text-body-md text-on-warning-container tabular-nums">
            {codOrders.length} {codOrders.length === 1 ? 'order' : 'orders'} • {codSharePct}% of total
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Online Collection (UPI)
            </span>
            <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
              qr_code_2
            </span>
          </div>
          <span className="font-headline text-headline-lg text-light-primary tabular-nums">
            ₹{onlineAmount.toLocaleString('en-IN')}
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
            {onlineOrders.length} {onlineOrders.length === 1 ? 'order' : 'orders'} • {onlineSharePct}% of total
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Product + Delivery Split
            </span>
            <span className="material-symbols-outlined text-light-on-surface-variant text-title-md" aria-hidden="true">
              shopping_bag
            </span>
          </div>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            ₹{productAmount.toLocaleString('en-IN')}
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
            Buy Product ₹{productAmount.toLocaleString('en-IN')} + Delivery ₹{deliveryCharges.toLocaleString('en-IN')}
          </span>
        </article>

        <article className="rounded-lg bg-success-container/60 border border-success/30 p-gutter-md flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-success-container">
              Total Collection (Cash + Online)
            </span>
            <span className="material-symbols-outlined text-success text-title-md" aria-hidden="true">
              account_balance_wallet
            </span>
          </div>
          <span className="font-headline text-headline-lg text-success tabular-nums">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
          <span className="font-body text-body-md text-on-success-container tabular-nums">
            {deliveredOrders.length} delivered {deliveredOrders.length === 1 ? 'order' : 'orders'} across{' '}
            {dailySeries.length} {dailySeries.length === 1 ? 'day' : 'days'}
          </span>
        </article>
      </div>

      {/* Delivery Charges 50% App / 50% Delivery Boy Split Banner */}
      <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-title text-title-md text-light-on-surface flex items-center gap-1.5">
              <span className="material-symbols-outlined text-light-primary text-title-md" aria-hidden="true">
                pie_chart
              </span>
              <span>Delivery Charges Split (50% App + 50% Delivery Boy)</span>
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Total delivery charges ₹{formatRupees(deliveryCharges)} divided equally into 50% App share and 50% Delivery Boy share
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-mono-md tabular-nums">
            50% / 50% Equal Split
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
          <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-3 flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Total Delivery Charges (100%)
            </span>
            <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
              ₹{formatRupees(deliveryCharges)}
            </span>
          </div>

          <div className="rounded-md bg-light-surface-container-lowest border border-light-primary/30 p-3 flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-primary">
              App / Store Share (50%)
            </span>
            <span className="font-headline text-title-lg text-light-primary tabular-nums">
              ₹{formatRupees(appDeliveryShare)}
            </span>
          </div>

          <div className="rounded-md bg-warning-container/30 border border-warning/30 p-3 flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-on-warning-container">
              Delivery Boy Share (50%)
            </span>
            <span className="font-headline text-title-lg text-warning tabular-nums">
              ₹{formatRupees(deliveryBoyShare)}
            </span>
          </div>

          <div className="rounded-md bg-success-container/40 border border-success/30 p-3 flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-on-success-container">
              App Settlement (Product + 50% Fee)
            </span>
            <span className="font-headline text-title-lg text-success tabular-nums">
              ₹{formatRupees(storeSettlementAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      {deliveredOrders.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          {/* Left: Cash vs Online + Product vs Delivery Breakdown Bars */}
          <div className="lg:col-span-5 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Cash vs Online &amp; Charges Split
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Breakdown by payment method and product vs delivery fees
              </p>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {/* Bar 1: Cash (COD) */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-label text-label-md">
                  <span className="text-light-on-surface">Cash Collected (COD)</span>
                  <span className="font-mono text-warning tabular-nums">
                    ₹{codAmount.toLocaleString('en-IN')} ({codSharePct}%)
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-warning transition-all duration-300"
                    style={{
                      width: `${codAmount > 0 ? Math.max(4, codSharePct) : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bar 2: Online (UPI) */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-label text-label-md">
                  <span className="text-light-on-surface">Online Collected (UPI)</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    ₹{onlineAmount.toLocaleString('en-IN')} ({onlineSharePct}%)
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-light-surface-container-high overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-primary transition-all duration-300"
                    style={{
                      width: `${onlineAmount > 0 ? Math.max(4, onlineSharePct) : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Bar 3: Product vs Delivery */}
              <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">
                <div className="flex items-center justify-between font-label text-label-md">
                  <span className="text-light-on-surface">Buy Product vs Delivery Charges</span>
                  <span className="font-mono text-success tabular-nums">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-light-surface-container-high overflow-hidden flex">
                  <div
                    className="h-full bg-success transition-all duration-300"
                    style={{ width: `${productSharePct}%` }}
                    title={`Buy Product: ₹${productAmount.toLocaleString('en-IN')}`}
                  />
                  <div
                    className="h-full bg-light-tertiary transition-all duration-300"
                    style={{ width: `${deliverySharePct}%` }}
                    title={`Delivery Charges: ₹${deliveryCharges.toLocaleString('en-IN')}`}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  <span>Product: ₹{productAmount.toLocaleString('en-IN')} ({productSharePct}%)</span>
                  <span>Delivery: ₹{deliveryCharges.toLocaleString('en-IN')} ({deliverySharePct}%)</span>
                </div>
              </div>

              {/* Bar 4: Delivery Charges 50% App vs 50% Delivery Boy */}
              <div className="flex flex-col gap-1 pt-2 border-t border-light-outline-variant">
                <div className="flex items-center justify-between font-label text-label-md">
                  <span className="text-light-on-surface">Delivery Charge 50% / 50% Split</span>
                  <span className="font-mono text-light-on-surface tabular-nums">
                    ₹{formatRupees(deliveryCharges)}
                  </span>
                </div>
                <div className="h-4 w-full rounded-full bg-light-surface-container-high overflow-hidden flex">
                  <div
                    className="h-full bg-light-primary transition-all duration-300"
                    style={{ width: deliveryCharges > 0 ? '50%' : '0%' }}
                    title={`App Share (50%): ₹${formatRupees(appDeliveryShare)}`}
                  />
                  <div
                    className="h-full bg-warning transition-all duration-300"
                    style={{ width: deliveryCharges > 0 ? '50%' : '0%' }}
                    title={`Delivery Boy Share (50%): ₹${formatRupees(deliveryBoyShare)}`}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  <span className="text-light-primary">App 50%: ₹{formatRupees(appDeliveryShare)}</span>
                  <span className="text-warning">Boy 50%: ₹{formatRupees(deliveryBoyShare)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Daily Stacked Collection Chart */}
          <div className="lg:col-span-7 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface">
                  Daily Total Collection Chart
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {chartView === 'payment'
                    ? 'Daily Cash (COD) + Online (UPI) stacked totals'
                    : 'Daily Buy Product + Delivery Charges stacked totals'}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setChartView('payment')}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors ${
                    chartView === 'payment'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Cash vs Online
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('cost')}
                  className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors ${
                    chartView === 'cost'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Product vs Delivery
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-md font-label text-label-md">
              {chartView === 'payment' ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface">
                    <span className="w-3 h-3 rounded-sm bg-warning inline-block" />
                    Cash (COD)
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface">
                    <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" />
                    Online (UPI)
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface">
                    <span className="w-3 h-3 rounded-sm bg-success inline-block" />
                    Buy Product
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-light-on-surface">
                    <span className="w-3 h-3 rounded-sm bg-light-tertiary inline-block" />
                    Delivery Charge
                  </span>
                </>
              )}
            </div>

            <div className="h-56 pt-4 px-2 pb-1 flex items-end gap-3 overflow-x-auto border-b border-light-outline-variant">
              {dailySeries.map((day) => {
                const totalHeightPct = Math.max(
                  16,
                  Math.round((day.total / maxDailyTotal) * 100)
                );

                const topPartVal = chartView === 'payment' ? day.cash : day.delivery;
                const bottomPartVal = chartView === 'payment' ? day.online : day.product;

                const topHeightPct =
                  day.total > 0 && topPartVal > 0
                    ? Math.max(6, Math.round((topPartVal / day.total) * 100))
                    : 0;
                const bottomHeightPct =
                  day.total > 0 && bottomPartVal > 0 ? Math.max(0, 100 - topHeightPct) : 0;

                const topColor = chartView === 'payment' ? 'bg-warning' : 'bg-light-tertiary';
                const bottomColor = chartView === 'payment' ? 'bg-light-primary' : 'bg-success';

                const tooltipText =
                  chartView === 'payment'
                    ? `${formatDisplayDate(day.date, todayIso, yesterdayIso)}: Cash ₹${day.cash} + Online ₹${day.online} = ₹${day.total}`
                    : `${formatDisplayDate(day.date, todayIso, yesterdayIso)}: Product ₹${day.product} + Delivery ₹${day.delivery} = ₹${day.total}`;

                return (
                  <div
                    key={day.date}
                    className="flex-1 min-w-[68px] h-full flex flex-col items-center justify-end gap-1.5"
                    title={tooltipText}
                  >
                    <span className="font-mono text-label-sm text-light-on-surface tabular-nums whitespace-nowrap">
                      ₹{day.total.toLocaleString('en-IN')}
                    </span>
                    <div
                      className="w-full max-w-[48px] rounded-t-md overflow-hidden flex flex-col shadow-xs border border-light-outline-variant/40"
                      style={{ height: `${totalHeightPct}%` }}
                    >
                      {topHeightPct > 0 && (
                        <div className={`w-full ${topColor}`} style={{ height: `${topHeightPct}%` }} />
                      )}
                      {bottomHeightPct > 0 && (
                        <div
                          className={`w-full ${bottomColor}`}
                          style={{ height: `${bottomHeightPct}%` }}
                        />
                      )}
                    </div>
                    <div className="text-center leading-tight">
                      <span className="block font-label text-label-md text-light-on-surface whitespace-nowrap">
                        {formatDisplayDate(day.date, todayIso, yesterdayIso)}
                      </span>
                      <span className="block font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {day.count} {day.count === 1 ? 'ord' : 'ords'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-headline-lg text-light-on-surface-variant" aria-hidden="true">
            event_busy
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            No delivered orders found for this filter
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Choose another date range or payment mode to view Cash, Online, and Total collections.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-1 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Show All Dates &amp; Modes
            </button>
          )}
        </div>
      )}

      {/* Daily Cash & Online Summary Table (Day-by-Day Totals) */}
      {dailyRowsNewestFirst.length > 0 && (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-title text-title-md text-light-on-surface">
                Day-by-Day Cash &amp; Online Collection Summary
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Exact daily Cash, Online (UPI), Buy Product, Delivery Charge, and Total collected
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                    Date
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Orders
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-warning text-right">
                    Cash (COD) (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-primary text-right">
                    Online (UPI) (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Buy Product (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Delivery Charge (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-light-primary text-right">
                    App 50% (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-warning text-right">
                    Boy 50% (₹)
                  </th>
                  <th className="py-2.5 px-3 font-label text-label-md text-success text-right">
                    Daily Total (₹)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant bg-light-surface-container-lowest">
                {dailyRowsNewestFirst.map((day) => {
                  const dayAppShare = Math.round(day.delivery * 50) / 100;
                  const dayBoyShare = Math.round((day.delivery - dayAppShare) * 100) / 100;
                  return (
                    <tr key={day.date} className="hover:bg-light-surface-container-low/60">
                      <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface whitespace-nowrap">
                        {formatDisplayDate(day.date, todayIso, yesterdayIso)}
                        <span className="block text-label-sm text-light-on-surface-variant">
                          {day.date}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        {day.count}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md font-semibold text-warning text-right tabular-nums">
                        ₹{day.cash.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md font-semibold text-light-primary text-right tabular-nums">
                        ₹{day.online.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        ₹{day.product.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">
                        ₹{day.delivery.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md text-light-primary text-right tabular-nums">
                        ₹{formatRupees(dayAppShare)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md text-warning text-right tabular-nums">
                        ₹{formatRupees(dayBoyShare)}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-mono-md font-semibold text-success text-right tabular-nums">
                        ₹{day.total.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-light-surface-container-low border-t-2 border-light-outline-variant">
                <tr>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    Grand Total ({dailyRowsNewestFirst.length}{' '}
                    {dailyRowsNewestFirst.length === 1 ? 'day' : 'days'})
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-light-on-surface text-right tabular-nums">
                    {deliveredOrders.length}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-warning text-right tabular-nums">
                    ₹{codAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-light-primary text-right tabular-nums">
                    ₹{onlineAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-light-on-surface text-right tabular-nums">
                    ₹{productAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-light-on-surface-variant text-right tabular-nums">
                    ₹{deliveryCharges.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-light-primary text-right tabular-nums">
                    ₹{formatRupees(appDeliveryShare)}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-warning text-right tabular-nums">
                    ₹{formatRupees(deliveryBoyShare)}
                  </td>
                  <td className="py-3 px-3 font-mono text-title-md text-success text-right tabular-nums">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Order-by-Order Itemized Collection Details */}
      {deliveredOrders.length > 0 && (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">
              Order-by-Order Collection ({deliveredOrders.length} orders)
            </h3>
            <button
              type="button"
              onClick={() => setShowOrderRows((prev) => !prev)}
              className="px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface"
            >
              {showOrderRows ? 'Hide Order Details' : 'View All Order Details'}
            </button>
          </div>

          {showOrderRows && (
            <div className="overflow-x-auto rounded-lg border border-light-outline-variant">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                      Date
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                      Order ID
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                      Customer
                    </th>
                    {allowPartnerFilter && (
                      <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                        Delivery Boy
                      </th>
                    )}
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant">
                      Mode
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                      Buy Product (₹)
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                      Delivery Charge (₹)
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-primary text-right">
                      App 50% (₹)
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-warning text-right">
                      Boy 50% (₹)
                    </th>
                    <th className="py-2.5 px-3 font-label text-label-md text-light-on-surface-variant text-right">
                      Total (₹)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant bg-light-surface-container-lowest">
                  {deliveredOrders.map((o) => {
                    const isCash = isCashPayment(o.payment);
                    const orderAppShare = Math.round(o.deliveryFee * 50) / 100;
                    const orderBoyShare = Math.round((o.deliveryFee - orderAppShare) * 100) / 100;
                    return (
                      <tr key={o.id} className="hover:bg-light-surface-container-low/60">
                        <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface whitespace-nowrap">
                          {formatDisplayDate(o.orderDate, todayIso, yesterdayIso)}
                          <span className="block text-label-sm text-light-on-surface-variant">
                            {o.orderDate}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md text-light-primary whitespace-nowrap">
                          {o.id}
                        </td>
                        <td className="py-2.5 px-3 font-body text-body-md text-light-on-surface">
                          {o.customer}
                          <span className="block text-label-sm text-light-on-surface-variant">
                            {o.distance}
                          </span>
                        </td>
                        {allowPartnerFilter && (
                          <td className="py-2.5 px-3 font-body text-body-md text-light-on-surface">
                            {o.deliveryBoy}
                          </td>
                        )}
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                              isCash
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                            }`}
                          >
                            {isCash ? 'Cash (COD)' : 'Online (UPI)'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                          ₹{o.subtotal.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">
                          ₹{o.deliveryFee.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md text-light-primary text-right tabular-nums">
                          ₹{formatRupees(orderAppShare)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md text-warning text-right tabular-nums">
                          ₹{formatRupees(orderBoyShare)}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-md font-semibold text-success text-right tabular-nums">
                          ₹{o.total.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-light-surface-container-low border-t-2 border-light-outline-variant">
                  <tr>
                    <td
                      colSpan={allowPartnerFilter ? 5 : 4}
                      className="py-3 px-3 font-title text-title-md text-light-on-surface"
                    >
                      Total ({deliveredOrders.length} orders: Cash ₹{codAmount.toLocaleString('en-IN')} + Online ₹
                      {onlineAmount.toLocaleString('en-IN')})
                    </td>
                    <td className="py-3 px-3 font-mono text-title-md text-light-primary text-right tabular-nums">
                      ₹{productAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 font-mono text-title-md text-light-on-surface-variant text-right tabular-nums">
                      ₹{deliveryCharges.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 font-mono text-title-md text-light-primary text-right tabular-nums">
                      ₹{formatRupees(appDeliveryShare)}
                    </td>
                    <td className="py-3 px-3 font-mono text-title-md text-warning text-right tabular-nums">
                      ₹{formatRupees(deliveryBoyShare)}
                    </td>
                    <td className="py-3 px-3 font-mono text-title-md text-success text-right tabular-nums">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
