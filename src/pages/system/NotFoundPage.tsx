import {Link} from 'react-router-dom';
import {paths} from '../../app/paths';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <p className="text-sm font-black uppercase tracking-[0.25em] text-primary-700">404</p>
      <h1 className="mt-3 text-3xl font-black text-gray-950">Page not found</h1>
      <p className="mt-2 text-sm font-medium text-gray-500">The page you opened is not available in this store app.</p>
      <Link
        to={paths.store}
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-500 px-5 py-2.5 font-medium text-accent-900 shadow-sm hover:bg-primary-600"
      >
        Back to Store
      </Link>
    </div>
  );
}
