import { createFileRoute } from '@tanstack/react-router';
import { AdminComplaints } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/complaints')({head:()=>adminHead('Complaint management'),component:AdminComplaints});
