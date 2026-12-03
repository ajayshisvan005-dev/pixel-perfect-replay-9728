import { createFileRoute } from '@tanstack/react-router';
import { AdminDashboard } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/')({head:()=>adminHead('Campus overview'),component:AdminDashboard});
