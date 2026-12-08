import { useState } from 'react';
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
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-12">
      <Card className="w-full max-w-md rounded-xl p-8 shadow-[0_16px_48px_rgba(0,0,0,0.45)] flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-container border border-primary/50 text-secondary"
          >
            <Network className="w-5 h-5" />
          </Link>
          <h1 className="font-headline text-headline-md text-on-surface">Welcome back</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Log in to continue your conversations on Niche Minds.
          </p>
        </div>

        <Button variant="secondary" onClick={handleGoogle} className="w-full">
          <KeyRound className="w-4 h-4" />
          <span>Continue with Google</span>
        </Button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-outline-variant" />
          <span className="font-label text-label-sm text-on-surface-variant">or with email</span>
          <div className="h-px flex-1 bg-outline-variant" />
        </div>

        {serverError && (
          <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Email</span>
            <input
              type="email"
              {...register('email')}
              placeholder="you@example.com"
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.email && <span className="text-body-sm text-error">{errors.email.message}</span>}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              {...register('password')}
              placeholder="Enter your password"
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            {errors.password && (
              <span className="text-body-sm text-error">{errors.password.message}</span>
            )}
          </label>

          <div className="flex items-center justify-end">
            <Link to="/forgot-password" className="font-label text-label-md text-secondary hover:underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full py-3">
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </Button>
        </form>

        <p className="text-center font-body text-body-sm text-on-surface-variant">
          New to Niche Minds?{' '}
          <Link to="/signup" className="font-label text-secondary hover:underline">
            Create a free account
          </Link>
        </p>
      </Card>
    </main>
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
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-12">
      <Card className="w-full max-w-md rounded-xl p-8 shadow-[0_16px_48px_rgba(0,0,0,0.45)] flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-container border border-primary/50 text-secondary"
          >
            <Network className="w-5 h-5" />
          </Link>
          <h1 className="font-headline text-headline-md text-on-surface">Join Niche Minds</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Free forever. Find your kind of curious.
          </p>
        </div>

        {serverError && (
          <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
            {serverError}
          </div>
        )}

        {confirmationSent ? (
          <div className="rounded bg-surface-container-high border border-success/50 p-4 text-body-md text-success flex flex-col gap-3">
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
              <span className="font-label text-label-md text-on-surface">Full name</span>
              <input
                type="text"
                {...register('fullName')}
                placeholder="Arjun Mohanty"
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
              {errors.fullName && (
                <span className="text-body-sm text-error">{errors.fullName.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Username</span>
              <input
                type="text"
                {...register('username')}
                placeholder="arjun_curious"
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
              {errors.username && (
                <span className="text-body-sm text-error">{errors.username.message}</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Email</span>
              <input
                type="email"
                {...register('email')}
                placeholder="arjun@example.com"
                className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none"
              />
              {errors.email && (
                <span className="text-body-sm text-error">{errors.email.message}</span>
              )}
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <input
                  type="password"
                  {...register('password')}
                  placeholder="Min 8 characters"
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                {errors.password && (
                  <span className="text-body-sm text-error">{errors.password.message}</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Confirm password</span>
                <input
                  type="password"
                  {...register('confirmPassword')}
                  placeholder="Repeat password"
                  className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
                {errors.confirmPassword && (
                  <span className="text-body-sm text-error">{errors.confirmPassword.message}</span>
                )}
              </label>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                {...register('agreeTerms')}
                className="mt-0.5 rounded bg-surface-container-low border-outline-variant text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface-variant">
                I agree to the{' '}
                <Link to="/privacy" className="text-secondary hover:underline">
                  Terms of Service &amp; Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.agreeTerms && (
              <span className="text-body-sm text-error">{errors.agreeTerms.message}</span>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full mt-2 py-3">
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>
        )}

        <p className="text-center font-body text-body-sm text-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className="font-label text-secondary hover:underline">
            Log in
          </Link>
        </p>
      </Card>
    </main>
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
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-12">
      <Card className="w-full max-w-md rounded-xl p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-2">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary-container border border-primary/50 text-secondary">
            <Lock className="w-5 h-5" />
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">Reset your password</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Enter your email address and we will send a password recovery link.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Email address</span>
            <input
              type="email"
              {...register('email')}
              placeholder="arjun@example.com"
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
            {errors.email && <span className="text-body-sm text-error">{errors.email.message}</span>}
          </label>

          <Button type="submit" disabled={isSubmitting} className="w-full py-3">
            {isSubmitting ? 'Sending...' : 'Send reset link'}
          </Button>
        </form>

        {sent && (
          <div className="rounded bg-surface-container-high border border-success/50 p-3 text-body-sm text-success">
            If an account exists for that email, a reset link has been sent.
          </div>
        )}

        <p className="text-center font-body text-body-sm text-on-surface-variant">
          <Link to="/login" className="font-label text-secondary hover:underline">
            Back to log in
          </Link>
        </p>
      </Card>
    </main>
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
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-md py-12">
      <Card className="w-full max-w-md rounded-xl p-8 flex flex-col gap-6">
        <h1 className="font-headline text-headline-md text-on-surface text-center">
          Create new password
        </h1>
        {error && (
          <div role="alert" className="rounded bg-error/10 border border-error/40 p-3 text-body-sm text-error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">New password</span>
            <input
              type="password"
              {...register('password')}
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
            {errors.password && (
              <span className="text-body-sm text-error">{errors.password.message}</span>
            )}
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Confirm password</span>
            <input
              type="password"
              {...register('confirmPassword')}
              className="w-full rounded bg-surface-container-low border border-outline-variant px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
            {errors.confirmPassword && (
              <span className="text-body-sm text-error">{errors.confirmPassword.message}</span>
            )}
          </label>
          <Button type="submit" disabled={isSubmitting} className="w-full py-3">
            Update password
          </Button>
        </form>
        {done && (
          <div className="rounded bg-surface-container-high border border-success/50 p-3 text-body-sm text-success flex justify-between items-center">
            <span>Password updated.</span>
            <Button size="sm" variant="secondary" onClick={() => navigate('/discover')}>
              Continue
            </Button>
          </div>
        )}
      </Card>
    </main>
  );
}
