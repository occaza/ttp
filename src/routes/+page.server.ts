import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [{ data: categories }, { data: services }] = await Promise.all([
		locals.supabase
			.from('service_categories')
			.select('id, name, slug, description, icon, sort_order')
			.eq('is_active', true)
			.order('sort_order', { ascending: true }),
		locals.supabase
			.from('provider_services')
			.select('id, category_id, title, store_location, base_fee, price_unit, coverage_area')
			.eq('is_active', true)
			.order('created_at', { ascending: false })
			.limit(36)
	]);

	return {
		categories: categories ?? [],
		services: services ?? []
	};
};
