import { createFileRoute } from '@tanstack/react-router';
import { AdminAssets } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/assets')({validateSearch:(search:Record<string,unknown>):{status?:string}=>({status:typeof search['status']==='string'&&['All','Working','Damaged','Under repair'].includes(search['status'])?search['status']:'All'}),head:()=>adminHead('Asset management'),component:AdminAssets});
