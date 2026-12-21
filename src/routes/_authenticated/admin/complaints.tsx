import { createFileRoute } from '@tanstack/react-router';
import { AdminComplaints } from '@/components/admin/AdminPages';
import { adminHead } from '@/lib/admin/queries';
export const Route=createFileRoute('/_authenticated/admin/complaints')({validateSearch:(search:Record<string,unknown>):{status?:string}=>({status:typeof search['status']==='string'&&['All','Open','Pending','Assigned','In progress','Resolved'].includes(search['status'])?search['status']:'All'}),head:()=>adminHead('Complaint management'),component:AdminComplaints});
