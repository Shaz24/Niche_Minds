import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Lock, Network } from 'lucide-react';
import { z } from 'zod';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from '../../lib/validators';
import {
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updatePassword,
} from '../../services/auth.service';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Card } from '../../components/ui/primitives';

type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;
type ForgotForm = z.infer<typeof forgotPasswordSchema>;
type ResetForm = z.infer<typeof resetPasswordSchema>;

function AuthShell({
  label,
  title,
  subtitle,
  children,
}: {
  label: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#070A12] atmos-grid-bg flex flex-col items-center justify-center px-gutter-md py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 -translate-x-1/2 w-[720px] h-[380px] rounded-full bg-[#3156C4]/25 blur-[130px]"
      />

      <Card className="relative z-10 w-full max-w-md overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.65),0_0_50px_rgba(49,86,196,0.2)]">
        <div className="h-10 px-4 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F54]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBE32]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#2FC941]" />
          </div>
          <span className="font-mono text-[10px] tracking-widest uppercase text-[#7DA0FF]">
            {label}
          </span>
        </div>

        <div className="p-7 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0F1A38] border border-[#7DA0FF]/40 text-[#7DA0FF]"
            >
              <Network className="w-5 h-5" />
            </Link>
            <h1 className="font-headline text-headline-md text-white">{title}</h1>
            <p className="font-body text-body-md text-[#9AAAC2]">{subtitle}</p>
          </div>
          {children}
        </div>
      </Card>
    </main>
  );
}

const inputCls =
  'w-full rounded-xl bg-[#0B0F1A] border border-white/10 px-4 py-2.5 text-body-md text-white placeholder:text-[#9AAAC2]/50 focus:border-[#7DA0FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7DA0FF]/40';

export function LoginPage() {
  const navigate = useNavigate();
  const { isConfigured, refreshProfile } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginForm) => {
    setServerError(null);
    if (!isConfigured) {
      setServerError('Supabase is not configured. Add your credentials to .env first.');
      return;
    }
    try {
      await signInWithEmail(values);
      await refreshProfile();
      navigate('/discover');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to log in');
    }
  };

  const handleGoogle = async () => {
    setServerError(null);
    if (!isConfigured) {
      setServerError('Supabase is not configured. Add your credentials to .env first.');
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  return (
    <AuthShell
      label="NICHE MINDS • AUTH"
      title="Welcome back"
      subtitle="Log in to continue your conversations on Niche Minds."
    >
      <Button variant="secondary" onClick={handleGoogle} className="w-full">
        <KeyRound className="w-4 h-4 text-[#7DA0FF]" />
        <span>Continue with Google</span>
      </Button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="font-mono text-[11px] text-[#9AAAC2]">or with email</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      {serverError && (
        <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">Email</span>
          <input type="email" {...register('email')} placeholder="you@example.com" className={inputCls} />
          {errors.email && <span className="text-body-sm text-[#FF5F54]">{errors.email.message}</span>}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">Password</span>
          <input
            type="password"
            autoComplete="current-password"
            {...register('password')}
            placeholder="Enter your password"
            className={inputCls}
          />
          {errors.password && (
            <span className="text-body-sm text-[#FF5F54]">{errors.password.message}</span>
          )}
        </label>

        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="font-label text-label-md text-[#7DA0FF] hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full py-3">
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>

      <p className="text-center font-body text-body-sm text-[#9AAAC2]">
        New to Niche Minds?{' '}
        <Link to="/signup" className="font-label text-[#7DA0FF] hover:underline">
          Create a free account
        </Link>
      </p>
    </AuthShell>
  );
}

export function SignupPage() {
  const navigate = useNavigate();
  const { isConfigured, refreshProfile } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { agreeTerms: true },
  });

  const onSubmit = async (values: SignupForm) => {
    setServerError(null);
    if (!isConfigured) {
      setServerError('Supabase is not configured. Add your credentials to .env first.');
      return;
    }
    try {
      const res = await signUpWithEmail({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        username: values.username,
      });
      if (res.session) {
        await refreshProfile();
        navigate('/onboarding');
      } else {
        setConfirmationSent(true);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account');
    }
  };

  return (
    <AuthShell
      label="NICHE MINDS • REGISTER"
      title="Join Niche Minds"
      subtitle="Free forever. Find your kind of curious."
    >
      {serverError && (
        <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
          {serverError}
        </div>
      )}

      {confirmationSent ? (
        <div className="rounded-xl bg-[#2FC941]/10 border border-[#2FC941]/40 p-4 text-body-md text-[#2FC941] flex flex-col gap-3">
          <p>Check your inbox to verify your email address, then log in to begin onboarding.</p>
          <Link to="/login">
            <Button size="sm" variant="secondary">
              Go to log in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Full name
            </span>
            <input type="text" {...register('fullName')} placeholder="Arjun Mohanty" className={inputCls} />
            {errors.fullName && (
              <span className="text-body-sm text-[#FF5F54]">{errors.fullName.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Username
            </span>
            <input type="text" {...register('username')} placeholder="arjun_curious" className={inputCls} />
            {errors.username && (
              <span className="text-body-sm text-[#FF5F54]">{errors.username.message}</span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
              Email
            </span>
            <input type="email" {...register('email')} placeholder="arjun@example.com" className={inputCls} />
            {errors.email && (
              <span className="text-body-sm text-[#FF5F54]">{errors.email.message}</span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                Password
              </span>
              <input type="password" {...register('password')} placeholder="Min 8 chars" className={inputCls} />
              {errors.password && (
                <span className="text-body-sm text-[#FF5F54]">{errors.password.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
                Confirm
              </span>
              <input
                type="password"
                {...register('confirmPassword')}
                placeholder="Repeat password"
                className={inputCls}
              />
              {errors.confirmPassword && (
                <span className="text-body-sm text-[#FF5F54]">{errors.confirmPassword.message}</span>
              )}
            </label>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              {...register('agreeTerms')}
              className="mt-0.5 rounded bg-[#0B0F1A] border-white/20 text-[#7DA0FF] focus:ring-[#7DA0FF]"
            />
            <span className="font-body text-body-sm text-[#9AAAC2]">
              I agree to the{' '}
              <Link to="/privacy" className="text-[#7DA0FF] hover:underline">
                Terms of Service &amp; Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.agreeTerms && (
            <span className="text-body-sm text-[#FF5F54]">{errors.agreeTerms.message}</span>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full mt-2 py-3">
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
      )}

      <p className="text-center font-body text-body-sm text-[#9AAAC2]">
        Already have an account?{' '}
        <Link to="/login" className="font-label text-[#7DA0FF] hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { isConfigured } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (values: ForgotForm) => {
    setError(null);
    if (!isConfigured) {
      setError('Supabase is not configured.');
      return;
    }
    try {
      await sendPasswordReset(values.email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link');
    }
  };

  return (
    <AuthShell
      label="NICHE MINDS • RECOVERY"
      title="Reset your password"
      subtitle="Enter your email address and we will send a recovery link."
    >
      {error && (
        <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
            Email address
          </span>
          <input type="email" {...register('email')} placeholder="arjun@example.com" className={inputCls} />
          {errors.email && <span className="text-body-sm text-[#FF5F54]">{errors.email.message}</span>}
        </label>

        <Button type="submit" disabled={isSubmitting} className="w-full py-3">
          {isSubmitting ? 'Sending...' : 'Send reset link'}
        </Button>
      </form>

      {sent && (
        <div className="rounded-xl bg-[#2FC941]/10 border border-[#2FC941]/40 p-3 text-body-sm text-[#2FC941]">
          If an account exists for that email, a reset link has been sent.
        </div>
      )}

      <p className="text-center font-body text-body-sm text-[#9AAAC2]">
        <Link to="/login" className="font-label text-[#7DA0FF] hover:underline">
          Back to log in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (values: ResetForm) => {
    setError(null);
    try {
      await updatePassword(values.password);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password');
    }
  };

  return (
    <AuthShell
      label="NICHE MINDS • NEW PASSWORD"
      title="Create new password"
      subtitle="Choose a strong password of at least 8 characters."
    >
      <div className="flex justify-center">
        <Lock className="w-5 h-5 text-[#7DA0FF]" />
      </div>
      {error && (
        <div role="alert" className="rounded-xl bg-[#FF5F54]/10 border border-[#FF5F54]/40 p-3 text-body-sm text-[#FF5F54]">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
            New password
          </span>
          <input type="password" {...register('password')} className={inputCls} />
          {errors.password && (
            <span className="text-body-sm text-[#FF5F54]">{errors.password.message}</span>
          )}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#9AAAC2]">
            Confirm password
          </span>
          <input type="password" {...register('confirmPassword')} className={inputCls} />
          {errors.confirmPassword && (
            <span className="text-body-sm text-[#FF5F54]">{errors.confirmPassword.message}</span>
          )}
        </label>
        <Button type="submit" disabled={isSubmitting} className="w-full py-3">
          Update password
        </Button>
      </form>
      {done && (
        <div className="rounded-xl bg-[#2FC941]/10 border border-[#2FC941]/40 p-3 text-body-sm text-[#2FC941] flex justify-between items-center">
          <span>Password updated.</span>
          <Button size="sm" variant="secondary" onClick={() => navigate('/discover')}>
            Continue
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
