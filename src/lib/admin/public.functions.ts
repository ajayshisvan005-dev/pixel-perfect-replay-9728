import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
export const publicDashboard = createServerFn({ method: 'GET' }).handler(async () => {
 const url = process.env['SUPABASE_URL'];
 const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
 if (!url || !key) return { available: false as const, total: null, active: null, assets: [] };
 const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
  const headers = new Headers(init?.headers);
  if (key.startsWith('sb_')) headers.delete('Authorization');
  headers.set('apikey', key);
  return fetch(input, { ...init, headers, signal: AbortSignal.timeout(6000) });
 } } });
 const [total, active, recent] = await Promise.all([
  client.from('admin_assets').select('id', { count: 'exact', head: true }),
  client.from('admin_assets').select('id', { count: 'exact', head: true }).eq('status', 'Working'),
  client.from('admin_assets').select('id,name,category,location,status').order('created_at', { ascending: false }).limit(4),
 ]);
 if (total.error || active.error || recent.error) return { available: false as const, total: null, active: null, assets: [] };
 return { available: true as const, total: total.count ?? 0, active: active.count ?? 0, assets: recent.data ?? [] };
});
export const publicAsset=createServerFn({method:'GET'}).inputValidator((v:unknown)=>z.string().regex(/^AST-\d+$/).parse(v)).handler(async ({data})=>{const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Equipment unavailable.');const s=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});const {data:asset,error}=await s.from('admin_assets').select('id,name,category,location,serial_number,purchase_date,warranty_expiry,license_expiry,service_date,status').eq('id',data).maybeSingle();if(error)throw new Error('Equipment unavailable.');const {data:maintenance}=await s.from('admin_maintenance').select('id,title,service_date,status').eq('asset_id',data).order('service_date',{ascending:false});return {asset,maintenance:maintenance??[]};});
