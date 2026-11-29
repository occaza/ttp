<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import {
		Utensils,
		Store,
		Carrot,
		Pill,
		ShoppingBag,
		Truck,
		HandHelping,
		Wrench,
		ChevronRight,
		MapPin,
		ShieldCheck,
		Search,
		X
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let searchQuery = $state('');

	function getCategoryIcon(iconName: string, slug?: string) {
		const key = iconName || slug || '';
		switch (key) {
			case 'hand-helping':
			case 'dibantuin':
				return HandHelping;
			case 'wrench':
				return Wrench;
			case 'utensils':
				return Utensils;
			case 'store':
				return Store;
			case 'carrot':
				return Carrot;
			case 'pill':
				return Pill;
			case 'truck':
			case 'dianterin':
				return Truck;
			default:
				return ShoppingBag;
		}
	}

	const CategoryIcon = $derived(getCategoryIcon(data.category.icon, data.category.slug));

	const filteredServices = $derived.by(() => {
		const list = data.providerServices ?? [];
		const q = searchQuery.trim().toLowerCase();
		if (!q) return list;
		return list.filter(
			(s) =>
				s.title.toLowerCase().includes(q) ||
				(s.description ?? '').toLowerCase().includes(q) ||
				s.coverage_area.toLowerCase().includes(q)
		);
	});
</script>

<svelte:head>
	<title>{data.category.name} - Kategori Layanan Titipin</title>
	<meta
		name="description"
		content={data.category.description || `Daftar layanan ${data.category.name} di Titipin.`}
	/>
</svelte:head>

<div class="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
	<!-- Breadcrumbs + Sibling Category Switcher -->
	<div
		class="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-center sm:justify-between"
	>
		<nav class="flex items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
			<a href={resolve('/')} class="transition-colors hover:text-foreground">Beranda</a>
			<ChevronRight class="size-3.5" />
			<a href={resolve('/kategori')} class="transition-colors hover:text-foreground">Kategori</a>
			<ChevronRight class="size-3.5" />
			<span class="truncate font-semibold text-foreground">{data.category.name}</span>
		</nav>

		{#if data.allCategories.length > 1}
			<nav class="flex flex-wrap items-center gap-1.5" aria-label="Pindah kategori">
				{#each data.allCategories as sibling (sibling.id)}
					{@const isCurrent = sibling.slug === data.category.slug}
					<a
						href={resolve('/kategori/[slug]', { slug: sibling.slug })}
						aria-current={isCurrent ? 'page' : undefined}
						class="rounded-full px-3 py-1 text-xs font-semibold transition-colors {isCurrent
							? 'bg-primary text-primary-foreground'
							: 'border border-border/80 bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground'}"
					>
						{sibling.name}
					</a>
				{/each}
			</nav>
		{/if}
	</div>

	<!-- Open Typographic Category Header (No box wrapper) -->
	<header class="space-y-4">
		<div class="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
			<div class="flex items-start gap-4">
				<div
					class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:size-14"
				>
					<CategoryIcon class="size-6 sm:size-7" />
				</div>
				<div class="space-y-1.5">
					<h1 class="text-3xl font-black tracking-[-0.03em] text-foreground sm:text-4xl">
						{data.category.name}
					</h1>
					<p class="max-w-2xl text-sm leading-relaxed text-muted-foreground">
						{data.category.description || 'Daftar layanan lokal terverifikasi di Titipin.'}
					</p>
				</div>
			</div>

			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<Button
				size="sm"
				href={`${resolve('/pesan')}?kategori=${data.category.slug}`}
				class="w-fit shrink-0 text-xs font-bold"
			>
				Pesan Kustom {data.category.name}
			</Button>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>

		<!-- Inline Standard Facts -->
		<p class="text-xs text-muted-foreground">
			Harga barang mengikuti nota asli &middot; Tarif jasa jelas di awal &middot; Mitra lokal
			terverifikasi
		</p>
	</header>

	<!-- Filter Bar -->
	{#if (data.providerServices?.length ?? 0) > 0}
		<div
			class="flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between"
		>
			<h2 class="text-sm font-bold text-foreground tabular-nums">
				{filteredServices.length} dari {data.providerServices.length} layanan tersedia
			</h2>

			<div class="relative w-full sm:w-72">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<Input
					type="search"
					placeholder="Cari nama tempat atau area..."
					bind:value={searchQuery}
					class="h-9 pr-8 pl-9 text-xs"
					aria-label="Cari layanan di kategori ini"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						aria-label="Hapus pencarian"
						class="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"
					>
						<X class="size-3.5" />
					</button>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Clean Hairline-Divided Service Directory -->
	{#if !data.providerServices || data.providerServices.length === 0}
		<div class="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center">
			<h2 class="text-base font-bold text-foreground">Belum Ada Layanan di Kategori Ini</h2>
			<p class="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-muted-foreground sm:text-sm">
				Layanan spesifik untuk {data.category.name} sedang disiapkan. Anda tetap dapat membuat pesanan
				langsung dengan menuliskan detail tujuan.
			</p>
			<div class="mt-5 flex flex-wrap justify-center gap-2.5">
				<Button variant="outline" size="sm" href={resolve('/kategori')}>Semua Kategori</Button>
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<Button size="sm" href={`${resolve('/pesan')}?kategori=${data.category.slug}`}>
					Buat Pesanan Langsung
				</Button>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</div>
		</div>
	{:else if filteredServices.length === 0}
		<div class="rounded-xl border border-dashed border-border bg-muted/20 px-6 py-10 text-center">
			<p class="text-sm font-semibold text-foreground">
				Tidak ditemukan layanan yang cocok dengan "{searchQuery}"
			</p>
			<div class="mt-3">
				<Button variant="outline" size="sm" onclick={() => (searchQuery = '')}>
					Tampilkan Semua ({data.providerServices.length})
				</Button>
			</div>
		</div>
	{:else}
		<div class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card">
			{#each filteredServices as s (s.id)}
				<article
					class="flex flex-col gap-4 p-5 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between sm:p-6"
				>
					<div class="min-w-0 flex-1 space-y-1.5">
						<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
							<span class="inline-flex items-center gap-1 font-medium text-foreground">
								<span>{s.provider?.business_name || 'Titipin Langsung'}</span>
								{#if s.provider?.is_verified}
									<ShieldCheck class="size-3.5 text-primary" aria-label="Mitra terverifikasi" />
								{/if}
							</span>
							<span class="inline-flex items-center gap-1">
								<MapPin class="size-3.5 text-primary" />
								<span>
									{s.store_location ? `${s.store_location} (${s.coverage_area})` : s.coverage_area}
								</span>
							</span>
						</div>

						<h3 class="text-base font-bold text-foreground">
							<a
								href={resolve('/layanan/[id]', { id: s.id })}
								class="transition-colors hover:text-primary"
							>
								{s.title}
							</a>
						</h3>

						{#if s.description}
							<p class="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
								{s.description}
							</p>
						{/if}
					</div>

					<div
						class="flex shrink-0 items-center justify-between gap-5 border-t border-border/60 pt-3 sm:border-t-0 sm:pt-0"
					>
						<div class="sm:text-right">
							<span class="block text-[11px] text-muted-foreground">Mulai dari</span>
							<span class="text-base font-extrabold text-primary tabular-nums">
								Rp {Number(s.base_fee).toLocaleString('id-ID')}/{s.price_unit ?? 'pesanan'}
							</span>
						</div>

						<div class="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								href={resolve('/layanan/[id]', { id: s.id })}
								class="text-xs"
							>
								Detail
							</Button>
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<Button
								size="sm"
								href={`${resolve('/pesan')}?service_id=${s.id}`}
								class="text-xs font-semibold"
							>
								Pesan
							</Button>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						</div>
					</div>
				</article>
			{/each}
		</div>
	{/if}
</div>
