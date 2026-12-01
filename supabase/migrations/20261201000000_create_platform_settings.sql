-- Create platform_settings table to persist admin settings (bank account, static QRIS, support phone, operational status)
CREATE TABLE IF NOT EXISTS public.platform_settings (
	key text PRIMARY KEY,
	value jsonb NOT NULL,
	updated_at timestamptz NOT NULL DEFAULT NOW()
);

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "platform_settings_read_all" ON public.platform_settings;
CREATE POLICY "platform_settings_read_all"
	ON public.platform_settings
	FOR SELECT
	USING (true);

DROP POLICY IF EXISTS "platform_settings_admin_write" ON public.platform_settings;
CREATE POLICY "platform_settings_admin_write"
	ON public.platform_settings
	FOR ALL
	USING (
		EXISTS (
			SELECT 1 FROM public.profiles p
			WHERE p.id = auth.uid() AND p.role = 'admin'
		)
		OR EXISTS (
			SELECT 1 FROM public.user_roles ur
			WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
		)
	)
	WITH CHECK (
		EXISTS (
			SELECT 1 FROM public.profiles p
			WHERE p.id = auth.uid() AND p.role = 'admin'
		)
		OR EXISTS (
			SELECT 1 FROM public.user_roles ur
			WHERE ur.user_id = auth.uid() AND ur.role = 'admin'
		)
	);
