import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useContext, useState } from 'react';
import { Bell, LogOut, Menu, Moon, Settings, Sun, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/components/ui/dropdown-menu';
import { useAssetx } from './AssetxProvider';
import { AdminSessionContext } from '@/components/admin/SessionContext';
import { supabase } from '@/integrations/supabase/client';

export function HomeMenu() {
  const { theme, setTheme, notifications, logout } = useAssetx();
  const { signedIn } = useContext(AdminSessionContext);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const unread = notifications.filter(n => !n.read).length;
  async function signOut() {
    setBusy(true);
    try {
      if (signedIn) {
        await qc.cancelQueries({ queryKey: ['admin-records'] });
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        qc.removeQueries({ queryKey: ['admin-records'] });
      }
      logout();
      await navigate({ to: '/login' });
    } catch {
      toast.error('Could not sign out. Please try again.');
    } finally { setBusy(false); }
  }
  return <DropdownMenu>
    <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="relative size-10" aria-label="Open home menu"><Menu className="size-5"/>{unread > 0 && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-destructive"/>}</Button></DropdownMenuTrigger>
    <DropdownMenuContent align="end" sideOffset={8} className="w-60 max-w-[calc(100vw-2rem)] p-2">
      <DropdownMenuItem asChild className="min-h-10"><Link to="/profile"><UserRound/>My Profile</Link></DropdownMenuItem>
      <DropdownMenuItem asChild className="min-h-10"><Link to="/notifications"><Bell/>Notifications{unread > 0 && <span className="ml-auto text-xs text-primary">{unread}</span>}</Link></DropdownMenuItem>
      <DropdownMenuSeparator/>
      <DropdownMenuLabel className="text-xs text-muted-foreground">Theme Settings</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={theme} onValueChange={v => { if (v === 'light' || v === 'dark') setTheme(v); }}>
        <DropdownMenuRadioItem value="dark" className="min-h-10"><Moon/>Dark Mode</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="light" className="min-h-10"><Sun/>Light Mode</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator/>
      <DropdownMenuItem asChild className="min-h-10"><Link to="/settings"><Settings/>Account Settings</Link></DropdownMenuItem>
      <DropdownMenuItem disabled={busy} onSelect={() => void signOut()} className="min-h-10 text-destructive"><LogOut/>Logout</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}