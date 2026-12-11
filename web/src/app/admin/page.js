'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://deco-wala-api.onrender.com/api';

export default function AdminPortalPage() {
  const [adminKey, setAdminKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('vendors');

  const fetchOverview = async (keyToUse) => {
    setLoading(true);
    setError('');
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('decowala_token') : null;
      const res = await fetch(`${API_BASE}/admin/overview`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'x-admin-key': keyToUse
        }
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Invalid admin passphrase');
      }
      localStorage.setItem('decowala_admin_key', keyToUse);
      setOverview(json.data);
      setUnlocked(true);
    } catch (err) {
      setError(err.message || 'Access denied');
      setUnlocked(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('decowala_admin_key');
    if (saved) {
      setAdminKey(saved);
      fetchOverview(saved);
    }
  }, []);

  const handleUnlock = (e) => {
    e.preventDefault();
    fetchOverview(adminKey.trim());
  };

  const handleToggleVerify = async (vendorId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/vendors/${vendorId}/verify`, {
        method: 'PATCH',
        headers: { 'x-admin-key': adminKey }
      });
      const json = await res.json();
      if (json.success) {
        setOverview((prev) => ({
          ...prev,
          vendors: prev.vendors.map((v) =>
            v.vendor_id === vendorId ? { ...v, is_verified: json.data.is_verified } : v
          )
        }));
      }
    } catch (err) {
      alert('Failed to update vendor status');
    }
  };

  const handleTogglePackage = async (packageId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/packages/${packageId}/toggle`, {
        method: 'PATCH',
        headers: { 'x-admin-key': adminKey }
      });
      const json = await res.json();
      if (json.success) {
        setOverview((prev) => ({
          ...prev,
          packages: prev.packages.map((p) =>
            p.package_id === packageId ? { ...p, is_active: json.data.is_active } : p
          )
        }));
      }
    } catch (err) {
      alert('Failed to update package status');
    }
  };

  if (!unlocked) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <span className="inline-block rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white">
            ADMIN MODERATION
          </span>
          <h1 className="text-xl font-extrabold text-slate-900">Deco Wala Control Center</h1>
          <p className="text-xs text-slate-500">
            Verify local decorators, moderate listings, and monitor advance collections.
          </p>
          {error && (
            <div className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}
          <form onSubmit={handleUnlock} className="space-y-3">
            <input
              type="password"
              required
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="Enter Admin Passphrase (default: decowala-admin-2026)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
            >
              {loading ? 'Verifying...' : 'Open Admin Dashboard'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const { stats, vendors, packages, bookings } = overview;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Moderation Portal</h1>
          <p className="text-xs text-slate-500">Marketplace governance &amp; vendor verification</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs font-semibold text-slate-600 hover:text-rose-600">
            View Marketplace &rarr;
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem('decowala_admin_key');
              setUnlocked(false);
              setAdminKey('');
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            Lock Admin
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Verified Decorators</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {stats.verified_vendors} / {stats.total_vendors}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Active Packages</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.active_packages}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.total_bookings}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">25% Advances Collected</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            &#8377;{Number(stats.total_advance_collected).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {['vendors', 'packages', 'bookings'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-xs font-bold capitalize ${
              tab === t ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t} ({t === 'vendors' ? vendors.length : t === 'packages' ? packages.length : bookings.length})
          </button>
        ))}
      </div>

      {tab === 'vendors' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Packages</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors.map((v) => (
                <tr key={v.vendor_id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{v.business_name}</p>
                    <p className="text-xs text-slate-500">{v.owner_name} &bull; {v.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{v.city}</td>
                  <td className="px-4 py-3 text-slate-700">{v.package_count}</td>
                  <td className="px-4 py-3 text-slate-700">{Number(v.rating_avg || 0).toFixed(1)} ★</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        v.is_verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {v.is_verified ? 'Verified' : 'Pending Review'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleToggleVerify(v.vendor_id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white ${
                        v.is_verified ? 'bg-slate-600 hover:bg-slate-700' : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      {v.is_verified ? 'Revoke Badge' : 'Approve & Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'packages' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Decorator</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packages.map((p) => (
                <tr key={p.package_id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500">{p.category_name} &bull; {p.city}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.business_name}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    &#8377;{Number(p.base_price).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {p.is_active ? 'Live' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleTogglePackage(p.package_id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {p.is_active ? 'Hide Listing' : 'Publish Live'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Event &amp; Package</th>
                <th className="px-4 py-3">Customer &rarr; Vendor</th>
                <th className="px-4 py-3">Advance / Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.booking_id}>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{b.booking_id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{b.package_title}</p>
                    <p className="text-xs text-slate-500">{String(b.event_date).slice(0, 10)} &bull; {b.city}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    {b.customer_name} &rarr; <strong>{b.business_name}</strong>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-bold text-emerald-700">&#8377;{b.advance_paid}</span> / &#8377;{b.total_amount}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
