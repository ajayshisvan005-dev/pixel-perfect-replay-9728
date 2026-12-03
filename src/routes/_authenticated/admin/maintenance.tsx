import { createFileRoute } from '@tanstack/react-router';
import { AdminMaintenance } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/maintenance')({head:()=>adminHead('Maintenance and renewals'),component:AdminMaintenance});
