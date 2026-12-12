import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Sparkles, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (targetEmail, targetPassword) => {
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!targetPassword) {
      setError('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login({ email: targetEmail, password: targetPassword });
      if (redirectParam) {
        navigate(redirectParam);
      } else {
        navigate(
          user.role === 'organization' ? '/dashboard/organization' : '/dashboard/volunteer'
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-cream-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 border border-forest-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-forest-800">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            Welcome Back
          </span>
          <h1 className="font-display text-3xl font-extrabold text-forest-950">
            Sign in to Voluntra
          </h1>
          <p className="text-sm text-forest-800/80">
            Access your volunteer applications, upcoming shifts, or organization hub.
          </p>
        </div>

        <div className="rounded-3xl border border-cream-300 bg-white p-7 sm:p-8 shadow-elevated space-y-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-2xl border border-cream-300 bg-cream-50/70 px-4 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-forest-800">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50/70 pl-4 pr-11 py-3 text-sm text-forest-950 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-700/70 hover:text-forest-950 p-1"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-brand hover:bg-gradient-brand-hover px-6 py-3.5 text-sm font-semibold text-white shadow-soft hover:shadow-glow transition-all disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="border-t border-cream-200 pt-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-700">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              <span>Quick Demo Accounts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => performLogin('maya.patel@voluntra.org', 'Volunteer123!')}
                className="rounded-xl border border-forest-200 bg-forest-50/70 px-3 py-2.5 text-left hover:bg-forest-100/70 transition-colors"
              >
                <p className="text-xs font-bold text-forest-950">Volunteer Demo</p>
                <p className="text-[11px] text-forest-700 truncate">maya.patel@voluntra.org</p>
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => performLogin('connect@greenroots.org', 'OrgDemo123!')}
                className="rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2.5 text-left hover:bg-teal-100/70 transition-colors"
              >
                <p className="text-xs font-bold text-forest-950">Organization Demo</p>
                <p className="text-[11px] text-teal-800 truncate">connect@greenroots.org</p>
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-forest-800/80">
            New to Voluntra?{' '}
            <Link to="/register" className="font-bold text-teal-700 hover:text-teal-900 underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
