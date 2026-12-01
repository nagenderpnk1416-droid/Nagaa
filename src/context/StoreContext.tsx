import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CHAT_THREADS,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/storeData';
import {
  CartItem,
  ChatThread,
  CurrentUser,
  DeliveryPartner,
  Gender,
  Language,
  Order,
  OrderStatus,
  Product,
  ScreenRoute,
  UserRole,
} from '../types';

interface StoreContextValue {
  screen: ScreenRoute;
  navigate: (next: ScreenRoute) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  selectedVillage: string;
  setSelectedVillage: (v: string) => void;
  currentUser: CurrentUser;
  isLoggedIn: boolean;
  loginAsRole: (
    role: UserRole,
    identifier?: string,
    name?: string,
    village?: string,
    gender?: Gender,
    password?: string
  ) => void;
  verifyAccountPassword: (identifier: string, password: string) => { ok: boolean; error?: string };
  resetAccountPassword: (identifier: string, newPassword: string) => void;
  logout: () => void;
  products: Product[];
  addProduct: (prod: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;
  updateProductStock: (id: string, stock: number) => void;
  updateProductPrice: (id: string, price: number) => void;
  cart: CartItem[];
  addToCart: (id: string, qty?: number) => void;
  updateCartItem: (id: string, delta: number) => void;
  removeCartItem: (id: string) => void;
  clearCart: () => void;
  cartTotals: {
    totalCount: number;
    subtotal: number;
    mrpTotal: number;
    savings: number;
    deliveryFee: number;
    total: number;
  };
  orders: Order[];
  activeTrackingOrderId: string;
  setActiveTrackingOrderId: (id: string) => void;
  deliveryOtpOrderId: string;
  setDeliveryOtpOrderId: (id: string) => void;
  lastDeliveredOrderId: string;
  setLastDeliveredOrderId: (id: string) => void;
  placeCustomerOrder: (details: {
    name: string;
    mobile: string;
    village: string;
    pincode: string;
    landmark: string;
    address: string;
    payment: string;
    distanceKm: number;
    deliveryFee: number;
  }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus, deliveryBoy?: string) => void;
  advanceTrackingStep: (orderId: string) => void;
  deliveryPartners: DeliveryPartner[];
  togglePartnerDuty: (id: string) => void;
  chatThreads: ChatThread[];
  sendChatMessage: (threadId: string, text: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const VALID_ROUTES: ScreenRoute[] = [
  'home',
  'login',
  'cart',
  'checkout',
  'tracking',
  'customer-dashboard',
  'chat',
  'admin',
  'delivery',
  'delivery-otp',
  'delivery-success',
];

function getInitialRoute(): ScreenRoute {
  const hash = window.location.hash.replace('#', '') as ScreenRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenRoute>(getInitialRoute);
  const [language, setLanguage] = useState<Language>('en');
  const [selectedVillage, setSelectedVillage] = useState<string>('Chegunta Village');
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [registeredAccounts, setRegisteredAccounts] = useState<
    Record<
      string,
      { name: string; phone: string; village: string; gender?: Gender; password?: string; role: UserRole }
    >
  >({});
  const [currentUser, setCurrentUser] = useState<CurrentUser>({
    role: 'customer',
    name: '',
    phone: '',
    village: 'Chegunta Village',
  });
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([
    { id: 'p1', qty: 1 },
    { id: 'p2', qty: 1 },
    { id: 'p6', qty: 2 },
  ]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string>('#NGS-2026-1042');
  const [deliveryOtpOrderId, setDeliveryOtpOrderId] = useState<string>('#NGS-2026-1042');
  const [lastDeliveredOrderId, setLastDeliveredOrderId] = useState<string>('#NGS-2026-1042');
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>(INITIAL_DELIVERY_PARTNERS);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);

  useEffect(() => {
    const onHashChange = () => {
      setScreen(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: ScreenRoute) => {
    window.location.hash = next;
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginAsRole = (
    role: UserRole,
    identifier?: string,
    name?: string,
    village?: string,
    gender?: Gender,
    password?: string
  ) => {
    const cleanId = (identifier || '').trim();
    const cleanName = (name || '').trim();
    const saved = cleanId ? registeredAccounts[cleanId.toLowerCase()] : undefined;

    setIsLoggedIn(true);
    setSelectedVillage('Chegunta Village');

    const resolvedName =
      cleanName ||
      saved?.name ||
      (role === 'admin'
        ? 'Store Owner'
        : role === 'delivery'
          ? 'Delivery Partner'
          : cleanId.includes('@')
            ? cleanId.split('@')[0]
            : cleanId || 'Customer');

    const resolvedPhone = cleanId || saved?.phone || '';
    const resolvedVillage = village || saved?.village || 'Chegunta Village';
    const resolvedGender = gender || saved?.gender;

    if (cleanId) {
      setRegisteredAccounts((prev) => ({
        ...prev,
        [cleanId.toLowerCase()]: {
          name: resolvedName,
          phone: resolvedPhone,
          village: resolvedVillage,
          gender: resolvedGender,
          password: password || saved?.password,
          role,
        },
      }));
    }

    setCurrentUser({
      role,
      name: resolvedName,
      phone: resolvedPhone,
      village: resolvedVillage,
      gender: resolvedGender,
    });
  };

  const verifyAccountPassword = (identifier: string, password: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const saved = registeredAccounts[cleanId];
    if (saved?.password && saved.password !== password) {
      return { ok: false, error: 'Incorrect password for this account. Please try again.' };
    }
    return { ok: true };
  };

  const resetAccountPassword = (identifier: string, newPassword: string) => {
    const cleanId = identifier.trim().toLowerCase();
    if (!cleanId) return;
    setRegisteredAccounts((prev) => {
      const existing = prev[cleanId];
      if (!existing) return prev;
      return {
        ...prev,
        [cleanId]: { ...existing, password: newPassword },
      };
    });
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentUser({
      role: 'customer',
      name: '',
      phone: '',
      village: 'Chegunta Village',
    });
  };

  const addProduct = (prod: Omit<Product, 'id'>) => {
    const id = 'p' + (products.length + 1) + '_' + Date.now().toString().slice(-3);
    setProducts((prev) => [{ ...prod, id }, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Omit<Product, 'id'>>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          ...updates,
          mrp: updates.mrp !== undefined ? Math.max(1, updates.mrp) : p.mrp,
          price: updates.price !== undefined ? Math.max(1, updates.price) : p.price,
          stock: updates.stock !== undefined ? Math.max(0, updates.stock) : p.stock,
        };
      })
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const updateProductStock = (id: string, stock: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, stock) } : p)));
  };

  const updateProductPrice = (id: string, price: number) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, price: Math.max(1, price) } : p)));
  };

  const addToCart = (id: string, qty = 1) => {
    const product = products.find((p) => p.id === id);
    if (!product || product.stock === 0) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.id === id);
      if (existing) {
        return prev.map((c) => (c.id === id ? { ...c, qty: Math.min(20, c.qty + qty) } : c));
      }
      return [...prev, { id, qty }];
    });
  };

  const updateCartItem = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const clearCart = () => setCart([]);

  const totalCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cart.reduce((acc, item) => {
    const p = products.find((prod) => prod.id === item.id);
    return acc + (p ? p.price * item.qty : 0);
  }, 0);
  const mrpTotal = cart.reduce((acc, item) => {
    const p = products.find((prod) => prod.id === item.id);
    return acc + (p ? p.mrp * item.qty : 0);
  }, 0);
  const savings = Math.max(0, mrpTotal - subtotal);
  const deliveryFee = subtotal === 0 || subtotal >= 499 ? 0 : 20;
  const total = subtotal + deliveryFee;

  const placeCustomerOrder: StoreContextValue['placeCustomerOrder'] = (details) => {
    const orderNum = 1047 + orders.length;
    const newId = `#NGS-2026-${orderNum}`;
    const orderItems = cart
      .map((c) => {
        const p = products.find((prod) => prod.id === c.id);
        if (!p) return null;
        return {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          qty: c.qty,
          price: p.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const itemsSummary =
      orderItems.length > 0
        ? `${orderItems.reduce((a, b) => a + b.qty, 0)} items (${orderItems
            .slice(0, 3)
            .map((i) => i.name.split(' ')[0])
            .join(', ')})`
        : '4 items (Rice, Toor Dal, Biscuits)';

    const orderSubtotal = orderItems.length > 0 ? subtotal : 545;
    const newOrder: Order = {
      id: newId,
      customer: details.name,
      mobile: details.mobile,
      address: details.address,
      village: details.village,
      pincode: details.pincode,
      landmark: details.landmark,
      itemsSummary,
      items:
        orderItems.length > 0
          ? orderItems
          : [
              { productId: 'p1', name: 'Sona Masoori Rice', unit: '5 kg', qty: 1, price: 310 },
              { productId: 'p2', name: 'Unpolished Toor Dal', unit: '1 kg', qty: 1, price: 165 },
              { productId: 'p6', name: 'Butter Cream Biscuits', unit: '200 g', qty: 2, price: 35 },
            ],
      subtotal: orderSubtotal,
      deliveryFee: details.deliveryFee,
      total: orderSubtotal + details.deliveryFee,
      payment: details.payment,
      status: 'New',
      activeStepIndex: 0,
      deliveryBoy: 'Raju',
      deliveryBoyPhone: '+91 98480 12345',
      distance: `${details.distanceKm.toFixed(1)} km`,
      pinX: 62,
      pinY: 42,
      routeD: 'M 80 112 L 240 112 L 240 135',
      createdAt: 'Just now',
      orderDate: new Date().toLocaleDateString('en-CA'),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setActiveTrackingOrderId(newId);
    if (orderItems.length > 0) {
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = orderItems.find((i) => i.productId === p.id);
          return ordered ? { ...p, stock: Math.max(0, p.stock - ordered.qty) } : p;
        })
      );
    }
    clearCart();
    return newOrder;
  };

  const statusToStep = (status: OrderStatus): number => {
    switch (status) {
      case 'New':
        return 0;
      case 'Confirmed':
        return 1;
      case 'Preparing':
        return 2;
      case 'Assigned':
        return 3;
      case 'Picked Up':
        return 4;
      case 'Out for Delivery':
        return 5;
      case 'Delivered':
        return 6;
    }
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, deliveryBoy?: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              activeStepIndex: statusToStep(status),
              deliveryBoy: deliveryBoy || o.deliveryBoy,
            }
          : o
      )
    );
  };

  const advanceTrackingStep = (orderId: string) => {
    const stepStatuses: OrderStatus[] = [
      'New',
      'Confirmed',
      'Preparing',
      'Assigned',
      'Picked Up',
      'Out for Delivery',
      'Delivered',
    ];
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextIdx = (o.activeStepIndex + 1) % stepStatuses.length;
        return {
          ...o,
          activeStepIndex: nextIdx,
          status: stepStatuses[nextIdx],
        };
      })
    );
  };

  const togglePartnerDuty = (id: string) => {
    setDeliveryPartners((prev) =>
      prev.map((dp) => (dp.id === id ? { ...dp, onDuty: !dp.onDuty } : dp))
    );
  };

  const sendChatMessage = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              preview: clean,
              time: 'Now',
              messages: [...t.messages, { from: 'me', text: clean, time: 'Just now' }],
            }
          : t
      )
    );
    // Contextual store/delivery auto-reply after short delay
    setTimeout(() => {
      const reply =
        threadId === 'delivery'
          ? 'Noted sir! I will call you on arrival near your landmark.'
          : 'Thank you for messaging Nagaa General Store! Our team has noted your request and updated your order.';
      setChatThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                preview: reply,
                time: 'Now',
                messages: [...t.messages, { from: 'them', text: reply, time: 'Just now' }],
              }
            : t
        )
      );
    }, 600);
  };

  return (
    <StoreContext.Provider
      value={{
        screen,
        navigate,
        language,
        setLanguage,
        selectedVillage,
        setSelectedVillage,
        currentUser,
        isLoggedIn,
        loginAsRole,
        verifyAccountPassword,
        resetAccountPassword,
        logout,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        updateProductStock,
        updateProductPrice,
        cart,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        cartTotals: { totalCount, subtotal, mrpTotal, savings, deliveryFee, total },
        orders,
        activeTrackingOrderId,
        setActiveTrackingOrderId,
        deliveryOtpOrderId,
        setDeliveryOtpOrderId,
        lastDeliveredOrderId,
        setLastDeliveredOrderId,
        placeCustomerOrder,
        updateOrderStatus,
        advanceTrackingStep,
        deliveryPartners,
        togglePartnerDuty,
        chatThreads,
        sendChatMessage,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
