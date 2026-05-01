import {ShieldAlert} from 'lucide-react';
import {Link} from 'react-router-dom';
import {paths} from '../../app/paths';

export function AccessDeniedPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
        <ShieldAlert size={34} />
      </div>
      <h1 className="mt-5 text-3xl font-black text-gray-950">Restricted Area</h1>
      <p className="mt-2 text-sm font-medium text-gray-500">
        Admin and delivery screens require authenticated staff access. This client app keeps those routes locked until
        Supabase Auth policies are connected.
      </p>
      <Link
        to={paths.store}
        className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary-600 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-primary-700"
      >
        Back to Store
      </Link>
    </div>
  );
}
