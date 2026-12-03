import { queryOptions } from '@tanstack/react-query';
import { getAdminData } from './admin.functions';
export const adminQuery=queryOptions({queryKey:['admin-records'],queryFn:()=>getAdminData()});
export type AdminData=Awaited<ReturnType<typeof getAdminData>>;
export function adminHead(title:string){const description=`${title} for ASSETX campus asset administration.`;return {meta:[{title:`${title} · ASSETX Admin`},{name:'description',content:description},{property:'og:title',content:`${title} · ASSETX Admin`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]};}
