import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { authService } from '../services/authService';
import { AuthMode } from '../types';
import { ASSETS } from '../assets';

export const AuthPage: React.FC = () => {
  const { login, signUp, loginWithGoogle } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const resetFormState = () => {
    setErrorMessage(null);
    setResetSuccess(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    try {
      setIsLoading(true);
      await login(email, password);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!name.trim()) {
      setErrorMessage('Please provide your full name.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    try {
      setIsLoading(true);
      await signUp(name, email, password);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Account creation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormState();

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    try {
      setIsLoading(true);
      await authService.resetPassword(email);
      setResetSuccess(true);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Password reset failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    resetFormState();
    try {
      setIsLoading(true);
      await loginWithGoogle();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Full-screen interior photography background */}
      <div className="absolute inset-0 z-0">
        <img
          src={ASSETS.authBg}
          alt="Luxury architectural interior"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-1000 ease-out"
        />
        {/* Subtle dark & blurred overlay for readability */}
        <div className="absolute inset-0 bg-[#1E1B18]/50 backdrop-blur-md" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B18]/80 via-transparent to-[#1E1B18]/30" />
      </div>

      {/* Centered Premium Login Card */}
      <div className="relative z-10 w-full max-w-md bg-[#FAF8F5]/95 backdrop-blur-md rounded-3xl border border-[#E6DFD5]/80 p-8 sm:p-10 shadow-2xl transition-all">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-baseline gap-1.5 mb-3">
            <span className="font-serif text-3xl font-bold tracking-tight text-[#1E1B18]">
              AirSpace
            </span>
            <span className="text-xs font-sans font-semibold tracking-widest text-[#B28B67] uppercase">
              AI
            </span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#1E1B18] tracking-tight">
            {mode === 'login' && 'Design your space.'}
            {mode === 'signup' && 'Create your sanctuary.'}
            {mode === 'forgot_password' && 'Reset your password.'}
          </h1>
          <p className="text-xs sm:text-sm text-[#797167] mt-1.5 font-normal">
            {mode === 'login' && 'Transform your room with AI-powered interior design.'}
            {mode === 'signup' && 'Join AirSpace to curate and reimagine architectural spaces.'}
            {mode === 'forgot_password' && 'Enter your email to receive recovery instructions.'}
          </p>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {/* Success for Forgot Password */}
        {resetSuccess && mode === 'forgot_password' && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <div className="leading-relaxed">
              A password reset link has been dispatched to <strong className="font-semibold">{email}</strong>. Check your inbox shortly.
            </div>
          </div>
        )}

        {/* =================================== */}
        {/* LOGIN FORM */}
        {/* =================================== */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#1E1B18]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    resetFormState();
                    setMode('forgot_password');
                  }}
                  className="text-xs text-[#B28B67] hover:text-[#9A7453] transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797167] hover:text-[#1E1B18] p-1 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#1E1B18] text-white text-sm font-medium hover:bg-[#332F2A] active:scale-[0.99] disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                'Login'
              )}
            </button>

            {/* Divider */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E6DFD5]" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="px-3 bg-[#FAF8F5] text-[#797167]">
                  or
                </span>
              </div>
            </div>

            {/* Google Action */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-white border border-[#E2D9CE] text-[#1E1B18] text-xs font-semibold hover:bg-[#F9F6F1] active:scale-[0.99] transition-all flex items-center justify-center gap-3 shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google
            </button>

            {/* Switch to SignUp */}
            <div className="pt-4 text-center">
              <span className="text-xs text-[#797167]">
                Don't have an account?{' '}
              </span>
              <button
                type="button"
                onClick={() => {
                  resetFormState();
                  setMode('signup');
                }}
                className="text-xs font-semibold text-[#1E1B18] hover:text-[#B28B67] transition-colors"
              >
                Create account
              </button>
            </div>
          </form>
        )}

        {/* =================================== */}
        {/* SIGN UP FORM */}
        {/* =================================== */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUpSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Charlotte Hayes"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="charlotte@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797167] hover:text-[#1E1B18] p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#797167] hover:text-[#1E1B18] p-1"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#1E1B18] text-white text-sm font-medium hover:bg-[#332F2A] active:scale-[0.99] disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                'Create Account'
              )}
            </button>

            {/* Google SignUp */}
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#E2D9CE] text-[#1E1B18] text-xs font-semibold hover:bg-[#F9F6F1] active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-xs"
            >
              Continue with Google
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  resetFormState();
                  setMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1B18] hover:text-[#B28B67] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to login
              </button>
            </div>
          </form>
        )}

        {/* =================================== */}
        {/* FORGOT PASSWORD FORM */}
        {/* =================================== */}
        {mode === 'forgot_password' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1E1B18] mb-1.5">
                Account Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-3 rounded-xl bg-[#F4EFEB] border border-[#E2D9CE] text-sm text-[#1E1B18] placeholder-[#A0988E] focus:outline-none focus:ring-2 focus:ring-[#B28B67] focus:bg-white transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || resetSuccess}
              className="w-full py-3.5 px-4 rounded-xl bg-[#1E1B18] text-white text-sm font-medium hover:bg-[#332F2A] active:scale-[0.99] disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : resetSuccess ? (
                'Link Dispatched'
              ) : (
                'Send Reset Link'
              )}
            </button>

            <div className="pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  resetFormState();
                  setMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1B18] hover:text-[#B28B67] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
