import {createBrowserRouter} from 'react-router-dom';
import {AppShell} from '../components/layout/AppShell';
import {CartPage} from '../pages/store/CartPage';
import {CategoryPage} from '../pages/store/CategoryPage';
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
        {path: 'category/:slug', element: <CategoryPage />},
        {path: paths.cart.slice(1), element: <CartPage />},
        {path: paths.checkout.slice(1), element: <CheckoutPage />},
        {path: '*', element: <NotFoundPage />},
      ],
    },
  ]);
}
