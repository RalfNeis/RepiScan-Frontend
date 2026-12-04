import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { HeartPulse, Lock, Mail, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const navigate = useNavigate();
  const { login, sessionExpired, clearSessionExpired } = useAuth();
  const [role, setRole] = useState<'admin' | 'staff' | 'radiologist'>('staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpRequired, setOtpRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await login(username, password, role, otpRequired ? otpToken : undefined, false);
      if (result.otpRequired) {
        setOtpRequired(true);
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.body?.error || err.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative">
      {sessionExpired && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) clearSessionExpired(); }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center animate-in fade-in zoom-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 mb-5">
              <AlertTriangle className="h-7 w-7 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Session Expired</h3>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              Your session timed out or was revoked from another device. Please sign in again to continue.
            </p>
            <Button className="w-full text-base font-medium" onClick={clearSessionExpired}>
              Acknowledge
            </Button>
          </div>
        </div>
      )}

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="rounded-full bg-teal-100 p-3">
            <HeartPulse className="h-10 w-10 text-teal-600" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Respiscan
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          AI-Powered Bacterial Pneumonia Detection
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-xl">
              {otpRequired ? 'Enter your 2FA code' : 'Sign in to your account'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!otpRequired && (
              <div className="flex bg-slate-100 p-1 rounded-lg mb-6">
                {(['staff', 'radiologist', 'admin'] as const).map(option => (
                  <button key={option} type="button" aria-pressed={role === option}
                    className={`flex-1 text-sm font-medium py-2 rounded-md capitalize ${role === option ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                    onClick={() => { setRole(option); setUsername(''); setPassword(''); setError(null); }}>
                    {option === 'admin' ? 'Administrator' : option}
                  </button>
                ))}
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleLogin}>
              {!otpRequired ? (
                <>
                  <Input
                    label="Email / Username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    icon={<Mail className="h-4 w-4" />}
                    placeholder={`Enter your ${role} email or username`}
                  />
                  <Input
                    label="Password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="h-4 w-4" />}
                    placeholder="••••••••"
                  />

                  {/* Security Notice for Clinical Workstation */}
                  <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-teal-600 shrink-0" />
                    <span>Secure clinical workstation. Sessions automatically lock after inactivity.</span>
                  </div>
                </>
              ) : (
                <Input
                  label="6-digit authentication code"
                  type="text"
                  required
                  value={otpToken}
                  onChange={(e) => setOtpToken(e.target.value)}
                  icon={<ShieldCheck className="h-4 w-4" />}
                  placeholder="123456"
                  autoFocus
                />
              )}

              <Button type="submit" className="w-full text-base" disabled={submitting}>
                {submitting ? 'Please wait…' : otpRequired ? 'Verify' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
