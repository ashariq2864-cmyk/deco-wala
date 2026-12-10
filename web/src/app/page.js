'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [packages, setPackages] = useState([]);
  const [city, setCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load categories on mount
  useEffect(() => {
    apiFetch('/categories')
      .then((res) => setCategories(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  // Load packages whenever filters change
  useEffect(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (selectedCategory) params.append('category', selectedCategory);
    if (maxPrice) params.append('maxPrice', maxPrice);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    apiFetch(`/packages${queryString}`)
      .then((res) => setPackages(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [city, selectedCategory, maxPrice]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-lg font-bold text-white">DW</span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">Deco Wala</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/bookings" className="text-slate-600 hover:text-rose-600">
              My Bookings
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-rose-600 px-4 py-2 text-white transition hover:bg-rose-700"
            >
              Login / Sign Up
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero & Search Bar */}
      <section className="bg-gradient-to-br from-rose-600 via-pink-600 to-amber-500 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Book Trusted Local Decorators in Minutes
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-rose-100 sm:text-lg">
            Transparent pricing, verified local artists, and hassle-free setups for birthdays, weddings, Haldi, and corporate events.
          </p>

          {/* Filter Box */}
          <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-3 rounded-2xl bg-white p-4 text-left text-slate-800 shadow-xl sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              >
                <option value="">All Cities</option>
                <option value="Patna">Patna</option>
                <option value="Kolkata">Kolkata</option>
                <option value="Kalyani">Kalyani</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Occasion / Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Max Budget (₹)
              </label>
              <input
                type="number"
                placeholder="e.g. 5000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Package Grid */}
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            Available Decoration Packages {!loading && `(${packages.length})`}
          </h2>
          {(city || selectedCategory || maxPrice) && (
            <button
              onClick={() => {
                setCity('');
                setSelectedCategory('');
                setMaxPrice('');
              }}
              className="text-sm font-semibold text-rose-600 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Could not load packages ({error}). Make sure your backend server is running on port 5000.
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading decoration packages...</p>
        ) : packages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-slate-700">No packages match your current filters.</p>
            <p className="mt-1 text-sm text-slate-500">Try clearing the city or increasing your budget limit.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.package_id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-48 w-full bg-slate-200">
                  <img
                    src={pkg.cover_image_url}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow">
                    {pkg.category_name}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-rose-600">{pkg.business_name}</span>
                      <span>{pkg.city} • {pkg.setup_duration_mins} mins</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">{pkg.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{pkg.description}</p>
                    {pkg.inclusions && (
                      <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Includes:</span> {pkg.inclusions}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <span className="text-xs text-slate-500">Starting at</span>
                      <p className="text-xl font-extrabold text-slate-900">
                        ₹{Number(pkg.base_price).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <Link
                      href={`/book/${pkg.package_id}`}
                      className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
