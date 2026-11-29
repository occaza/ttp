import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const [{ data: categories, error }, { data: services }] = await Promise.all([
		locals.supabase
			.from('service_categories')
			.select('*')
			.eq('is_active', true)
			.order('sort_order', { ascending: true }),
		locals.supabase
			.from('provider_services')
			.select(
				'id, category_id, title, store_location, base_fee, pricing_type, price_unit, coverage_area'
			)
			.eq('is_active', true)
			.order('created_at', { ascending: false })
	]);

	const servicesByCategory: Record<
		string,
		Array<{
			id: string;
			title: string;
			store_location: string | null;
			base_fee: number;
			pricing_type: string;
			price_unit: string;
			coverage_area: string;
		}>
	> = {};

	for (const svc of services || []) {
		if (!servicesByCategory[svc.category_id]) {
			servicesByCategory[svc.category_id] = [];
		}
		servicesByCategory[svc.category_id].push({
			id: svc.id,
			title: svc.title,
			store_location: svc.store_location ?? null,
			base_fee: svc.base_fee,
			pricing_type: svc.pricing_type ?? 'flat',
			price_unit: svc.price_unit ?? 'pesanan',
			coverage_area: svc.coverage_area
		});
	}

	return {
		categories: !error && categories ? categories : [],
		servicesByCategory,
		totalActiveServices: services?.length ?? 0
	};
};
