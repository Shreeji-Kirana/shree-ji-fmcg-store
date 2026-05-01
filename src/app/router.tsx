import {createBrowserRouter} from 'react-router-dom';
import {AppShell} from '../components/layout/AppShell';
import {AdminDashboardPage} from '../pages/admin/AdminDashboardPage';
import {DeliveryDashboardPage} from '../pages/delivery/DeliveryDashboardPage';
import {CheckoutPage} from '../pages/store/CheckoutPage';
import {StorePage} from '../pages/store/StorePage';

export function createAppRouter(onOpenCart: () => void) {
  return createBrowserRouter([
    {
      path: '/',
      element: <AppShell onOpenCart={onOpenCart} />,
      children: [
        {index: true, element: <StorePage />},
        {path: 'checkout', element: <CheckoutPage />},
        {path: 'admin', element: <AdminDashboardPage />},
        {path: 'delivery', element: <DeliveryDashboardPage />},
      ],
    },
  ]);
}
