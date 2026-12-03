import { createFileRoute } from '@tanstack/react-router';
import { AdminReports } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/reports')({head:()=>adminHead('Reports'),component:AdminReports});
