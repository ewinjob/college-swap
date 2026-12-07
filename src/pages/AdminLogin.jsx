import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaLock, FaShieldAlt, FaSpinner } from 'react-icons/fa';
import { adminLoginAPI } from '../services/apiService';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await adminLoginAPI({ email: email.trim(), password });
      sessionStorage.setItem('token', response.data.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not sign in. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12 text-white">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" /><div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />
      <section className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl shadow-black/30 backdrop-blur sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 transition hover:text-white"><FaArrowLeft /> Return to CollegeSwap</Link>
        <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-2xl text-sky-300 ring-1 ring-sky-400/20"><FaShieldAlt /></div>
        <h1 className="mt-5 text-2xl font-black tracking-tight">Admin sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">Use the administrator credentials configured for this server.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-3.5 py-3 text-xs font-semibold text-rose-200">{error}</p>}
          <label className="block text-xs font-bold text-slate-300">Admin email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-400 focus:ring-4 focus:ring-sky-500/10" placeholder="admin@collegeSwap.local" /></label>
          <label className="block text-xs font-bold text-slate-300">Password<div className="relative mt-2"><FaLock className="absolute left-3.5 top-3.5 text-slate-500" /><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-sky-400 focus:ring-4 focus:ring-sky-500/10" placeholder="Your admin password" /></div></label>
          <button type="submit" disabled={loading} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-sky-500 to-blue-600 px-4 py-3.5 text-sm font-black text-white shadow-lg shadow-sky-900/30 transition hover:from-sky-400 hover:to-blue-500 disabled:cursor-wait disabled:opacity-60">{loading && <FaSpinner className="animate-spin" />}{loading ? 'Signing in…' : 'Continue to admin panel'}</button>
        </form>
        <p className="mt-5 border-t border-slate-800 pt-4 text-[10px] leading-relaxed text-slate-500">Admin sessions expire automatically after 8 hours.</p>
      </section>
    </main>
  );
}
