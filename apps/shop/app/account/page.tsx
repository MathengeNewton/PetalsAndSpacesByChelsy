'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ShopHeader from '../components/ShopHeader';
import { useAuth } from '../context/AuthContext';

export default function AccountPage() {
  const router = useRouter();
  const { customer, token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = useMemo(() => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004', []);

  useEffect(() => {
    if (!authLoading && !customer) {
      router.replace('/login');
      return;
    }
    if (!token) return;
    fetch(`${apiUrl}/store/auth/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : []))
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [customer, token, authLoading, apiUrl, router]);

  if (authLoading || (!customer && loading)) {
    return (
      <div className="min-h-screen bg-shop-bg">
        <ShopHeader />
        <main className="max-w-2xl mx-auto px-4 py-12 flex justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-shop-accent border-t-transparent" />
        </main>
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="min-h-screen bg-shop-bg">
      <ShopHeader />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-shop-fg mb-2">My account</h1>
        <p className="text-shop-muted mb-6">
          {customer.email}
          {customer.name && ` · ${customer.name}`}
        </p>

        <h2 className="text-lg font-semibold text-shop-fg mb-4">Order history</h2>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-shop-accent border-t-transparent" />
          </div>
        ) : orders.length === 0 ? (
          <p className="text-shop-muted py-8">No orders yet.</p>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => {
              const total = Number(order.total);
              const currency = order.currency || 'KES';
              const itemCount = order.items?.reduce((s: number, i: any) => s + (i.quantity || 0), 0) ?? 0;
              return (
                <li key={order.id}>
                  <Link
                    href={`/order/${order.publicId}`}
                    className="block p-4 rounded-xl border border-shop-border bg-shop-card hover:border-shop-accent/50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-medium text-shop-fg">{order.publicId}</span>
                        <span className="ml-2 text-sm text-shop-muted">
                          {new Date(order.createdAt).toLocaleDateString()} · {itemCount} item{itemCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <span className="font-medium text-shop-fg">
                        {currency} {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <p className="text-sm text-shop-muted mt-1 capitalize">{order.status}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
