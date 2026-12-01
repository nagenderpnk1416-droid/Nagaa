import { StoreProvider, useStore } from './context/StoreContext';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { CartScreen } from './screens/CartScreen';
import { ChatScreen } from './screens/ChatScreen';
import { CheckoutTrackingScreen } from './screens/CheckoutTrackingScreen';
import { CustomerDashboardScreen } from './screens/CustomerDashboardScreen';
import { DeliveryDashboardScreen } from './screens/DeliveryDashboardScreen';
import { DeliveryOtpScreen } from './screens/DeliveryOtpScreen';
import { DeliverySuccessScreen } from './screens/DeliverySuccessScreen';
import { HomeScreen } from './screens/HomeScreen';
import { LoginScreen } from './screens/LoginScreen';

function AppRouter() {
  const { screen } = useStore();

  switch (screen) {
    case 'login':
      return <LoginScreen />;
    case 'cart':
      return <CartScreen />;
    case 'checkout':
      return <CheckoutTrackingScreen key="checkout" initialView="checkout" />;
    case 'tracking':
      return <CheckoutTrackingScreen key="tracking" initialView="tracking" />;
    case 'customer-dashboard':
      return <CustomerDashboardScreen />;
    case 'chat':
      return <ChatScreen />;
    case 'admin':
      return <AdminDashboardScreen />;
    case 'delivery':
      return <DeliveryDashboardScreen />;
    case 'delivery-otp':
      return <DeliveryOtpScreen />;
    case 'delivery-success':
      return <DeliverySuccessScreen />;
    case 'home':
    default:
      return <HomeScreen />;
  }
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
