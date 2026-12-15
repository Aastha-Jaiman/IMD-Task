'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import { preRegister, resendOtp, verifyOtp } from '@/services/authService';
import { getErrorMessage } from '@/utils/api';

const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: 'bg-slate-200 dark:bg-slate-700' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  const map = [
    { label: 'Too short', color: 'bg-rose-500' },
    { label: 'Weak', color: 'bg-orange-500' },
    { label: 'Fair', color: 'bg-amber-500' },
    { label: 'Good', color: 'bg-sky-500' },
    { label: 'Strong', color: 'bg-emerald-500' },
  ];
  return { score, ...map[score] };
};

export default function SignupForm() {
  const [step, setStep] = useState(1); // 1: Form, 2: OTP, 3: Submitted
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    otp: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const strength = useMemo(
    () => getPasswordStrength(formData.password),
    [formData.password]
  );

  useEffect(() => {
    if (step !== 2) return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      setResendCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg('');
  };

  const handlePreRegister = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return setErrorMsg('Full name is required');
    if (formData.password.length < 6) {
      return setErrorMsg('Password must be at least 6 characters');
    }

    try {
      setLoading(true);
      setErrorMsg('');
      await preRegister({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setStep(2);
      setOtpSecondsLeft(300);
      setResendCooldown(30);
      setMessage('A 6-digit verification code was sent to your email.');
      toast.success('OTP sent to your email!');
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to send OTP');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    try {
      setLoading(true);
      setErrorMsg('');
      await resendOtp(formData.email.trim());
      setOtpSecondsLeft(300);
      setResendCooldown(30);
      toast.success('New OTP sent to your email!');
    } catch (err) {
      const msg = getErrorMessage(err, 'Could not resend OTP');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!formData.otp.trim()) return setErrorMsg('Please enter the 6-digit OTP');
    try {
      setLoading(true);
      setErrorMsg('');
      await verifyOtp({
        email: formData.email.trim(),
        otp: formData.otp.trim(),
      });
      setStep(3);
      setMessage('Email verified! Your account is now awaiting admin approval.');
      toast.success('Verification complete!');
    } catch (err) {
      const msg = getErrorMessage(err, 'OTP verification failed');
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden flex flex-col items-center px-1 py-4">
      <div className="my-auto w-full max-w-md rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xl shadow-slate-900/5 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto">
            <UserPlus size={24} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Create Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Verify your email and request IMD Jaipur portal access
          </p>
        </div>

        {/* 3-Step Progress Stepper */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: 'Details' },
            { num: 2, label: 'Verify OTP' },
            { num: 3, label: 'Approval' },
          ].map((s) => {
            const done = step > s.num;
            const active = step === s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent'
                }`}
              >
                <span>{done ? '✓' : s.num}.</span>
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs sm:text-sm text-rose-600 dark:text-rose-400 font-medium text-center">
            {errorMsg}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handlePreRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="name"
                  placeholder="Dr. A. Sharma"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="At least 6 characters"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.password && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className={`h-1.5 rounded-full transition-colors ${
                          strength.score >= bar
                            ? strength.color
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Strength: {strength.label}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 shadow-lg shadow-sky-600/25 transition disabled:opacity-60"
            >
              {loading ? 'Sending Verification OTP...' : 'Send Verification OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25 text-xs text-sky-800 dark:text-sky-200 space-y-1">
              <p className="font-semibold">{message}</p>
              <p className="opacity-80">
                Email: <span className="font-bold">{formData.email}</span> • Expires in{' '}
                <span className="font-bold">{formatTimer(otpSecondsLeft)}</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                6-Digit OTP Code
              </label>
              <div className="relative">
                <KeyRound
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  name="otp"
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="Enter 6-digit OTP"
                  required
                  value={formData.otp}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-center tracking-[0.35em] font-bold text-base bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition disabled:opacity-60"
            >
              {loading ? 'Verifying OTP...' : 'Verify & Submit Request'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                <ArrowLeft size={14} />
                Edit Details
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || loading}
                className="inline-flex items-center gap-1 font-semibold text-sky-600 dark:text-sky-400 disabled:opacity-50"
              >
                <RefreshCw size={13} />
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="text-center space-y-4 py-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Request Submitted!
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {message} You will receive an email once an administrator approves your account.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                href="/"
                className="py-2.5 px-3 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Live Warnings
              </Link>
              <Link
                href="/login"
                className="py-2.5 px-3 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition"
              >
                Go to Login
              </Link>
            </div>
          </div>
        )}

        {step !== 3 && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Already registered?{' '}
            <Link
              href="/login"
              className="font-bold text-sky-600 dark:text-sky-400 hover:underline"
            >
              Sign in here
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
