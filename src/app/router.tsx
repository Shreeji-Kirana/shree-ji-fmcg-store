import {createBrowserRouter} from 'react-router-dom';
import {AppShell} from '../components/layout/AppShell';
import {RequireRole} from '../features/auth/RequireRole';
import {AdminDashboardPage} from '../pages/admin/AdminDashboardPage';
import {DeliveryDashboardPage} from '../pages/delivery/DeliveryDashboardPage';
import {CheckoutPage} from '../pages/store/CheckoutPage';
import {StorePage} from '../pages/store/StorePage';
import {NotFoundPage} from '../pages/system/NotFoundPage';
import {RouteErrorPage} from '../pages/system/RouteErrorPage';
import {paths} from './paths';

export function createAppRouter(onOpenCart: () => void) {
  return createBrowserRouter([
    {
      path: paths.store,
      element: <AppShell onOpenCart={onOpenCart} />,
      errorElement: <RouteErrorPage />,
      children: [
        {index: true, element: <StorePage />},
        {path: paths.checkout.slice(1), element: <CheckoutPage />},
        {
          path: paths.admin.slice(1),
          element: (
            <RequireRole roles={['admin']}>
              <AdminDashboardPage />
            </RequireRole>
          ),
        },
        {
          path: paths.delivery.slice(1),
          element: (
            <RequireRole roles={['admin', 'delivery']}>
              <DeliveryDashboardPage />
            </RequireRole>
          ),
        },
        {path: '*', element: <NotFoundPage />},
      ],
    },
  ]);
}
