import { queryOptions } from '@tanstack/react-query';
import { publicDashboard } from './public.functions';

export const publicDashboardQuery = queryOptions({
  queryKey: ['public-campus-dashboard'],
  queryFn: async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        publicDashboard(),
        new Promise<{available:false; total:null; active:null; assets:[]}>(resolve => {
          timer = setTimeout(() => resolve({available:false, total:null, active:null, assets:[]}), 10_000);
        }),
      ]);
    } catch {
      return {available:false as const, total:null, active:null, assets:[]};
    } finally { if (timer !== undefined) clearTimeout(timer); }
  },
  staleTime: 0,
  retry: false,
  refetchInterval: 30_000,
});