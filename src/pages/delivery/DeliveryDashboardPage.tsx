import {MapPin, PackageCheck, Phone, Truck} from 'lucide-react';
import {Button} from '../../components/ui/Button';
import {Card} from '../../components/ui/Card';

const assignedOrders = [
  {
    id: 'Demo',
    customerName: 'No assigned orders yet',
    phone: '',
    address: 'Orders assigned from admin will appear here.',
    total: 0,
  },
];

export function DeliveryDashboardPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-black text-primary-900">Delivery View</h1>
        <p className="mt-1 text-sm font-medium text-gray-500">Mobile-first workflow for assigned local deliveries.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <Truck className="text-primary-700" size={22} />
          <p className="mt-3 text-2xl font-black">0</p>
          <p className="text-xs font-bold text-gray-500">Assigned</p>
        </Card>
        <Card className="p-4">
          <MapPin className="text-primary-700" size={22} />
          <p className="mt-3 text-2xl font-black">0</p>
          <p className="text-xs font-bold text-gray-500">Out for Delivery</p>
        </Card>
        <Card className="p-4">
          <PackageCheck className="text-primary-700" size={22} />
          <p className="mt-3 text-2xl font-black">0</p>
          <p className="text-xs font-bold text-gray-500">Delivered</p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-black">Assigned Orders</h2>
        {assignedOrders.map((order) => (
          <Card key={order.id} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-gray-400">Order {order.id}</p>
                <h3 className="mt-1 font-black">{order.customerName}</h3>
                <p className="mt-2 text-sm text-gray-500">{order.address}</p>
              </div>
              <p className="font-black text-primary-700">₹{order.total}</p>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" className="gap-2" disabled={!order.phone}>
                <Phone size={16} />
                Call
              </Button>
              <Button disabled>Mark Delivered</Button>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
