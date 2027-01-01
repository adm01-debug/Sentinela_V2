-- Volta da 20270103120000_e661_ponto_somente_dp.sql
-- Devolve a escrita para authenticated (grants + 12 policies admin da
-- 20260315203611), remove o trigger/funcao de recusa e o comment novo.
-- As policies de leitura (view * in own company) nao foram tocadas pela ida.
\set ON_ERROR_STOP on

DROP TRIGGER IF EXISTS trg_ponto_somente_dp ON public.time_entries;
DROP TRIGGER IF EXISTS trg_ponto_somente_dp ON public.employee_status;
DROP TRIGGER IF EXISTS trg_ponto_somente_dp ON public.timesheets;
DROP TRIGGER IF EXISTS trg_ponto_somente_dp ON public.attendance_records;

DROP FUNCTION IF EXISTS public.ponto_somente_dp();

GRANT INSERT, UPDATE, DELETE ON public.time_entries TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.employee_status TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.timesheets TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.attendance_records TO authenticated;

CREATE POLICY IF NOT EXISTS "Admins can insert time_entries" ON public.time_entries FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can update time_entries" ON public.time_entries FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can delete time_entries" ON public.time_entries FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can insert employee_status" ON public.employee_status FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can update employee_status" ON public.employee_status FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can delete employee_status" ON public.employee_status FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can insert timesheets" ON public.timesheets FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can update timesheets" ON public.timesheets FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can delete timesheets" ON public.timesheets FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can insert attendance" ON public.attendance_records FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can update attendance" ON public.attendance_records FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY IF NOT EXISTS "Admins can delete attendance" ON public.attendance_records FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

COMMENT ON TABLE public.time_entries IS NULL;
COMMENT ON TABLE public.employee_status IS NULL;
COMMENT ON TABLE public.timesheets IS NULL;
COMMENT ON TABLE public.attendance_records IS NULL;
