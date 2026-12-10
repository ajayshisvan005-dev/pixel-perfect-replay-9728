import { useContext, useEffect, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { AdminSessionContext } from './SessionContext';

export function PasswordReset() {
  const { passwordRecovery } = useContext(AdminSessionContext);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const params = new URLSearchParams(window.location.search);
        const token_hash = params.get('token_hash');
        const type = params.get('type');
        if (token_hash && (type === 'recovery' || type === 'invite')) {
          const result = await supabase.auth.verifyOtp({ token_hash, type });
          if (result.error) throw result.error;
          window.history.replaceState(null, '', window.location.pathname);
        }
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (active) setReady(!!data.session);
      } catch {
        if (active) setError('This password link has expired or is invalid. Request a new link.');
      } finally {
        if (active) setChecking(false);
      }
    }
    void check();
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    if (password !== String(form.get('confirm') ?? '')) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const current_password = String(form.get('current') ?? '');
      const { error } = await supabase.auth.updateUser({ password, ...(!passwordRecovery && current_password ? { current_password } : {}) });
      if (error) throw error;
      setSaved(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Password could not be saved. Request a new reset link.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-area flex min-h-screen items-center bg-background px-6 py-12">
    <div className="mx-auto w-full max-w-md">
      <ShieldCheck className="mb-6 size-10 text-primary" />
      <p className="mb-2 text-xs font-semibold uppercase text-primary">ASSETX administrator</p>
      <h1 className="mb-6 font-display text-3xl font-semibold">{saved ? 'Password saved' : 'Set your password'}</h1>
      {checking ? <p role="status">Checking your password link…</p> : saved ? <><p role="status" className="mb-6 text-success">Your new password is ready to use.</p><Button asChild className="w-full"><Link to="/admin">Open admin workspace</Link></Button></> : ready ? <form onSubmit={submit} className="space-y-4">
        {!passwordRecovery && <label className="block text-sm">Current password<input className="admin-input mt-2" type="password" name="current" autoComplete="current-password" /></label>}
        <label className="block text-sm">New password<input className="admin-input mt-2" type="password" name="password" required minLength={8} autoComplete="new-password" /></label>
        <label className="block text-sm">Confirm password<input className="admin-input mt-2" type="password" name="confirm" required minLength={8} autoComplete="new-password" /></label>
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        <Button className="w-full" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save password'}</Button>
      </form> : <p role="alert" className="text-sm text-warning">{error || 'Open the password-reset email link to set your password. If it has expired, request a new one.'}</p>}
      {!saved && <Button asChild variant="link" className="mt-4"><Link to="/auth">Back to sign in</Link></Button>}
    </div>
  </main>;
}