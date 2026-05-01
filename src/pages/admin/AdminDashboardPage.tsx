import {Boxes, ClipboardList, IndianRupee, PackageCheck, Truck} from 'lucide-react';
import {Card} from '../../components/ui/Card';

const metrics = [
  {label: 'Today Orders', value: '0', icon: ClipboardList},
  {label: 'Pending Packing', value: '0', icon: PackageCheck},
  {label: 'Delivery Queue', value: '0', icon: Truck},
  {label: 'Sales Today', value: '₹0', icon: IndianRupee},
];

const modules = [
  'Products CRUD',
  'Variants & Stock',
  'Orders List',
  'Assign Delivery Boy',
  'Serviceable Pincodes',
  'Store Settings',
];

export function AdminDashboardPage() {
  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-black text-primary-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm font-medium text-gray-500">
          Operational shell for product, stock, order, and delivery management.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-gray-400">{metric.label}</p>
                  <p className="mt-2 text-3xl font-black">{metric.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <Icon size={22} />
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-black">MVP Admin Modules</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Card key={module} className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-50 text-accent-700">
                  <Boxes size={20} />
                </div>
                <p className="font-black">{module}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
