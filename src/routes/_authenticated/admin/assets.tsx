import { createFileRoute } from '@tanstack/react-router';
import { AdminAssets } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/assets')({head:()=>adminHead('Asset management'),component:AdminAssets});
