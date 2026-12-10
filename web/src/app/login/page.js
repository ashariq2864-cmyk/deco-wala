'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [accountType, setAccountType] = useState('USER'); // 'USER' or 'VENDOR'
  const [form, setForm] = useState({
    full_name: '',
    business_name: '',
    owner_name: '',
    email: '',
    phone: '',
    password: '',
    city: 'Patna',
    service_areas: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let data;
      if (!isRegister) {
        data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: form.email,
            password: form.password,
            accountType,
          }),
        });
      } else if (accountType === 'USER') {
        data = await apiFetch('/auth/register/user', {
          method: 'POST',
          body: JSON.stringify({
            full_name: form.full_name,
            email: form.email,
            phone: form.phone,
            password: form.password,
            city: form.city,
          }),
        });
      } else {
        data = await apiFetch('/auth/register/vendor', {
          method: 'POST',
          body: JSON.stringify({
            business_name: form.business_name,
            owner_name: form.owner_name,
            email: form.email,
            phone: form.phone,
            password: form.password,
            city: form.city,
            service_areas: form.service_areas,
          }),
        });
      }

      localStorage.setItem('decowala_token', data.token);
      localStorage.setItem('decowala_role', accountType);
      localStorage.setItem('decowala_profile', JSON.stringify(data.profile || data.user || data.vendor));

      router.push(accountType === 'VENDOR' ? '/vendor' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="rounded-lg bg-rose-600 px-2.5 py-1 text-lg font-bold text-white">DW</span>
          <span className="text-xl font-extrabold text-slate-900">Deco Wala</span>
        </Link>

        {/* Account Type Toggle */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setAccountType('USER')}
            className={`rounded-lg py-2 transition ${accountType === 'USER' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'}`}
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => setAccountType('VENDOR')}
            className={`rounded-lg py-2 transition ${accountType === 'VENDOR' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600'}`}
          >
            Decorator / Vendor
          </button>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          {isRegister ? `Create ${accountType === 'VENDOR' ? 'Decorator' : 'Customer'} Account` : 'Welcome Back'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isRegister ? 'Fill in your details below to get started.' : 'Sign in to manage your bookings.'}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && accountType === 'USER' && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Full Name</label>
              <input name="full_name" required value={form.full_name} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          {isRegister && accountType === 'VENDOR' && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">Business / Studio Name</label>
                <input name="business_name" required value={form.business_name} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">Owner Name</label>
                <input name="owner_name" required value={form.owner_name} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Email</label>
            <input type="email" name="email" required value={form.email} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">Phone Number</label>
                <input name="phone" required value={form.phone} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">City</label>
                <select name="city" value={form.city} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="Patna">Patna</option>
                  <option value="Kolkata">Kolkata</option>
                  <option value="Kalyani">Kalyani</option>
                </select>
              </div>
            </>
          )}

          {isRegister && accountType === 'VENDOR' && (
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Service Areas (Localities)</label>
              <input name="service_areas" placeholder="e.g. Boring Road, Kankarbagh" value={form.service_areas} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Password</label>
            <input type="password" name="password" required value={form.password} onChange={handleChange} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => { setIsRegister(!isRegister); setError(''); }}
            className="font-semibold text-rose-600 hover:underline"
          >
            {isRegister ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}