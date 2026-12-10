'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const loadBookings = () => {
    const token = localStorage.getItem('decowala_token');
    if (!token) {
      router.push('/login');
      return;
    }
    setLoading(true);
    apiFetch('/bookings/my')
      .then((res) => setBookings(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleReviewSubmit = async (e, bookingId) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({ booking_id: bookingId, rating: Number(rating), comment }),
      });
      setReviewMsg('Review submitted and decorator rating updated!');
      setReviewingId(null);
      setComment('');
    } catch (err) {
      setReviewMsg(err.message);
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
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-lg font-bold text-white">DW</span>
            <span className="text-xl font-extrabold text-slate-900">Deco Wala</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/" className="text-slate-600 hover:text-rose-600">Browse Packages</Link>
            <button onClick={handleLogout} className="text-red-600 hover:underline">Logout</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-extrabold text-slate-900">My Decoration Bookings</h1>
        <p className="mt-1 text-sm text-slate-500">Track upcoming event setups and rate completed orders.</p>

        {reviewMsg && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {reviewMsg}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-6 text-slate-500">Loading your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-semibold text-slate-700">No bookings yet.</p>
            <Link href="/" className="mt-3 inline-block rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white">
              Explore Decoration Packages
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {bookings.map((b) => (
              <div key={b.booking_id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                      {b.status}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">{b.package_title}</h2>
                    <p className="text-sm text-slate-600">
                      Decorator: <strong>{b.business_name}</strong> ({b.vendor_phone})
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Event Date: <strong>{String(b.event_date).slice(0, 10)}</strong> at <strong>{b.event_time}</strong> • {b.venue_address}
                    </p>
                  </div>

                  <div className="text-right text-sm">
                    <p className="text-slate-500">Total: <strong className="text-slate-900">₹{b.total_amount}</strong></p>
                    <p className="text-emerald-700">Advance Paid: <strong>₹{b.advance_paid}</strong></p>
                  </div>
                </div>

                {b.status === 'COMPLETED' && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    {reviewingId === b.booking_id ? (
                      <form onSubmit={(e) => handleReviewSubmit(e, b.booking_id)} className="space-y-3">
                        <div className="flex items-center gap-3">
                          <label className="text-xs font-semibold uppercase text-slate-600">Rating:</label>
                          <select
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm"
                          >
                            <option value={5}>5 - Outstanding</option>
                            <option value={4}>4 - Great</option>
                            <option value={3}>3 - Good</option>
                            <option value={2}>2 - Fair</option>
                            <option value={1}>1 - Poor</option>
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          required
                          placeholder="Share feedback on setup quality and punctuality..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <button type="submit" className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white">
                            Submit Review
                          </button>
                          <button type="button" onClick={() => setReviewingId(null)} className="rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-semibold">
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => setReviewingId(b.booking_id)}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
                      >
                        Rate & Review Decorator
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}