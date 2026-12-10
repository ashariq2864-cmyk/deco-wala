'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function VendorDashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [pkgForm, setPkgForm] = useState({
    category_id: 1,
    title: '',
    description: '',
    base_price: '',
    setup_duration_mins: 120,
    inclusions: '',
  });

  const loadData = async () => {
    const token = localStorage.getItem('decowala_token');
    const role = localStorage.getItem('decowala_role');
    if (!token || role !== 'VENDOR') {
      router.push('/login');
      return;
    }

    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        apiFetch('/bookings/vendor'),
        apiFetch('/categories'),
      ]);
      setBookings(bRes.data || []);
      setCategories(cRes.data || []);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await apiFetch(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setMsg(`Order #${bookingId} marked as ${newStatus}`);
      loadData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleCreatePackage = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/packages', {
        method: 'POST',
        body: JSON.stringify({
          ...pkgForm,
          category_id: Number(pkgForm.category_id),
          base_price: Number(pkgForm.base_price),
          setup_duration_mins: Number(pkgForm.setup_duration_mins),
        }),
      });
      setMsg('New decoration package published live!');
      setPkgForm({ category_id: 1, title: '', description: '', base_price: '', setup_duration_mins: 120, inclusions: '' });
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('decowala_token');
    localStorage.removeItem('decowala_role');
    localStorage.removeItem('decowala_profile');
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-lg font-bold text-white">DW</span>
            <span className="text-xl font-extrabold text-slate-900">Decorator Studio</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/" className="text-slate-600 hover:text-rose-600">View Storefront</Link>
            <button onClick={handleLogout} className="text-red-600 hover:underline">Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 space-y-10">
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
            {msg}
          </div>
        )}

        {/* Incoming Orders */}
        <section>
          <h1 className="text-2xl font-extrabold text-slate-900">Incoming Event Bookings ({bookings.length})</h1>
          {loading ? (
            <p className="mt-4 text-slate-500">Loading orders...</p>
          ) : bookings.length === 0 ? (
            <p className="mt-4 rounded-xl bg-white p-6 text-sm text-slate-500 border border-slate-200">No bookings assigned yet.</p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {bookings.map((b) => (
                <div key={b.booking_id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{b.status}</span>
                    <span className="text-sm font-extrabold text-slate-900">₹{b.total_amount}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{b.package_title}</h2>
                  <p className="text-xs text-slate-600">
                    Customer: <strong>{b.customer_name}</strong> ({b.customer_phone})
                  </p>
                  <p className="text-xs text-slate-600">
                    Date: <strong>{String(b.event_date).slice(0, 10)}</strong> at <strong>{b.event_time}</strong>
                  </p>
                  <p className="text-xs text-slate-500">Venue: {b.venue_address}</p>
                  {b.special_instructions && (
                    <p className="rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                      <strong>Notes:</strong> {b.special_instructions}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    {['IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map((st) => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(b.booking_id, st)}
                        className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-900 hover:text-white"
                      >
                        Mark {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add New Package Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">Publish a New Decoration Package</h2>
          <form onSubmit={handleCreatePackage} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Category</label>
              <select
                value={pkgForm.category_id}
                onChange={(e) => setPkgForm({ ...pkgForm, category_id: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Package Title</label>
              <input
                required
                placeholder="e.g. Grand Rose Reception Entrance"
                value={pkgForm.title}
                onChange={(e) => setPkgForm({ ...pkgForm, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Base Price (₹)</label>
              <input
                type="number"
                required
                placeholder="4999"
                value={pkgForm.base_price}
                onChange={(e) => setPkgForm({ ...pkgForm, base_price: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Setup Time (Minutes)</label>
              <input
                type="number"
                required
                value={pkgForm.setup_duration_mins}
                onChange={(e) => setPkgForm({ ...pkgForm, setup_duration_mins: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-600">Description</label>
              <textarea
                rows={2}
                required
                value={pkgForm.description}
                onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-600">Inclusions (Comma Separated)</label>
              <input
                placeholder="e.g. 300 balloons, LED backdrop, entrance arch"
                value={pkgForm.inclusions}
                onChange={(e) => setPkgForm({ ...pkgForm, inclusions: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-rose-700">
                Publish Package Live
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}