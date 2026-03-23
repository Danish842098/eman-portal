import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, ArrowRight, Users } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useDemoUsers } from '../../hooks/useQueries';

const DEMO_ACCOUNTS = [
  { email: 'attorney@emanlegal.com', label: 'Sarah Mitchell', role: 'Attorney' },
  { email: 'paralegal@emanlegal.com', label: 'James Park', role: 'Paralegal' },
  { email: 'david.chen@example.com', label: 'David Chen', role: 'Client' },
];

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (loginEmail: string) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(loginEmail);
      if (user.role === 'client') {
        navigate('/portal/dashboard');
      } else {
        navigate('/firm/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-700 text-white flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <Scale className="w-8 h-8 text-teal-400" />
            <div>
              <h1 className="font-serif text-2xl">EMAN & Associates</h1>
              <p className="text-xs text-navy-300 tracking-wider uppercase">Professional Corporation</p>
            </div>
          </div>
          <h2 className="font-serif text-4xl leading-tight mb-4">
            E-2 Treaty Investor<br />Visa Portal
          </h2>
          <p className="text-navy-200 text-lg max-w-md">
            Secure case management for Canadian investors pursuing E-2 visas to the United States.
          </p>
        </div>
        <p className="text-navy-400 text-sm">
          Trusted by investors across Canada since 2018
        </p>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <Scale className="w-7 h-7 text-navy-700" />
            <h1 className="font-serif text-xl text-navy-700">EMAN & Associates</h1>
          </div>

          <h2 className="font-serif text-2xl text-gray-900 mb-2">Sign in to your portal</h2>
          <p className="text-stone-500 mb-8">Enter your email address to access your case.</p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleLogin(email);
            }}
          >
            <label className="label">Email address</label>
            <input
              type="email"
              className="input mb-4"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && (
              <p className="text-sm text-danger mb-4">{error}</p>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-10 pt-8 border-t border-stone-200">
            <div className="flex items-center gap-2 text-sm text-stone-400 mb-4">
              <Users className="w-4 h-4" />
              Demo accounts
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => handleLogin(acc.email)}
                  disabled={loading}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-stone-200 hover:border-teal-300 hover:bg-teal-50/50 transition-all text-left group"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">{acc.label}</p>
                    <p className="text-xs text-stone-400">{acc.email}</p>
                  </div>
                  <span className="badge badge-gray group-hover:badge-teal transition-all">
                    {acc.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
