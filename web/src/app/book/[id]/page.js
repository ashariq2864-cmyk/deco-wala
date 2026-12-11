'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function BookPackagePage() {
  const params = useParams();
  const router = useRouter();
  const packageId = Number(params?.id);

  const [pkg, setPkg] = useState(null);
  const [loadingPkg, setLoadingPkg] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('18:00');
  const [city, setCity] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('decowala_token');
    if (!token) {
      router.push('/login');
      return;
    }

    apiFetch('/packages')
      .then((res) => {
        const list = res.data || [];
        const found = list.find((item) => Number(item.package_id) === packageId);
        if (!found) {
          setError('Decoration package not found.');
        } else {
          setPkg(found);
          setCity(found.city || '');
        }
      })
      .catch((err) => setError(err.message || 'Failed to load package details.'))
      .finally(() => setLoadingPkg(false));
  }, [packageId, router]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          package_id: packageId,
          event_date: eventDate,
          event_time: eventTime,
          venue_address: venueAddress,
          city,
          special_instructions: specialInstructions
        })
      });
      router.push('/bookings');
    } catch (err) {
      setError(err.message || 'Could not complete booking.');
      setSubmitting(false);
    }
  };

  if (loadingPkg) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center text-slate-600">
        Loading package details...
      </main>
    );
  }

  if (!pkg) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="mb-4 text-rose-600 font-medium">{error || 'Package not found.'}</p>
        <Link href="/" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Back to Packages
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="text-sm font-medium text-rose-600 hover:underline">
        &larr; Back to All Packages
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-5">
        <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit">
          {pkg.cover_image_url && (
            <img
              src={pkg.cover_image_url}
              alt={pkg.title}
              className="mb-4 h-44 w-full rounded-xl object-cover"
            />
          )}
          <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
            {pkg.category_name || 'Event Decoration'}
          </span>
          <h1 className="mt-2 text-xl font-bold text-slate-900">{pkg.title}</h1>
          <p className="mt-1 text-xs text-slate-500">
            By {pkg.business_name} &bull; {pkg.city} &bull; {pkg.setup_duration_mins} mins setup
          </p>
          <p className="mt-3 text-sm text-slate-600">{pkg.description}</p>
          {pkg.inclusions && (
            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              <span className="font-semibold">Includes:</span> {pkg.inclusions}
            </div>
          )}
          <div className="mt-4 border-t border-slate-100 pt-3 flex items-baseline justify-between">
            <span className="text-xs text-slate-500">Total Package Price</span>
            <span className="text-2xl font-extrabold text-slate-900">
              &#8377;{Number(pkg.base_price).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <form
          onSubmit={handleBookingSubmit}
          className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Complete Your Event Booking</h2>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Event Date *</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Setup Ready Time *</label>
              <input
                type="time"
                required
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Patna, Kolkata, Delhi"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Venue Address *</label>
            <textarea
              required
              rows={2}
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              placeholder="House/Flat No., Street, Landmark, Pin Code"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Special Instructions (Color theme, custom text, entry gate rules)
            </label>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Optional notes for the decorator..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting ? 'Confirming Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </main>
  );
}
