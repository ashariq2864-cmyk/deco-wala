'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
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

    apiFetch(`/packages/${packageId}`)
      .then((res) => {
        if (!res.data) {
          setError('Decoration package not found.');
        } else {
          setPkg(res.data);
          setCity(res.data.city || '');
        }
      })
      .catch((err) => setError(err.message || 'Failed to load package details.'))
      .finally(() => setLoadingPkg(false));
  }, [packageId, router]);

  const finalizeBooking = async (paymentPayload) => {
    await apiFetch('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        package_id: packageId,
        event_date: eventDate,
        event_time: eventTime,
        venue_address: venueAddress,
        city,
        special_instructions: specialInstructions,
        ...paymentPayload
      })
    });
    router.push('/bookings');
  };

  const handleAdvanceCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const orderRes = await apiFetch('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ package_id: packageId, event_date: eventDate })
      });

      if (orderRes.mode === 'RAZORPAY' && typeof window !== 'undefined' && window.Razorpay) {
        const options = {
          key: orderRes.key_id,
          amount: orderRes.amount,
          currency: orderRes.currency,
          name: 'Deco Wala',
          description: `25% Advance - ${orderRes.package_title}`,
          order_id: orderRes.order_id,
          handler: async function (response) {
            try {
              await finalizeBooking({
                mode: 'RAZORPAY',
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              });
            } catch (verifyErr) {
              setError(verifyErr.message || 'Payment verification failed.');
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: function () {
              setSubmitting(false);
            }
          },
          theme: { color: '#e11d48' }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        // Test-mode instant advance confirmation
        await finalizeBooking({
          mode: 'TEST_SIMULATED',
          razorpay_order_id: orderRes.order_id,
          razorpay_payment_id: `pay_test_${Date.now()}`
        });
      }
    } catch (err) {
      setError(err.message || 'Could not start advance checkout.');
      setSubmitting(false);
    }
  };

  if (loadingPkg) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center text-slate-600">
        Loading checkout details...
      </main>
    );
  }

  if (!pkg) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="mb-4 font-medium text-rose-600">{error || 'Package not found.'}</p>
        <Link href="/" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Back to Packages
        </Link>
      </main>
    );
  }

  const totalPrice = Number(pkg.base_price);
  const advanceAmount = Number((totalPrice * 0.25).toFixed(2));
  const balanceDue = Number((totalPrice - advanceAmount).toFixed(2));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <Link href={`/package/${pkg.package_id}`} className="text-sm font-medium text-rose-600 hover:underline">
        &larr; Back to Package Details
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-5">
        <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm h-fit space-y-3">
          {pkg.cover_image_url && (
            <img
              src={pkg.cover_image_url}
              alt={pkg.title}
              className="h-40 w-full rounded-xl object-cover"
            />
          )}
          <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
            {pkg.category_name || 'Event Decoration'}
          </span>
          <h1 className="text-lg font-bold text-slate-900">{pkg.title}</h1>
          <p className="text-xs text-slate-500">By {pkg.business_name} &bull; {pkg.city}</p>

          <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Total Package Price</span>
              <span className="font-semibold">&#8377;{totalPrice.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>25% Booking Advance (Pay Now)</span>
              <span>&#8377;{advanceAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Balance After Setup</span>
              <span>&#8377;{balanceDue.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleAdvanceCheckout}
          className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Event Details &amp; 25% Advance Checkout</h2>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Event Date *</label>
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Setup Ready Time *</label>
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Venue Address *</label>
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
            <label className="mb-1 block text-xs font-semibold text-slate-700">Special Instructions</label>
            <textarea
              rows={2}
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              placeholder="Optional theme colors, custom banner text..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting
              ? 'Processing Advance Payment...'
              : `Pay ₹${advanceAmount.toLocaleString('en-IN')} Advance & Confirm Booking`}
          </button>
        </form>
      </div>
    </main>
  );
}
