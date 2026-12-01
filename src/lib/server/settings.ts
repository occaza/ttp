import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '#lib/types/database.types.js';

export interface PlatformSettings {
	allow_provider_registration: boolean;
	platform_name: string;
	support_phone: string;
	operational_status: 'active' | 'maintenance' | 'paused';
	bank_name: string;
	bank_account_number: string;
	bank_account_holder: string;
	qris_image_url: string;
	qris_merchant_name: string;
}

// In-memory fallback cache to ensure instant reactivity and zero downtime
let cachedSettings: PlatformSettings = {
	allow_provider_registration: false, // Default disabled per owner request
	platform_name: 'Titipin',
	support_phone: '08161666202',
	operational_status: 'active',
	bank_name: '',
	bank_account_number: '',
	bank_account_holder: '',
	qris_image_url: '',
	qris_merchant_name: ''
};

export async function getPlatformSettings(
	supabase?: SupabaseClient<Database>
): Promise<PlatformSettings> {
	if (!supabase) return { ...cachedSettings };

	try {
		const { data, error } = await supabase.from('platform_settings').select('*');

		if (!error && data && Array.isArray(data) && data.length > 0) {
			const settingsMap: Record<string, Json> = {};
			for (const row of data) {
				if (row.key) {
					settingsMap[row.key] = row.value;
				}
			}

			if (typeof settingsMap.allow_provider_registration === 'boolean') {
				cachedSettings.allow_provider_registration = settingsMap.allow_provider_registration;
			}
			if (typeof settingsMap.platform_name === 'string') {
				cachedSettings.platform_name = settingsMap.platform_name;
			}
			if (typeof settingsMap.support_phone === 'string') {
				cachedSettings.support_phone = settingsMap.support_phone;
			}
			if (typeof settingsMap.bank_name === 'string') {
				cachedSettings.bank_name = settingsMap.bank_name;
			}
			if (typeof settingsMap.bank_account_number === 'string') {
				cachedSettings.bank_account_number = settingsMap.bank_account_number;
			}
			if (typeof settingsMap.bank_account_holder === 'string') {
				cachedSettings.bank_account_holder = settingsMap.bank_account_holder;
			}
			if (typeof settingsMap.qris_image_url === 'string') {
				cachedSettings.qris_image_url = settingsMap.qris_image_url;
			}
			if (typeof settingsMap.qris_merchant_name === 'string') {
				cachedSettings.qris_merchant_name = settingsMap.qris_merchant_name;
			}
			if (
				settingsMap.operational_status === 'active' ||
				settingsMap.operational_status === 'maintenance' ||
				settingsMap.operational_status === 'paused'
			) {
				cachedSettings.operational_status = settingsMap.operational_status;
			}
		}
	} catch {
		// Table doesn't exist yet or query failed; safely use cached fallback
	}

	return { ...cachedSettings };
}

export async function updatePlatformSettings(
	supabase: SupabaseClient<Database> | undefined,
	newSettings: Partial<PlatformSettings>
): Promise<PlatformSettings> {
	cachedSettings = {
		...cachedSettings,
		...newSettings
	};

	if (supabase) {
		const now = new Date().toISOString();
		const rows = Object.entries(newSettings)
			.filter(([, value]) => value !== undefined)
			.map(([key, value]) => ({
				key,
				value: value as Json,
				updated_at: now
			}));

		if (rows.length > 0) {
			const { error } = await supabase.from('platform_settings').upsert(rows);
			if (error) {
				throw new Error(`Gagal menyimpan pengaturan ke database: ${error.message}`);
			}
		}
	}

	return { ...cachedSettings };
}
