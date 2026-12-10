import { createFileRoute } from '@tanstack/react-router';
import { PasswordReset } from '@/components/admin/PasswordReset';
import { adminHead } from '@/lib/admin/queries';

export const Route = createFileRoute('/reset-password')({
  head: () => adminHead('Reset administrator password'),
  component: PasswordReset,
});