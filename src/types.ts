export type Language = 'en' | 'te';

export type UserRole = 'customer' | 'admin' | 'delivery';

export type ScreenRoute =
  | 'home'
  | 'login'
  | 'cart'
  | 'checkout'
  | 'tracking'
  | 'customer-dashboard'
  | 'chat'
  | 'admin'
  | 'delivery'
  | 'delivery-otp'
  | 'delivery-success';

export interface Category {
  id: string;
  te: string;
  icon: string;
}

export type CollectionName =
  | 'All'
  | 'Popular Products'
  | 'Best Sellers'
  | 'Special Offers'
  | 'Recently Added';

export interface Product {
  id: string;
  name: string;
  teName: string;
  brand: string;
  category: string;
  collection: Exclude<CollectionName, 'All'>;
  unit: string;
  mrp: number;
  price: number;
  stock: number;
  image: string;
}

export interface CartItem {
  id: string;
  qty: number;
}

export type OrderStatus =
  | 'New'
  | 'Confirmed'
  | 'Preparing'
  | 'Assigned'
  | 'Picked Up'
  | 'Out for Delivery'
  | 'Delivered';

export interface OrderItemSummary {
  productId: string;
  name: string;
  unit: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customer: string;
  mobile: string;
  address: string;
  village: string;
  pincode: string;
  landmark: string;
  itemsSummary: string;
  items: OrderItemSummary[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: string;
  status: OrderStatus;
  activeStepIndex: number;
  deliveryBoy: string;
  deliveryBoyPhone: string;
  distance: string;
  pinX: number;
  pinY: number;
  routeD: string;
  createdAt: string;
  orderDate: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  route: string;
  onDuty: boolean;
  deliveredToday: number;
}

export interface ChatMessage {
  from: 'me' | 'them';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  name: string;
  teName: string;
  icon: string;
  status: string;
  preview: string;
  time: string;
  messages: ChatMessage[];
}

export type Gender = 'male' | 'female';

export interface CurrentUser {
  role: UserRole;
  name: string;
  phone: string;
  village: string;
  gender?: Gender;
}
