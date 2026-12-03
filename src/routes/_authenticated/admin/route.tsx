import { createFileRoute } from '@tanstack/react-router';
import { AdminShell } from '@/components/admin/AdminShell';
import { adminQuery } from '@/lib/admin/queries';
import { Button } from '@/components/ui/button';
export const Route=createFileRoute('/_authenticated/admin')({loader:({context})=>context.queryClient.ensureQueryData(adminQuery),component:AdminShell,errorComponent:({error})=><div className="mx-auto max-w-md p-10"><h1 className="font-display text-2xl">Admin access unavailable</h1><p role="alert" className="my-4 text-muted-foreground">{error instanceof Error ? error.message : 'Unable to load this workspace.'}</p><Button asChild variant="outline"><a href="/auth">Return to sign in</a></Button></div>,notFoundComponent:()=> <p>Admin page not found.</p>});
