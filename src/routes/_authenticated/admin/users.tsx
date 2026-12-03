import { createFileRoute } from '@tanstack/react-router';
import { AdminUsers } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/users')({head:()=>adminHead('User management'),component:AdminUsers});
