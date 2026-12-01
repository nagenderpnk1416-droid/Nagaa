import { useState } from 'react';
import { DeliveryCollectionSummary } from '../components/DeliveryCollectionSummary';
import { ProductEditorModal } from '../components/ProductEditorModal';
import { ResilientImage } from '../components/ResilientImage';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/storeData';
import { OrderStatus, Product } from '../types';

type AdminTab =
  | 'dashboard'
  | 'orders'
  | 'inventory'
  | 'products'
  | 'delivery'
  | 'area'
  | 'reports';

const WEEKLY_SALES = [
  { day: 'Mon', label: '₹12k', height: '55%', active: false },
  { day: 'Tue', label: '₹15k', height: '68%', active: false },
  { day: 'Wed', label: '₹14k', height: '62%', active: false },
  { day: 'Thu', label: '₹17k', height: '76%', active: false },
  { day: 'Fri', label: '₹16k', height: '72%', active: false },
  { day: 'Sat', label: '₹20k', height: '92%', peak: true },
  { day: 'Today', label: '₹18k', height: '84%', active: true },
];

export function AdminDashboardScreen() {
  const {
    currentUser,
    isLoggedIn,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
    updateProductPrice,
    orders,
    updateOrderStatus,
    deliveryPartners,
    togglePartnerDuty,
    navigate,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [editorMode, setEditorMode] = useState<'add' | 'edit' | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [assignModalOrderId, setAssignModalOrderId] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string>('Raju');

  // Delivery Area & Fee settings
  const [feeTier1, setFeeTier1] = useState(15);
  const [feeTier2, setFeeTier2] = useState(25);
  const [feeTier3, setFeeTier3] = useState(35);
  const [freeThreshold, setFreeThreshold] = useState(499);
  const [areaSaved, setAreaSaved] = useState(false);

  const pendingOrdersCount = orders.filter((o) => o.status !== 'Delivered').length;
  const lowOrOutStockCount = products.filter((p) => p.stock <= 5).length;
  const inStockHealthPct = Math.round(
    (products.filter((p) => p.stock > 0).length / Math.max(1, products.length)) * 100
  );
  const totalRevenueToday = orders.reduce((acc, o) => acc + o.total, 0) + 15716;
  const deliveredOrdersAll = orders.filter((o) => o.status === 'Delivered');
  const codTotalAll = deliveredOrdersAll
    .filter(
      (o) =>
        o.payment.toLowerCase().includes('cash') ||
        o.payment.toLowerCase().includes('cod')
    )
    .reduce((sum, o) => sum + o.total, 0);
  const onlineTotalAll = deliveredOrdersAll
    .filter(
      (o) =>
        !o.payment.toLowerCase().includes('cash') &&
        !o.payment.toLowerCase().includes('cod')
    )
    .reduce((sum, o) => sum + o.total, 0);
  const grandTotalAll = codTotalAll + onlineTotalAll;

  const filteredProducts = products.filter((p) => {
    const matchesCat = productCategoryFilter === 'All' || p.category === productCategoryFilter;
    const q = productSearch.toLowerCase().trim();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.teName.includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setEditorMode('add');
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditorMode('edit');
  };

  const handleSaveProduct = (data: Omit<Product, 'id'>) => {
    if (editorMode === 'edit' && editingProduct) {
      updateProduct(editingProduct.id, data);
    } else {
      addProduct(data);
    }
    setEditorMode(null);
    setEditingProduct(null);
  };

  const confirmAndAssignOrder = () => {
    if (!assignModalOrderId) return;
    updateOrderStatus(assignModalOrderId, 'Assigned', selectedPartner);
    setAssignModalOrderId(null);
  };

  const navItems: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'orders', label: 'Manage Orders', icon: 'receipt_long' },
    { id: 'inventory', label: 'Inventory', icon: 'inventory_2' },
    { id: 'products', label: 'Products', icon: 'shopping_bag' },
    { id: 'delivery', label: 'Delivery Boys', icon: 'two_wheeler' },
    { id: 'area', label: 'Delivery Area', icon: 'location_on' },
    { id: 'reports', label: 'Reports', icon: 'bar_chart' },
  ];

  const getStatusBadge = (status: OrderStatus) => {
    if (status === 'Delivered') {
      return 'bg-success-container text-on-success-container';
    }
    if (status === 'Out for Delivery' || status === 'Assigned' || status === 'Picked Up') {
      return 'bg-light-secondary-container text-light-on-secondary-container';
    }
    return 'bg-warning-container text-on-warning-container';
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 lg:min-h-screen bg-light-surface-container-lowest border-b lg:border-b-0 lg:border-r border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md shrink-0">
        <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                storefront
              </span>
            </div>
            <div>
              <p className="font-headline text-title-md text-light-on-surface">NAGAA ADMIN</p>
              <p className="font-label text-label-md text-light-on-surface-variant">
                {isLoggedIn && currentUser.name ? currentUser.name : 'Owner Portal'}
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md lg:hidden">
            Store Open
          </span>
        </div>

        <nav aria-label="Admin navigation" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-gutter-xs">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-gutter-sm px-3 py-2 rounded-md font-label text-label-lg text-left transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => navigate('login')}
            className="flex items-center gap-gutter-sm px-3 py-2 rounded-md text-light-error hover:bg-light-error-container font-label text-label-lg text-left transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            <span className="whitespace-nowrap">Switch Role</span>
          </button>
        </nav>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md md:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              {navItems.find((n) => n.id === activeTab)?.label || 'Store Overview'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Nagaa General Store • Chegunta Village (PIN 502255)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="px-3 py-1.5 rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
              Store Open • 7 AM – 9:30 PM
            </span>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                storefront
              </span>
              <span className="font-label text-label-lg">View Store</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Add Product</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-gutter-md md:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full">
          {activeTab === 'dashboard' && (
            <>
              {/* Top 4 Metric Cards */}
              <section
                aria-label="Key store metrics"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
              >
                <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Today&apos;s Sales
                    </span>
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      payments
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    ₹{totalRevenueToday.toLocaleString('en-IN')}
                  </p>
                  <span className="font-label text-label-md text-success">+14% vs yesterday</span>
                </article>

                <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Total Orders
                    </span>
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      shopping_bag
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {37 + orders.length}
                  </p>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {34 + orders.filter((o) => o.status === 'Delivered').length} delivered today
                  </span>
                </article>

                <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Pending Orders
                    </span>
                    <span className="material-symbols-outlined text-warning" aria-hidden="true">
                      pending_actions
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-warning tabular-nums">
                    {pendingOrdersCount}
                  </p>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {orders.filter((o) => o.status === 'New').length} awaiting assignment
                  </span>
                </article>

                <article className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Total Customers
                    </span>
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      groups
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">318</p>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Chegunta Mandal area
                  </span>
                </article>
              </section>

              {/* Daily Cash & Online Collection Chart + Breakdown */}
              <DeliveryCollectionSummary
                orders={orders}
                deliveryPartners={deliveryPartners}
                allowPartnerFilter
                title="Daily Cash & Online Total Collection"
                subtitle="View day-by-day Cash (COD), Online (UPI), product amount, delivery charges, and total collection"
              />

              {/* Sales & Order Trends + Quick Actions */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
                <div className="lg:col-span-8 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        Weekly Sales &amp; Order Trends
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Daily revenue across Chegunta village deliveries
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-md">
                      Weekly Total: ₹1,12,840
                    </span>
                  </div>

                  <div className="grid grid-cols-7 gap-gutter-sm items-end h-44 pt-gutter-md">
                    {WEEKLY_SALES.map((bar) => (
                      <div key={bar.day} className="flex flex-col items-center gap-gutter-xs h-full justify-end">
                        <span
                          className={`font-mono text-mono-md tabular-nums ${
                            bar.active ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {bar.label}
                        </span>
                        <div
                          className={`w-full max-w-10 rounded-t-md ${
                            bar.active
                              ? 'bg-light-primary'
                              : bar.peak
                                ? 'bg-light-primary-container'
                                : 'bg-light-secondary-container'
                          }`}
                          style={{ height: bar.height }}
                        />
                        <span
                          className={`font-label text-label-md ${
                            bar.active ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
                  <div className="flex flex-col gap-gutter-sm">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Quick Actions</h2>
                    <div className="flex flex-col gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex items-center justify-between text-left"
                      >
                        <span className="font-title text-title-md text-light-on-surface">Manage Orders</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md">
                          {pendingOrdersCount} Active
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('inventory')}
                        className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex items-center justify-between text-left"
                      >
                        <span className="font-title text-title-md text-light-on-surface">
                          Stock / Inventory
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md">
                          {lowOrOutStockCount} Low / Out
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('products')}
                        className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex items-center justify-between text-left"
                      >
                        <span className="font-title text-title-md text-light-on-surface">
                          Edit Products &amp; Photos
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                          {products.length} Items
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('area')}
                        className="p-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary flex items-center justify-between text-left"
                      >
                        <span className="font-title text-title-md text-light-on-surface">
                          Delivery Area &amp; Fees
                        </span>
                        <span className="font-mono text-mono-md text-light-primary">PIN 502255</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between font-label text-label-md">
                      <span className="text-light-on-surface-variant">In-Stock Catalog Health</span>
                      <span className="text-light-primary tabular-nums">{inStockHealthPct}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className="h-full bg-light-primary rounded-full"
                        style={{ width: `${inStockHealthPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Recent Orders Table */}
              <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Recent Orders</h2>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Confirm orders and assign delivery boys
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                        <th className="py-gutter-sm pr-gutter-md">Order ID</th>
                        <th className="py-gutter-sm pr-gutter-md">Customer</th>
                        <th className="py-gutter-sm pr-gutter-md">Village / Address</th>
                        <th className="py-gutter-sm pr-gutter-md">Total</th>
                        <th className="py-gutter-sm pr-gutter-md">Status</th>
                        <th className="py-gutter-sm">Delivery Boy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-gutter-sm pr-gutter-md font-mono text-mono-md text-light-primary">
                            {o.id}
                          </td>
                          <td className="py-gutter-sm pr-gutter-md">{o.customer}</td>
                          <td className="py-gutter-sm pr-gutter-md">{o.address}</td>
                          <td className="py-gutter-sm pr-gutter-md tabular-nums font-title">₹{o.total}</td>
                          <td className="py-gutter-sm pr-gutter-md">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${getStatusBadge(
                                o.status
                              )}`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="py-gutter-sm">
                            {o.status === 'New' ? (
                              <button
                                type="button"
                                onClick={() => setAssignModalOrderId(o.id)}
                                className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap"
                              >
                                Confirm &amp; Assign
                              </button>
                            ) : (
                              <span className="font-label text-label-md">{o.deliveryBoy}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeTab === 'orders' && (
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    Manage All Village Orders
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Advance order status or assign delivery partners
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                      <th className="py-gutter-sm pr-gutter-md">Order ID</th>
                      <th className="py-gutter-sm pr-gutter-md">Customer</th>
                      <th className="py-gutter-sm pr-gutter-md">Items</th>
                      <th className="py-gutter-sm pr-gutter-md">Total</th>
                      <th className="py-gutter-sm pr-gutter-md">Status</th>
                      <th className="py-gutter-sm">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-gutter-sm pr-gutter-md font-mono text-mono-md text-light-primary">
                          {o.id}
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">
                          <div className="font-title text-light-on-surface">{o.customer}</div>
                          <div className="text-label-md text-light-on-surface-variant">{o.village}</div>
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">{o.itemsSummary}</td>
                        <td className="py-gutter-sm pr-gutter-md tabular-nums font-title">₹{o.total}</td>
                        <td className="py-gutter-sm pr-gutter-md">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap ${getStatusBadge(
                              o.status
                            )}`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="py-gutter-sm">
                          <div className="flex flex-wrap gap-2">
                            {o.status === 'New' && (
                              <button
                                type="button"
                                onClick={() => setAssignModalOrderId(o.id)}
                                className="px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                              >
                                Assign
                              </button>
                            )}
                            {o.status !== 'Delivered' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(o.id, 'Delivered')}
                                className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md"
                              >
                                Mark Delivered
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {(activeTab === 'inventory' || activeTab === 'products') && (
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {activeTab === 'inventory' ? 'Live Stock & Inventory' : 'Store Product Catalog'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Edit product details, insert/replace photos, and adjust prices or stock synced directly with the customer storefront
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    add
                  </span>
                  Add New Item
                </button>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row gap-gutter-sm">
                <label className="relative flex-1 flex items-center">
                  <span className="sr-only">Search catalog products</span>
                  <span
                    className="material-symbols-outlined absolute left-3 text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products by name, Telugu name, brand..."
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low pl-10 pr-3 py-2 font-body text-body-md focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                  />
                </label>
                <select
                  aria-label="Filter by category"
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md focus:border-light-primary focus:outline-none"
                >
                  <option value="All">All Categories ({products.length})</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                      <th className="py-gutter-sm pr-gutter-md">Product</th>
                      <th className="py-gutter-sm pr-gutter-md">Category</th>
                      <th className="py-gutter-sm pr-gutter-md">MRP / Price (₹)</th>
                      <th className="py-gutter-sm pr-gutter-md">Stock Qty</th>
                      <th className="py-gutter-sm pr-gutter-md">Status</th>
                      <th className="py-gutter-sm text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="py-gutter-sm pr-gutter-md">
                          <div className="flex items-center gap-gutter-sm">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              title="Change photo or edit product"
                              className="group relative w-12 h-12 rounded-md overflow-hidden bg-light-surface-container-low border border-light-outline-variant shrink-0"
                            >
                              <ResilientImage
                                src={p.image}
                                alt={p.name}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute inset-0 bg-light-on-surface/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-light-on-primary">
                                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                  photo_camera
                                </span>
                              </span>
                            </button>
                            <div>
                              <div className="font-title text-light-on-surface">{p.name}</div>
                              <div className="text-label-md text-light-on-surface-variant">
                                {p.teName} • {p.brand} • {p.unit}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">
                          <div className="text-body-md text-light-on-surface">{p.category}</div>
                          <div className="text-label-sm text-light-on-surface-variant">{p.collection}</div>
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-label-md text-light-on-surface-variant line-through tabular-nums">
                              ₹{p.mrp}
                            </span>
                            <input
                              type="number"
                              min={1}
                              aria-label={`Sale price for ${p.name}`}
                              value={p.price}
                              onChange={(e) => updateProductPrice(p.id, Number(e.target.value))}
                              className="w-20 rounded-md border border-light-outline-variant px-2 py-1 font-mono text-mono-md tabular-nums"
                            />
                          </div>
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateProductStock(p.id, p.stock - 1)}
                              aria-label={`Decrease stock for ${p.name}`}
                              className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-mono text-mono-md tabular-nums">
                              {p.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateProductStock(p.id, p.stock + 5)}
                              aria-label={`Increase stock by 5 for ${p.name}`}
                              className="w-7 h-7 rounded-full border border-light-outline-variant flex items-center justify-center hover:border-light-primary"
                            >
                              +5
                            </button>
                          </div>
                        </td>
                        <td className="py-gutter-sm pr-gutter-md">
                          {p.stock === 0 ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md whitespace-nowrap">
                              Out of Stock
                            </span>
                          ) : p.stock <= 5 ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md whitespace-nowrap">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md whitespace-nowrap">
                              In Stock
                            </span>
                          )}
                        </td>
                        <td className="py-gutter-sm text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container hover:bg-light-surface-variant font-label text-label-md whitespace-nowrap"
                            >
                              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                edit
                              </span>
                              Edit
                            </button>
                            {confirmDeleteId === p.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteProduct(p.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-full bg-light-error text-light-on-error font-label text-label-sm whitespace-nowrap"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-label text-label-sm whitespace-nowrap"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="w-8 h-8 rounded-full border border-light-outline-variant text-light-error hover:bg-light-error-container flex items-center justify-center"
                              >
                                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                                  delete
                                </span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredProducts.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                          No matching products found. Clear your search or add a new item.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'delivery' && (
            <div className="flex flex-col gap-gutter-xl">
              <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {deliveryPartners.map((dp) => (
                  <article
                    key={dp.id}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
                          <span className="material-symbols-outlined">two_wheeler</span>
                        </div>
                        <div>
                          <h3 className="font-title text-title-md text-light-on-surface">{dp.name}</h3>
                          <p className="font-mono text-mono-md text-light-primary">{dp.phone}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${
                          dp.onDuty
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-light-surface-container-high text-light-on-surface-variant'
                        }`}
                      >
                        {dp.onDuty ? 'On Duty' : 'Off Duty'}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Assigned Route: {dp.route}
                    </p>
                    <div className="flex items-center justify-between pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-label text-label-md tabular-nums">
                        Delivered Today: {dp.deliveredToday}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePartnerDuty(dp.id)}
                        className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md"
                      >
                        Toggle Duty
                      </button>
                    </div>
                  </article>
                ))}
              </section>

              <DeliveryCollectionSummary
                orders={orders}
                deliveryPartners={deliveryPartners}
                allowPartnerFilter
                title="Delivery Boy Collection & Delivery Charges"
                subtitle="Filter by delivery partner and date to inspect buy product amount, delivery charges, and total collected"
              />
            </div>
          )}

          {activeTab === 'area' && (
            <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-w-2xl">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Service Area &amp; Distance Fee Configuration
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Orders are strictly restricted to Chegunta Village (PIN 502255, up to 4 km radius).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md">0–1 km Delivery Fee (₹)</span>
                  <input
                    type="number"
                    value={feeTier1}
                    onChange={(e) => setFeeTier1(Number(e.target.value))}
                    className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md">1–2.5 km Delivery Fee (₹)</span>
                  <input
                    type="number"
                    value={feeTier2}
                    onChange={(e) => setFeeTier2(Number(e.target.value))}
                    className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md">2.5–4 km Delivery Fee (₹)</span>
                  <input
                    type="number"
                    value={feeTier3}
                    onChange={(e) => setFeeTier3(Number(e.target.value))}
                    className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md">Free Delivery Threshold (₹)</span>
                  <input
                    type="number"
                    value={freeThreshold}
                    onChange={(e) => setFreeThreshold(Number(e.target.value))}
                    className="rounded-md border border-light-outline-variant px-3 py-2 font-mono text-mono-md"
                  />
                </label>
              </div>

              {areaSaved && (
                <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container font-label text-label-md">
                  Delivery radius and fee tiers updated for Nagaa General Store.
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => setAreaSaved(true)}
                  className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
                >
                  Save Delivery Rules
                </button>
              </div>
            </section>
          )}

          {activeTab === 'reports' && (
            <div className="flex flex-col gap-gutter-xl">
              <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Store Sales &amp; Settlement Summary
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                  <div className="p-gutter-md rounded-md bg-warning-container/40 border border-warning/30">
                    <span className="font-label text-label-md text-on-warning-container">
                      Total Cash (COD) Collected
                    </span>
                    <p className="font-headline text-headline-lg text-warning tabular-nums mt-1">
                      ₹{codTotalAll.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Total Online (UPI) Collected
                    </span>
                    <p className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
                      ₹{onlineTotalAll.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="p-gutter-md rounded-md bg-success-container/60 border border-success/30">
                    <span className="font-label text-label-md text-on-success-container">
                      Grand Total (Cash + Online)
                    </span>
                    <p className="font-headline text-headline-lg text-success tabular-nums mt-1">
                      ₹{grandTotalAll.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </section>

              <DeliveryCollectionSummary
                orders={orders}
                deliveryPartners={deliveryPartners}
                allowPartnerFilter
                title="Daily Cash, Online & Delivery Charge Collection"
                subtitle="Filter by date, delivery partner, or payment mode to view daily Cash, Online (UPI), and Total collected"
              />
            </div>
          )}
        </main>
      </div>

      {/* Unified Add / Edit Product Modal with Image Insert Options */}
      <ProductEditorModal
        isOpen={editorMode !== null}
        mode={editorMode === 'edit' ? 'edit' : 'add'}
        initialProduct={editingProduct}
        onClose={() => {
          setEditorMode(null);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />

      {/* Assign Delivery Boy Modal */}
      {assignModalOrderId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-light-on-surface/40"
            onClick={() => setAssignModalOrderId(null)}
          />
          <div className="relative w-full max-w-sm rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Assign Order {assignModalOrderId}
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Select On-Duty Delivery Boy</span>
              <select
                value={selectedPartner}
                onChange={(e) => setSelectedPartner(e.target.value)}
                className="rounded-md border border-light-outline-variant px-3 py-2.5 font-body text-body-md"
              >
                {deliveryPartners.map((dp) => (
                  <option key={dp.id} value={dp.name}>
                    {dp.name} ({dp.route})
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => setAssignModalOrderId(null)}
                className="py-2.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAndAssignOrder}
                className="py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg"
              >
                Confirm &amp; Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
