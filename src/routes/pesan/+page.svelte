<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Select } from '#lib/components/ui/select/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import {
		AlertCircle,
		ArrowLeft,
		Check,
		Info,
		MapPin,
		MessageSquare,
		Pencil,
		Phone,
		Plus,
		Receipt,
		ShieldCheck,
		Store,
		Trash2,
		User
	} from 'lucide-svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	interface ItemInput {
		id: string;
		name: string;
		quantity: number;
		unit: string;
		notes: string;
		estimated_price: number;
	}

	let selectedCategoryId = $state('');
	let selectedServiceId = $state('custom');
	let originName = $state('');
	let originAddress = $state('');
	let selectedAddressId = $state('manual');
	let recipientName = $state('');
	let recipientPhone = $state('');
	let manualAddressText = $state('');
	let customerNotes = $state('');
	let isSubmitting = $state(false);
	let initialized = $state(false);
	let showOriginEditor = $state(false);
	let confirmRemoveItemId = $state<string | null>(null);

	let items = $state<ItemInput[]>([
		{
			id: 'item-1',
			name: '',
			quantity: 1,
			unit: 'pcs',
			notes: '',
			estimated_price: 0
		}
	]);

	$effect(() => {
		if (initialized) return;
		initialized = true;

		selectedCategoryId = data.initialCategoryId || data.categories[0]?.id || 'custom';
		selectedServiceId = data.selectedService?.id || 'custom';
		showOriginEditor = !data.selectedService;
		originName = data.defaultOrigin || data.selectedService?.title || '';
		originAddress =
			data.selectedService?.store_location || data.selectedService?.coverage_area || '';
		selectedAddressId =
			data.addresses.find((a) => a.is_primary)?.id || data.addresses[0]?.id || 'manual';
		recipientName = data.profile?.full_name || '';
		recipientPhone = data.profile?.phone || '';
	});

	let lastFormError: string | undefined = undefined;
	$effect(() => {
		if (form?.error && form.error !== lastFormError) {
			lastFormError = form.error;
			toast.error(form.error);
		}
	});

	const categoryMap = $derived(new Map(data.categories.map((c) => [c.id, c])));

	const categoryOptions = $derived([
		...data.categories.map((cat) => ({
			value: cat.id,
			label: cat.name
		})),
		{ value: 'custom', label: 'Lainnya / Pesanan Kustom' }
	]);

	const servicesInCategory = $derived(
		selectedCategoryId === 'custom'
			? data.services
			: data.services.filter((s) => s.category_id === selectedCategoryId)
	);

	const serviceOptions = $derived([
		...servicesInCategory.map((svc) => ({
			value: svc.id,
			label: `${svc.title} (Rp ${Number(svc.base_fee).toLocaleString('id-ID')}/${svc.price_unit ?? 'pesanan'})`
		})),
		{ value: 'custom', label: 'Tulis tempat atau kebutuhan sendiri' }
	]);

	const activeService = $derived(
		selectedServiceId !== 'custom'
			? data.services.find((s) => s.id === selectedServiceId) || data.selectedService || null
			: null
	);

	const activeCategoryName = $derived(
		activeService
			? categoryMap.get(activeService.category_id)?.name || 'Layanan'
			: selectedCategoryId !== 'custom'
				? categoryMap.get(selectedCategoryId)?.name || 'Pesanan Kustom'
				: 'Pesanan Kustom'
	);

	function handleCategoryChange(nextCategoryId: string) {
		selectedCategoryId = nextCategoryId;
		if (selectedServiceId !== 'custom') {
			const stillValid = data.services.some(
				(s) => s.id === selectedServiceId && s.category_id === nextCategoryId
			);
			if (!stillValid) {
				selectedServiceId = 'custom';
			}
		}
	}

	function handleServiceChange(nextServiceId: string) {
		selectedServiceId = nextServiceId;
		if (nextServiceId === 'custom') return;
		const svc = data.services.find((s) => s.id === nextServiceId);
		if (svc) {
			selectedCategoryId = svc.category_id;
			originName = svc.title;
			originAddress = svc.store_location || svc.coverage_area;
		}
	}

	const selectedSavedAddress = $derived(
		selectedAddressId !== 'manual'
			? data.addresses.find((a) => a.id === selectedAddressId) || null
			: null
	);

	const resolvedAddressText = $derived.by(() => {
		if (selectedAddressId === 'manual' || !selectedSavedAddress) {
			return manualAddressText;
		}
		return [selectedSavedAddress.street_address, selectedSavedAddress.city]
			.filter(Boolean)
			.join(', ');
	});

	function addItem() {
		items.push({
			id: `item-${Date.now()}`,
			name: '',
			quantity: 1,
			unit: 'pcs',
			notes: '',
			estimated_price: 0
		});
		confirmRemoveItemId = null;
	}

	function requestRemoveItem(index: number) {
		if (items.length <= 1) return;
		const target = items[index];
		const hasContent =
			target.name.trim().length > 0 ||
			target.notes.trim().length > 0 ||
			Number(target.estimated_price) > 0;

		if (!hasContent || confirmRemoveItemId === target.id) {
			items.splice(index, 1);
			confirmRemoveItemId = null;
		} else {
			confirmRemoveItemId = target.id;
		}
	}

	const baseServiceFee = $derived(
		activeService ? Number(activeService.base_fee) : Number(data.pricingRule.base_fee)
	);
	const platformFee = $derived(Number(data.pricingRule.platform_fee));
	const totalServiceFee = $derived(baseServiceFee + platformFee);

	const isFixedServiceFee = $derived(
		!activeService || (activeService.pricing_type ?? 'flat') === 'flat'
	);

	const estimatedItemCost = $derived(
		items.reduce(
			(acc, it) => acc + (Number(it.estimated_price) || 0) * (Number(it.quantity) || 1),
			0
		)
	);

	function sendViaWhatsApp() {
		const validItems = items.filter((it) => it.name.trim().length > 0);
		if (!originName.trim()) {
			toast.error('Isi nama tempat atau titik awal terlebih dahulu.');
			return;
		}
		if (validItems.length === 0) {
			toast.error('Isi minimal satu kebutuhan atau barang pesanan.');
			return;
		}
		const targetAddress = resolvedAddressText.trim();
		const targetName =
			selectedAddressId !== 'manual' && selectedSavedAddress
				? selectedSavedAddress.recipient_name
				: recipientName.trim();
		const targetPhone =
			selectedAddressId !== 'manual' && selectedSavedAddress
				? selectedSavedAddress.recipient_phone
				: recipientPhone.trim();

		if (!targetAddress) {
			toast.error('Isi alamat tujuan pengantaran terlebih dahulu.');
			return;
		}

		const itemLines = validItems
			.map((it, idx) => {
				const notePart = it.notes.trim() ? ` (${it.notes.trim()})` : '';
				const pricePart =
					Number(it.estimated_price) > 0
						? ` ~Rp ${Number(it.estimated_price).toLocaleString('id-ID')}`
						: '';
				return `${idx + 1}. ${it.name.trim()} - ${it.quantity} ${it.unit}${pricePart}${notePart}`;
			})
			.join('\n');

		const lines = [
			'Halo Titipin, saya mau buat pesanan:',
			'',
			`Layanan/Titik Awal: ${originName.trim()}${originAddress.trim() ? ` (${originAddress.trim()})` : ''}`,
			'',
			'Daftar Kebutuhan:',
			itemLines,
			'',
			`Penerima: ${targetName || '-'} (${targetPhone || '-'})`,
			`Alamat Tujuan: ${targetAddress}`,
			customerNotes.trim() ? `Catatan: ${customerNotes.trim()}` : '',
			`Estimasi Biaya Jasa: Rp ${totalServiceFee.toLocaleString('id-ID')}`
		]
			.filter(Boolean)
			.join('\n');

		window.open(
			`https://wa.me/628161666202?text=${encodeURIComponent(lines)}`,
			'_blank',
			'noopener,noreferrer'
		);
	}
</script>

<svelte:head>
	<title>Buat Pesanan - Titipin</title>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-6 px-4 pt-6 pb-24 sm:px-6 sm:py-10 md:pb-14">
	<header class="space-y-2.5 border-b border-border/70 pb-5">
		<a
			href={resolve('/kategori')}
			class="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
		>
			<ArrowLeft class="size-3.5" aria-hidden="true" />
			<span>Kembali ke Daftar Layanan</span>
		</a>
		<div class="max-w-2xl space-y-1">
			<h1 class="text-2xl font-black tracking-[-0.025em] text-foreground sm:text-3xl">
				Buat Pesanan
			</h1>
			<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
				Lengkapi titik awal, daftar kebutuhan, dan alamat tujuan. Tarif jasa ditampilkan jelas
				sebelum pesanan dikirim.
			</p>
		</div>
	</header>

	{#if form?.error}
		<div
			role="alert"
			class="flex items-center gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-semibold text-destructive"
		>
			<AlertCircle class="size-4 shrink-0" aria-hidden="true" />
			<span>{form.error}</span>
		</div>
	{/if}

	<form
		method="POST"
		action="?/createOrder"
		use:enhance={({ cancel }) => {
			if (isSubmitting) {
				cancel();
				return;
			}
			isSubmitting = true;
			return async ({ update }) => {
				isSubmitting = false;
				await update();
			};
		}}
		class="grid grid-cols-1 gap-8 lg:grid-cols-12"
	>
		<!-- Hidden Form Payload -->
		<input
			type="hidden"
			name="provider_id"
			value={activeService?.provider_id || data.defaultProviderId || ''}
		/>
		<input type="hidden" name="service_id" value={activeService?.id || ''} />
		<input
			type="hidden"
			name="category_id"
			value={activeService?.category_id ||
				(selectedCategoryId !== 'custom' ? selectedCategoryId : '')}
		/>
		<input
			type="hidden"
			name="destination_address_id"
			value={selectedAddressId !== 'manual' ? selectedAddressId : ''}
		/>
		<input type="hidden" name="destination_address_text" value={resolvedAddressText} />
		<input type="hidden" name="items_json" value={JSON.stringify(items)} />

		<!-- Left Form Column (7 cols for balanced reading & input width) -->
		<div class="space-y-8 lg:col-span-7">
			<!-- Section A: Layanan & Titik Awal -->
			<section class="space-y-4">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-bold text-foreground">1. Layanan &amp; Titik Awal</h2>
						<p class="text-xs text-muted-foreground">
							Pilih layanan tersedia atau tuliskan lokasi pembelian/penjemputan secara manual.
						</p>
					</div>

					{#if activeService}
						<button
							type="button"
							onclick={() => (showOriginEditor = !showOriginEditor)}
							class="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
						>
							<Pencil class="size-3.5" aria-hidden="true" />
							<span>{showOriginEditor ? 'Selesai ubah' : 'Ubah layanan / titik awal'}</span>
						</button>
					{/if}
				</div>

				{#if activeService && !showOriginEditor}
					<input type="hidden" name="origin_name" value={originName} />
					<input type="hidden" name="origin_address" value={originAddress} />

					<div
						class="flex flex-col justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:p-5"
					>
						<div class="min-w-0 space-y-1.5">
							<Badge variant="secondary" class="text-[11px] font-semibold">
								{activeCategoryName}
							</Badge>
							<div class="flex items-center gap-2">
								<Store class="size-4 shrink-0 text-primary" aria-hidden="true" />
								<p class="truncate text-sm font-bold text-foreground">{originName}</p>
							</div>
							{#if originAddress}
								<p class="flex items-center gap-1.5 text-xs text-muted-foreground">
									<MapPin class="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
									<span class="truncate">{originAddress}</span>
								</p>
							{/if}
						</div>

						<div class="shrink-0 text-left sm:text-right">
							<span class="block text-[11px] text-muted-foreground">Tarif layanan</span>
							<span class="text-sm font-extrabold text-primary tabular-nums">
								Rp {Number(activeService.base_fee).toLocaleString(
									'id-ID'
								)}/{activeService.price_unit ?? 'pesanan'}
							</span>
						</div>
					</div>
				{:else}
					<div class="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
						<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div class="space-y-1.5">
								<label for="order-category" class="block text-xs font-semibold text-foreground">
									Kategori Layanan
								</label>
								<Select
									id="order-category"
									value={selectedCategoryId}
									options={categoryOptions}
									onchange={handleCategoryChange}
								/>
							</div>

							<div class="space-y-1.5">
								<label for="order-service" class="block text-xs font-semibold text-foreground">
									Pilihan Layanan
								</label>
								<Select
									id="order-service"
									value={selectedServiceId}
									options={serviceOptions}
									onchange={handleServiceChange}
								/>
							</div>
						</div>

						<div class="grid grid-cols-1 gap-4 border-t border-border/60 pt-4 sm:grid-cols-2">
							<div class="space-y-1.5">
								<label for="origin_name" class="block text-xs font-semibold text-foreground">
									Nama Tempat / Toko / Titik Awal <span class="text-destructive">*</span>
								</label>
								<Input
									id="origin_name"
									name="origin_name"
									type="text"
									bind:value={originName}
									placeholder="Contoh: Mie Gacoan Makamhaji, Apotek K-24"
									required
									class="h-10 text-base sm:h-9 sm:text-xs"
								/>
							</div>

							<div class="space-y-1.5">
								<label for="origin_address" class="block text-xs font-semibold text-foreground">
									Patokan / Alamat Awal
									<span class="font-normal text-muted-foreground">(Opsional)</span>
								</label>
								<Input
									id="origin_address"
									name="origin_address"
									type="text"
									bind:value={originAddress}
									placeholder="Contoh: Sebelah barat stasiun, depan minimarket"
									class="h-10 text-base sm:h-9 sm:text-xs"
								/>
							</div>
						</div>
					</div>
				{/if}
			</section>

			<!-- Section B: Daftar Kebutuhan / Item -->
			<section class="space-y-4 border-t border-border/70 pt-6">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-bold text-foreground">2. Daftar Kebutuhan</h2>
						<p class="text-xs text-muted-foreground">
							Estimasi harga bersifat opsional dan hanya perkiraan awal. Belanja tetap mengikuti
							nota asli.
						</p>
					</div>
					<span class="text-xs font-semibold text-muted-foreground tabular-nums">
						{items.length} item
					</span>
				</div>

				<div class="space-y-3">
					{#each items as item, index (item.id)}
						<div class="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
							<div class="flex items-center justify-between gap-2 border-b border-border/50 pb-2.5">
								<span class="text-xs font-bold text-foreground tabular-nums">
									Item {index + 1}
								</span>

								{#if items.length > 1}
									{#if confirmRemoveItemId === item.id}
										<div class="flex items-center gap-2">
											<button
												type="button"
												onclick={() => (confirmRemoveItemId = null)}
												class="text-xs font-medium text-muted-foreground hover:text-foreground"
											>
												Batal
											</button>
											<button
												type="button"
												onclick={() => requestRemoveItem(index)}
												class="rounded-md bg-destructive px-2.5 py-1 text-xs font-bold text-destructive-foreground"
											>
												Ya, Hapus
											</button>
										</div>
									{:else}
										<button
											type="button"
											onclick={() => requestRemoveItem(index)}
											aria-label="Hapus item {index + 1}"
											class="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-destructive/80 transition-colors hover:bg-destructive/10 hover:text-destructive"
										>
											<Trash2 class="size-3.5" aria-hidden="true" />
											<span>Hapus</span>
										</button>
									{/if}
								{/if}
							</div>

							<div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
								<div class="sm:col-span-6">
									<label
										for={`item-name-${index}`}
										class="mb-1 block text-xs font-semibold text-foreground"
									>
										Nama Barang / Pekerjaan <span class="text-destructive">*</span>
									</label>
									<Input
										id={`item-name-${index}`}
										type="text"
										bind:value={item.name}
										placeholder="Contoh: Mie Suit Level 1, Amplop Dokumen"
										required
										class="h-10 text-base sm:h-9 sm:text-xs"
									/>
								</div>

								<div class="grid grid-cols-2 gap-3 sm:col-span-6">
									<div>
										<label
											for={`item-qty-${index}`}
											class="mb-1 block text-xs font-semibold text-foreground"
										>
											Jumlah <span class="text-destructive">*</span>
										</label>
										<Input
											id={`item-qty-${index}`}
											type="number"
											min="1"
											bind:value={item.quantity}
											required
											class="h-10 text-base tabular-nums sm:h-9 sm:text-xs"
										/>
									</div>

									<div>
										<label
											for={`item-unit-${index}`}
											class="mb-1 block text-xs font-semibold text-foreground"
										>
											Satuan
										</label>
										<Input
											id={`item-unit-${index}`}
											type="text"
											bind:value={item.unit}
											placeholder="pcs / porsi / jam"
											class="h-10 text-base sm:h-9 sm:text-xs"
										/>
									</div>
								</div>
							</div>

							<div class="grid grid-cols-1 gap-3 sm:grid-cols-12">
								<div class="sm:col-span-5">
									<label
										for={`item-price-${index}`}
										class="mb-1 block text-xs font-semibold text-foreground"
									>
										Estimasi Harga Satuan (Rp)
										<span class="font-normal text-muted-foreground">(Opsional)</span>
									</label>
									<Input
										id={`item-price-${index}`}
										type="number"
										min="0"
										step="500"
										bind:value={item.estimated_price}
										placeholder="0 jika tanpa belanja"
										class="h-10 text-base tabular-nums sm:h-9 sm:text-xs"
									/>
								</div>

								<div class="sm:col-span-7">
									<label
										for={`item-notes-${index}`}
										class="mb-1 block text-xs font-semibold text-foreground"
									>
										Catatan Item
										<span class="font-normal text-muted-foreground">(Opsional)</span>
									</label>
									<Input
										id={`item-notes-${index}`}
										type="text"
										bind:value={item.notes}
										placeholder="Contoh: Tanpa seledri, titip foto kondisi lokasi"
										class="h-10 text-base sm:h-9 sm:text-xs"
									/>
								</div>
							</div>
						</div>
					{/each}

					<Button
						type="button"
						variant="outline"
						onclick={addItem}
						class="h-10 w-full gap-1.5 border-dashed text-xs font-semibold text-primary hover:bg-primary/5 hover:text-primary"
					>
						<Plus class="size-4" aria-hidden="true" />
						<span>Tambah Item Kebutuhan</span>
					</Button>
				</div>
			</section>

			<!-- Section C: Tujuan Pengantaran & Penerima -->
			<section class="space-y-4 border-t border-border/70 pt-6">
				<div class="flex flex-wrap items-center justify-between gap-2">
					<div>
						<h2 class="text-base font-bold text-foreground">
							3. Tujuan Pengantaran &amp; Penerima
						</h2>
						<p class="text-xs text-muted-foreground">
							Pilih alamat tersimpan atau masukkan alamat pengantaran baru.
						</p>
					</div>
					<a href={resolve('/profil')} class="text-xs font-semibold text-primary hover:underline">
						Kelola alamat di profil
					</a>
				</div>

				{#if data.addresses.length > 0}
					<div
						class="grid grid-cols-1 gap-3 sm:grid-cols-2"
						role="radiogroup"
						aria-label="Pilih alamat tujuan"
					>
						{#each data.addresses as addr (addr.id)}
							{@const isSelected = selectedAddressId === addr.id}
							<label
								class="relative flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-4 transition-colors {isSelected
									? 'border-primary bg-primary/5'
									: 'border-border bg-card hover:border-primary/40'}"
							>
								<input
									type="radio"
									name="address_radio"
									value={addr.id}
									checked={isSelected}
									onchange={() => (selectedAddressId = addr.id)}
									class="sr-only"
								/>
								<div class="flex items-start justify-between gap-2">
									<div class="flex flex-wrap items-center gap-1.5">
										<span class="text-xs font-bold text-foreground">{addr.label}</span>
										{#if addr.is_primary}
											<Badge variant="secondary" class="text-[10px]">Utama</Badge>
										{/if}
									</div>
									{#if isSelected}
										<span
											class="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
										>
											<Check class="size-3" aria-hidden="true" />
										</span>
									{/if}
								</div>

								<div class="space-y-1 text-xs">
									<p class="font-semibold text-foreground">{addr.recipient_name}</p>
									<p class="text-muted-foreground tabular-nums">{addr.recipient_phone}</p>
									<p class="line-clamp-2 leading-relaxed text-muted-foreground">
										{[addr.street_address, addr.city].filter(Boolean).join(', ')}
									</p>
								</div>
							</label>
						{/each}

						<label
							class="flex cursor-pointer flex-col items-start justify-center gap-1.5 rounded-2xl border border-dashed p-4 transition-colors {selectedAddressId ===
							'manual'
								? 'border-primary bg-primary/5'
								: 'border-border bg-card/60 hover:border-primary/40'}"
						>
							<input
								type="radio"
								name="address_radio"
								value="manual"
								checked={selectedAddressId === 'manual'}
								onchange={() => (selectedAddressId = 'manual')}
								class="sr-only"
							/>
							<span class="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
								<Plus class="size-3.5 text-primary" aria-hidden="true" />
								<span>Masukkan Alamat Manual</span>
							</span>
							<span class="text-xs text-muted-foreground">
								Gunakan penerima dan alamat tujuan lain untuk pesanan ini.
							</span>
						</label>
					</div>
				{/if}

				{#if selectedAddressId !== 'manual' && selectedSavedAddress}
					<input type="hidden" name="recipient_name" value={selectedSavedAddress.recipient_name} />
					<input
						type="hidden"
						name="recipient_phone"
						value={selectedSavedAddress.recipient_phone}
					/>
					<div
						class="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-border/70 bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground"
					>
						<span class="inline-flex items-center gap-1.5 font-semibold text-foreground">
							<User class="size-3.5 text-primary" aria-hidden="true" />
							<span>{selectedSavedAddress.recipient_name}</span>
						</span>
						<span class="inline-flex items-center gap-1.5 tabular-nums">
							<Phone class="size-3.5 text-primary" aria-hidden="true" />
							<span>{selectedSavedAddress.recipient_phone}</span>
						</span>
					</div>
				{:else}
					<div class="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<div class="space-y-1.5">
								<label for="recipient_name" class="block text-xs font-semibold text-foreground">
									Nama Penerima <span class="text-destructive">*</span>
								</label>
								<Input
									id="recipient_name"
									name="recipient_name"
									type="text"
									bind:value={recipientName}
									placeholder="Nama lengkap penerima"
									required
									class="h-10 text-base sm:h-9 sm:text-xs"
								/>
							</div>
							<div class="space-y-1.5">
								<label for="recipient_phone" class="block text-xs font-semibold text-foreground">
									Nomor WhatsApp <span class="text-destructive">*</span>
								</label>
								<Input
									id="recipient_phone"
									name="recipient_phone"
									type="tel"
									bind:value={recipientPhone}
									placeholder="08xxxxxxxxxx"
									required
									class="h-10 text-base tabular-nums sm:h-9 sm:text-xs"
								/>
							</div>
						</div>

						<div class="space-y-1.5">
							<label for="manual_address" class="block text-xs font-semibold text-foreground">
								Alamat Lengkap Tujuan <span class="text-destructive">*</span>
							</label>
							<Textarea
								id="manual_address"
								bind:value={manualAddressText}
								rows={3}
								placeholder="Tuliskan nama jalan, nomor rumah, RT/RW, desa/kecamatan, dan patokan terdekat"
								required
								class="text-base sm:text-xs"
							/>
						</div>
					</div>
				{/if}
			</section>

			<!-- Section D: Instruksi untuk Penyedia Jasa / Kurir -->
			<section class="space-y-2.5 border-t border-border/70 pt-6">
				<label for="customer_notes" class="block text-sm font-bold text-foreground">
					4. Instruksi untuk Penyedia Jasa / Kurir
					<span class="font-normal text-muted-foreground">(Opsional)</span>
				</label>
				<Input
					id="customer_notes"
					name="customer_notes"
					type="text"
					bind:value={customerNotes}
					placeholder="Contoh: Hubungi sebelum berangkat, titipkan paket di pos depan"
					class="h-10 text-base sm:h-9 sm:text-xs"
				/>
				<p class="text-xs text-muted-foreground">
					Catatan ini akan diteruskan langsung ke penyedia jasa saat pesanan masuk.
				</p>
			</section>
		</div>

		<!-- Right Summary Sidebar (5 cols, sticky on desktop) -->
		<aside class="lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
			<div class="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
				<div class="flex items-start justify-between gap-3 border-b border-border/70 pb-4">
					<div class="min-w-0 space-y-0.5">
						<h2 class="text-base font-bold text-foreground">Ringkasan Biaya</h2>
						<p class="truncate text-xs text-muted-foreground">
							{activeService ? activeService.title : data.pricingRule.name}
						</p>
					</div>
					<Badge variant="outline" class="shrink-0 text-[11px]">
						{isFixedServiceFee ? 'Tarif Tetap' : 'Estimasi Awal'}
					</Badge>
				</div>

				<dl class="space-y-3 text-xs sm:text-sm">
					<div class="flex items-center justify-between gap-2">
						<dt class="text-muted-foreground">Biaya Jasa Layanan</dt>
						<dd class="font-semibold text-foreground tabular-nums">
							Rp {baseServiceFee.toLocaleString('id-ID')}{activeService
								? `/${activeService.price_unit ?? 'pesanan'}`
								: ''}
						</dd>
					</div>

					<div class="flex items-center justify-between gap-2">
						<dt class="text-muted-foreground">Biaya Platform</dt>
						<dd class="font-semibold text-foreground tabular-nums">
							Rp {platformFee.toLocaleString('id-ID')}
						</dd>
					</div>

					<div class="flex items-baseline justify-between gap-2 border-t border-border/70 pt-3">
						<div>
							<dt class="text-sm font-bold text-foreground">Total Biaya Jasa</dt>
							<dd class="text-[11px] text-muted-foreground">
								{isFixedServiceFee
									? 'Final sebelum biaya belanja barang'
									: 'Disesuaikan durasi/lokasi aktual'}
							</dd>
						</div>
						<dd class="text-lg font-black text-primary tabular-nums">
							Rp {totalServiceFee.toLocaleString('id-ID')}
						</dd>
					</div>

					{#if estimatedItemCost > 0}
						<div
							class="flex items-center justify-between gap-2 border-t border-dashed border-border/70 pt-3 text-xs"
						>
							<dt class="text-muted-foreground">Estimasi Belanja Barang</dt>
							<dd class="font-semibold text-foreground tabular-nums">
								Rp {estimatedItemCost.toLocaleString('id-ID')}
							</dd>
						</div>
					{/if}
				</dl>

				<div
					class="space-y-2 rounded-xl border border-border/70 bg-muted/25 p-3.5 text-xs text-muted-foreground"
				>
					<div class="flex items-start gap-2">
						<Receipt class="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
						<p class="leading-relaxed">
							Jika ada pembelian barang di toko/apotek, total belanja dibayarkan terpisah sesuai
							foto nota asli.
						</p>
					</div>
					<div class="flex items-start gap-2">
						<ShieldCheck class="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
						<p class="leading-relaxed">
							Pembayaran non-tunai melalui QRIS atau Transfer Bank di halaman detail pesanan.
						</p>
					</div>
				</div>

				<div class="space-y-2.5 pt-1">
					<Button
						type="submit"
						disabled={isSubmitting}
						class="h-12 w-full justify-between px-4 text-xs font-bold sm:text-sm"
					>
						<span>{isSubmitting ? 'Memproses Pesanan...' : 'Buat Pesanan'}</span>
						<span class="tabular-nums">Rp {totalServiceFee.toLocaleString('id-ID')}</span>
					</Button>

					<Button
						type="button"
						variant="outline"
						onclick={sendViaWhatsApp}
						class="h-10 w-full gap-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-800 dark:text-emerald-300"
					>
						<MessageSquare class="size-3.5" aria-hidden="true" />
						<span>Pesan via WhatsApp</span>
					</Button>

					<p class="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
						<Info class="size-3 shrink-0" aria-hidden="true" />
						<span>Kamu dapat berkomunikasi dengan kurir setelah pesanan dibuat.</span>
					</p>
				</div>
			</div>
		</aside>
	</form>
</div>
