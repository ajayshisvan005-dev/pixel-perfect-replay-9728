import { describe,expect,it } from 'vitest';
import { assetSchema,complaintSchema,memberSchema,dashboardCounts,csv } from '@/lib/admin/schemas';
describe('ASSETX admin rules',()=>{
 it('counts working, damaged and under repair assets separately',()=>{
  expect(dashboardCounts([{status:'Working'},{status:'Working'},{status:'Damaged'},{status:'Under repair'}],[])).toMatchObject({total:4,working:2,damaged:1,repair:1});
 });
 it('counts pending complaints as all unresolved complaints',()=>{
  expect(dashboardCounts([],[{status:'Pending'},{status:'Assigned'},{status:'In progress'},{status:'Resolved'}])).toMatchObject({complaints:4,pending:3,resolved:1});
 });
 it('accepts exactly Low, Medium and High complaint priorities',()=>{
  const complaint={id:'123e4567-e89b-42d3-a456-426614174000',status:'Pending',assigned_to:''};
  for(const priority of ['Low','Medium','High'])expect(complaintSchema.safeParse({...complaint,priority}).success).toBe(true);
  expect(complaintSchema.safeParse({...complaint,priority:'Critical'}).success).toBe(false);
 });
 it('validates asset IDs and required asset details',()=>{
  const asset={id:'AST-900',name:'Projector',category:'AV Equipment',location:'Lab 2',serial_number:'EP-100',purchase_date:'2026-12-03',warranty_expiry:'',license_expiry:'',service_date:'',status:'Working'};
  expect(assetSchema.safeParse(asset).success).toBe(true);
  expect(assetSchema.safeParse({...asset,id:'invalid'}).success).toBe(false);
  expect(assetSchema.safeParse({...asset,name:''}).success).toBe(false);
 });
 it('does not allow adding administrators through the user invitation form',()=>{
  expect(memberSchema.safeParse({email:'assistant@example.edu',name:'Lab Assistant',role:'lab_assistant'}).success).toBe(true);
  expect(memberSchema.safeParse({email:'admin@example.edu',name:'Admin',role:'admin'}).success).toBe(false);
 });
 it('escapes CSV values and neutralizes spreadsheet formulas',()=>{
  expect(csv([{name:'=1+1',notes:'a,"b"'}])).toBe('"name","notes"\r\n"\'=1+1","a,""b"""');
 });
});