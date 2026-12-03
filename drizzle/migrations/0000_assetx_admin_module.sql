CREATE TYPE public.app_role AS ENUM ('admin','student','lab_assistant');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id,role));
GRANT SELECT ON public.user_roles TO authenticated; GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM public,anon; GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE TABLE public.admin_members(id uuid PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE, enabled boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.admin_members TO authenticated; GRANT ALL ON public.admin_members TO service_role;
ALTER TABLE public.admin_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY members_admin ON public.admin_members FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.admin_assets(id text PRIMARY KEY CHECK(id ~ '^AST-[0-9]+$'), name text NOT NULL CHECK(length(trim(name))>=2), category text NOT NULL, location text NOT NULL, serial_number text NOT NULL DEFAULT '', purchase_date date NOT NULL, warranty_expiry date, license_expiry date, service_date date, status text NOT NULL DEFAULT 'Working' CHECK(status IN ('Working','Damaged','Under repair')), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.admin_assets TO authenticated; GRANT SELECT ON public.admin_assets TO anon; GRANT ALL ON public.admin_assets TO service_role;
ALTER TABLE public.admin_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY assets_read ON public.admin_assets FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY assets_admin ON public.admin_assets FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.admin_complaints(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), asset_id text NOT NULL REFERENCES public.admin_assets(id) ON DELETE RESTRICT, title text NOT NULL CHECK(length(trim(title))>=3), description text NOT NULL CHECK(length(trim(description))>=10), status text NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending','Assigned','In progress','Resolved')), priority text NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low','Medium','High')), assigned_to uuid REFERENCES public.admin_members(id) ON DELETE SET NULL, photo_paths text[] NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.admin_complaints TO authenticated; GRANT ALL ON public.admin_complaints TO service_role;
ALTER TABLE public.admin_complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY complaints_admin ON public.admin_complaints FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX complaints_asset ON public.admin_complaints(asset_id); CREATE INDEX complaints_assignee ON public.admin_complaints(assigned_to);
CREATE TABLE public.admin_maintenance(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), asset_id text NOT NULL REFERENCES public.admin_assets(id) ON DELETE CASCADE, title text NOT NULL, service_date date NOT NULL, technician text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'Scheduled' CHECK(status IN ('Scheduled','In progress','Completed')), notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.admin_maintenance TO authenticated; GRANT SELECT ON public.admin_maintenance TO anon; GRANT ALL ON public.admin_maintenance TO service_role;
ALTER TABLE public.admin_maintenance ENABLE ROW LEVEL SECURITY;
CREATE POLICY maintenance_read ON public.admin_maintenance FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY maintenance_admin ON public.admin_maintenance FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE INDEX maintenance_asset ON public.admin_maintenance(asset_id);
CREATE TABLE public.admin_history(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), complaint_id uuid NOT NULL REFERENCES public.admin_complaints(id) ON DELETE CASCADE, detail text NOT NULL, actor_id uuid, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.admin_history TO authenticated; GRANT ALL ON public.admin_history TO service_role;
ALTER TABLE public.admin_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY history_admin ON public.admin_history FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE INDEX history_complaint ON public.admin_history(complaint_id);
CREATE TABLE public.admin_notifications(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), asset_id text NOT NULL REFERENCES public.admin_assets(id) ON DELETE CASCADE, kind text NOT NULL CHECK(kind IN ('Warranty','License')), expiry_date date NOT NULL, message text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(asset_id,kind,expiry_date));
GRANT SELECT,INSERT ON public.admin_notifications TO authenticated; GRANT ALL ON public.admin_notifications TO service_role;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY notifications_admin ON public.admin_notifications FOR ALL TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.log_admin_complaint() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.admin_history(complaint_id,detail,actor_id) VALUES(NEW.id,CASE WHEN TG_OP='INSERT' THEN 'Complaint registered · ' || NEW.status ELSE 'Status: ' || NEW.status || ' · Priority: ' || NEW.priority || ' · Assignee: ' || COALESCE(NEW.assigned_to::text,'Unassigned') END,auth.uid()); RETURN NEW; END $$;
CREATE TRIGGER admin_complaint_history AFTER INSERT OR UPDATE ON public.admin_complaints FOR EACH ROW EXECUTE FUNCTION public.log_admin_complaint();
CREATE FUNCTION public.register_admin_member() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.admin_members(id,name,email) VALUES(NEW.id,COALESCE(NEW.raw_user_meta_data->>'full_name',split_part(NEW.email,'@',1)),NEW.email) ON CONFLICT(id) DO NOTHING; INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'student') ON CONFLICT DO NOTHING; RETURN NEW; END $$;
CREATE TRIGGER assetx_member_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.register_admin_member();
CREATE POLICY photos_admin ON storage.objects FOR ALL TO authenticated USING(bucket_id='issue-photos' AND public.has_role(auth.uid(),'admin')) WITH CHECK(bucket_id='issue-photos' AND public.has_role(auth.uid(),'admin'));
INSERT INTO public.admin_assets(id,name,category,location,serial_number,purchase_date,warranty_expiry,license_expiry,service_date,status) VALUES
('AST-241','Epson EB-X06 Projector','AV Equipment','Academic Block A · Room 204','EPX06-24-00981','2024-08-18','2027-08-18',NULL,'2026-12-12','Working'),
('AST-187','HP LaserJet Pro MFP','IT Equipment','Administration · Faculty Office 3','HPM428-23-44182','2023-03-04','2027-03-04',NULL,'2026-12-04','Under repair'),
('AST-093','Dell Latitude 5440','IT Equipment','Technology Centre · Innovation Lab','DL5440-25-73819','2025-01-22','2028-01-22',NULL,'2027-01-19','Working'),
('AST-316','Daikin 1.5T Inverter AC','Facility','Technology Centre · Server Room','DKINV-24-61207','2024-07-11','2029-07-11',NULL,'2026-12-03','Damaged'),
('AST-402','MATLAB Campus License','Software','All Engineering Labs','ML-CAMPUS-2026-118','2026-03-01',NULL,'2027-02-28','2027-02-01','Working'),
('AST-128','Rigol DS1054Z Oscilloscope','Lab Equipment','Academic Block B · Electronics Lab 2','RG1054-22-90214','2022-09-09','2027-09-09',NULL,'2027-04-02','Working');
INSERT INTO public.admin_complaints(asset_id,title,description,status,priority) VALUES('AST-316','Cooling not maintaining temperature','Server room temperature rises above 27°C after 20 minutes of operation.','In progress','High'),('AST-187','Repeated paper jams','Paper jams at the rear tray after every three to four pages.','Pending','Medium');
INSERT INTO public.admin_maintenance(asset_id,title,service_date,technician,status,notes) VALUES('AST-241','Quarterly preventive service','2026-12-12','Campus AV Services','Scheduled','Inspect filters, lens assembly and ceiling mount.'),('AST-187','Paper feed assembly repair','2026-12-04','PrintCare Solutions','In progress','Replacement rollers ordered.'),('AST-093','Battery health check','2026-10-19','IT Support Cell','Completed','Battery health at 91%.'),('AST-316','Cooling fault diagnosis','2026-11-30','CoolPoint Engineering','In progress','Compressor relay fault identified.');