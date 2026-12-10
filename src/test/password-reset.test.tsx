import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PasswordReset } from '@/components/admin/PasswordReset';
import { AdminSessionContext } from '@/components/admin/SessionContext';

const auth = vi.hoisted(() => ({ getSession: vi.fn(), verifyOtp: vi.fn(), updateUser: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth } }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));

function mount() {
  return render(<AdminSessionContext.Provider value={{ signedIn: true, passwordRecovery: true }}><PasswordReset /></AdminSessionContext.Provider>);
}
describe('Administrator password recovery', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/reset-password');
    auth.getSession.mockResolvedValue({ data: { session: { user: { id: 'admin' } } }, error: null });
    auth.updateUser.mockResolvedValue({ error: null });
  });
  it('saves a new password with the recovery session and stays on the confirmation page', async () => {
    mount();
    fireEvent.change(await screen.findByLabelText('New password'), { target: { value: 'RecoveryTest123' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'RecoveryTest123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));
    await screen.findByRole('heading', { name: 'Password saved' });
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'RecoveryTest123' });
    expect(window.location.pathname).toBe('/reset-password');
  });
  it('does not save mismatched passwords', async () => {
    mount();
    fireEvent.change(await screen.findByLabelText('New password'), { target: { value: 'RecoveryTest123' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'DifferentTest123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));
    expect(auth.updateUser).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
  it('does not offer password saving without a valid session', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    mount();
    await screen.findByRole('alert');
    expect(screen.queryByRole('button', { name: 'Save password' })).not.toBeInTheDocument();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
  it('verifies an email token before enabling password saving', async () => {
    window.history.replaceState(null, '', '/reset-password?token_hash=test-link&type=recovery');
    auth.verifyOtp.mockResolvedValue({ error: null });
    mount();
    await waitFor(() => expect(auth.verifyOtp).toHaveBeenCalledWith({ token_hash: 'test-link', type: 'recovery' }));
    await screen.findByLabelText('New password');
    expect(window.location.search).toBe('');
  });
});