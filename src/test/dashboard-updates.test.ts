import { describe, expect, it } from 'vitest';
import { dashboardCounts } from '@/lib/admin/schemas';

describe('Dashboard inventory categories', () => {
  it('uses only Working assets for Active Assets', () => {
    expect(dashboardCounts([{status:'Working'},{status:'Damaged'},{status:'Under repair'}], []).working).toBe(1);
  });
  it('uses only Under repair assets for Maintenance Assets', () => {
    expect(dashboardCounts([{status:'Working'},{status:'Under repair'},{status:'Under repair'},{status:'Damaged'}], []).repair).toBe(2);
  });
  it('includes every unresolved status in Open Issues', () => {
    expect(dashboardCounts([], [{status:'Pending'},{status:'Assigned'},{status:'In progress'},{status:'Resolved'}]).pending).toBe(3);
  });
  it('shows zero, without fabricated offsets, for an empty inventory', () => {
    expect(dashboardCounts([], [])).toMatchObject({total:0,working:0,repair:0,pending:0});
  });
});
