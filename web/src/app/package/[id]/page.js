'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function PackageDetailPage() {
  const params = useParams();
  const packageId = Number(params?.id);

  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!packageId) return;

    const loadPackageAndReviews = async () => {
      setLoading(true);
      try {
        const pkgRes = await apiFetch(`/packages/${packageId}`);
        const packageData = pkgRes.data;
        if (!packageData) {
          setError('Decoration package not found.');
          setLoading(false);
          return;
        }
        setPkg(packageData);

        if (packageData.vendor_id) {
          const revRes = await apiFetch(`/reviews/vendor/${packageData.vendor_id}`);
          setReviews(revRes.data || []);
        }
      } catch (err) {
        setError(err.message || 'Failed to load package details.');
      } finally {
        setLoading(false);
      }
    };

    loadPackageAndReviews();
  }, [packageId]);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center text-slate-600">
        Loading package details and reviews...
      </main>
    );
  }

  if (!pkg) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="mb-4 font-medium text-rose-600">{error || 'Package not found.'}</p>
        <Link href="/" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">
          Back to Packages
        </Link>
      </main>
    );
  }

  const inclusionItems = pkg.inclusions
    ? pkg.inclusions.split(',').map((item) => item.trim()).filter(Boolean)
    : [];

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <Link href="/" className="text-sm font-medium text-rose-600 hover:underline">
        &larr; Back to All Packages
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-5">
        <div className="md:col-span-3 space-y-6">
          {pkg.cover_image_url && (
            <img
              src={pkg.cover_image_url}
              alt={pkg.title}
              className="h-72 w-full rounded-2xl object-cover shadow-sm"
            />
          )}

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                {pkg.category_name || 'Event Decoration'}
              </span>
              <span className="text-xs text-slate-500">
                {pkg.city} &bull; {pkg.setup_duration_mins} mins setup
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {pkg.title}
            </h1>

            <p className="mt-1 text-sm font-semibold text-rose-600">
              {pkg.business_name}
              {pkg.rating_avg ? ` ★ ${Number(pkg.rating_avg).toFixed(1)}` : ' • Verified Decorator'}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              {pkg.description}
            </p>
          </div>

          {inclusionItems.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">What&apos;s Included in This Setup</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {inclusionItems.map((inc, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="font-bold text-emerald-600">&#10003;</span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">
              Verified Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                No reviews yet for {pkg.business_name}. Be the first to book and rate this setup!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.review_id} className="border-b border-slate-100 pb-4 last:border-none last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        {rev.customer_name || 'Verified Customer'}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                        {'★'.repeat(Number(rev.rating || 5))} ({rev.rating}/5)
                      </span>
                    </div>
                    {rev.comment && (
                      <p className="mt-1.5 text-sm text-slate-600">{rev.comment}</p>
                    )}
                    {rev.setup_photo_url && (
                      <img
                        src={rev.setup_photo_url}
                        alt="Customer event setup"
                        className="mt-2 h-32 w-48 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div>
              <span className="text-xs font-medium text-slate-500">Package Starting Price</span>
              <p className="text-3xl font-extrabold text-slate-900">
                &#8377;{Number(pkg.base_price).toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                25% advance (&#8377;{Math.round(Number(pkg.base_price) * 0.25).toLocaleString('en-IN')}) locks your event date
              </p>
            </div>

            <Link
              href={`/book/${pkg.package_id}`}
              className="block w-full rounded-xl bg-rose-600 py-3 text-center text-sm font-bold text-white hover:bg-rose-700"
            >
              Book This Package Now
            </Link>

            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">Decorator Details</p>
              <p>{pkg.business_name}</p>
              <p>City: {pkg.city}</p>
              <p>Estimated Setup Time: {pkg.setup_duration_mins} mins</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
