import React, { useState } from 'react';
import { authClient, type AuthUser } from '../services/apiClient';

interface AuthGateProps {
  onAuthenticated: (user: AuthUser) => void;
}

const AuthGate: React.FC<AuthGateProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'accept'>('login');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '').trim();

    try {
      if (mode === 'register') {
        const name = String(formData.get('name') || '').trim();
        const companyName = String(formData.get('companyName') || '').trim();
        const user = await authClient.registerCompany({
          companyName,
          name,
          email,
          password,
        });
        onAuthenticated(user);
      } else if (mode === 'accept') {
        await authClient.acceptInvite(email, password);
        const user = await authClient.login(email, password);
        onAuthenticated(user);
      } else {
        const user = await authClient.login(email, password);
        onAuthenticated(user);
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-gray-200 shadow-xl p-8">
        <h1 className="text-2xl font-black text-gray-900">BharatCRM</h1>
        <p className="text-sm text-gray-500 mt-1">
          {mode === 'register'
            ? 'Create your organization admin account'
            : mode === 'accept'
            ? 'Accept team invite and set your password'
            : 'Sign in to continue'}
        </p>

        <div className="mt-5 inline-flex rounded-xl bg-gray-100 p-1 text-xs font-bold">
          <button
            className={`px-3 py-2 rounded-lg ${mode === 'login' ? 'bg-white text-indigo-700' : 'text-gray-600'}`}
            onClick={() => setMode('login')}
            type="button"
          >
            Login
          </button>
          <button
            className={`px-3 py-2 rounded-lg ${mode === 'register' ? 'bg-white text-indigo-700' : 'text-gray-600'}`}
            onClick={() => setMode('register')}
            type="button"
          >
            Create Admin
          </button>
          <button
            className={`px-3 py-2 rounded-lg ${mode === 'accept' ? 'bg-white text-indigo-700' : 'text-gray-600'}`}
            onClick={() => setMode('accept')}
            type="button"
          >
            Accept Invite
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <input
                required
                name="companyName"
                placeholder="Company name"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                required
                name="name"
                placeholder="Admin full name"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </>
          )}

          <input
            required
            type="email"
            name="email"
            placeholder="Email"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            required
            type="password"
            name="password"
            placeholder={mode === 'accept' ? 'Set password' : 'Password'}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-bold disabled:opacity-60"
            type="submit"
          >
            {loading ? 'Please wait...' : mode === 'register' ? 'Create Admin Account' : mode === 'accept' ? 'Accept Invite' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AuthGate;
