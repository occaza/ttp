<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import ServiceCard from '#lib/components/ServiceCard.svelte';
	import { Search, X } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let activeCategoryId = $state<string>('all');
	let searchQuery = $state('');

	const activeCategory = $derived(
		activeCategoryId === 'all'
			? null
			: (data.categories.find((c) => c.id === activeCategoryId) ?? null)
	);

	const allServices = $derived.by(() =>
		data.categories.flatMap((cat) =>
			(data.servicesByCategory[cat.id] ?? []).map((svc) => ({
				...svc,
				categoryId: cat.id,
				categoryName: cat.name,
				categorySlug: cat.slug
			}))
		)
	);

	const visibleServices = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		return allServices.filter((svc) => {
			if (activeCategoryId !== 'all' && svc.categoryId !== activeCategoryId) return false;
			if (!q) return true;
			return (
				svc.title.toLowerCase().includes(q) ||
				svc.categoryName.toLowerCase().includes(q) ||
				(svc.store_location ?? '').toLowerCase().includes(q) ||
				svc.coverage_area.toLowerCase().includes(q)
			);
		});
	});
</script>

<svelte:head>
	<title>Kategori &amp; Daftar Layanan - Titipin</title>
	<meta
		name="description"
		content="Jelajahi layanan Dititipin, Dianterin, Dibantuin, dan Diobatin di Titipin."
	/>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
	<!-- Header & Search -->
	<header class="space-y-5 border-b border-border/70 pb-6">
		<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
			<div class="max-w-xl space-y-1.5">
				<h1 class="text-3xl font-black tracking-[-0.03em] text-foreground sm:text-4xl">
					Semua Layanan
				</h1>
				<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
					Pilih kategori atau cari langsung tempat, layanan, dan area yang kamu butuhkan.
				</p>
			</div>

			<div class="relative w-full md:w-80">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
					aria-hidden="true"
				/>
				<Input
					type="search"
					placeholder="Cari layanan, toko, atau area..."
					bind:value={searchQuery}
					class="h-10 pr-8 pl-9 text-base sm:text-xs"
					aria-label="Cari layanan"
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

		<!-- Category Filter Tabs -->
		{#if data.categories.length > 0}
			<div class="flex flex-wrap items-center justify-between gap-3">
				<div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Pilih kategori">
					<button
						type="button"
						role="tab"
						aria-selected={activeCategoryId === 'all'}
						onclick={() => (activeCategoryId = 'all')}
						class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors {activeCategoryId ===
						'all'
							? 'bg-primary text-primary-foreground'
							: 'border border-border bg-card text-muted-foreground hover:text-foreground'}"
					>
						Semua ({data.totalActiveServices})
					</button>
					{#each data.categories as cat (cat.id)}
						{@const count = data.servicesByCategory[cat.id]?.length ?? 0}
						<button
							type="button"
							role="tab"
							aria-selected={activeCategoryId === cat.id}
							onclick={() => (activeCategoryId = cat.id)}
							class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors {activeCategoryId ===
							cat.id
								? 'bg-primary text-primary-foreground'
								: 'border border-border bg-card text-muted-foreground hover:text-foreground'}"
						>
							{cat.name} ({count})
						</button>
					{/each}
				</div>

				{#if activeCategory}
					<a
						href={resolve('/kategori/[slug]', { slug: activeCategory.slug })}
						class="text-xs font-semibold text-primary hover:underline"
					>
						Halaman kategori {activeCategory.name}
					</a>
				{/if}
			</div>
		{/if}
	</header>

	<!-- Active Category Description Strip -->
	{#if activeCategory?.description}
		<div
			class="flex flex-col justify-between gap-3 rounded-2xl border border-border/80 bg-muted/25 px-5 py-4 sm:flex-row sm:items-center"
		>
			<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
				{activeCategory.description}
			</p>
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<Button
				size="sm"
				variant="outline"
				href={`${resolve('/pesan')}?kategori=${activeCategory.slug}`}
				class="w-fit shrink-0 text-xs font-semibold"
			>
				Pesan Kustom {activeCategory.name}
			</Button>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</div>
	{/if}

	<!-- Services Grid -->
	{#if visibleServices.length > 0}
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each visibleServices as svc (svc.id)}
				<ServiceCard
					id={svc.id}
					title={svc.title}
					categoryName={svc.categoryName}
					categorySlug={svc.categorySlug}
					storeLocation={svc.store_location}
					coverageArea={svc.coverage_area}
					baseFee={svc.base_fee}
					priceUnit={svc.price_unit}
				/>
			{/each}
		</div>
	{:else}
		<div class="rounded-2xl border border-dashed border-border bg-muted/20 p-10 text-center">
			<p class="text-sm font-semibold text-foreground">
				{searchQuery
					? `Tidak ada layanan yang cocok dengan "${searchQuery}"`
					: 'Belum ada layanan di kategori ini'}
			</p>
			<p class="mt-1 text-xs text-muted-foreground">
				Kamu tetap bisa menulis kebutuhan secara langsung lewat formulir pesanan kustom.
			</p>
			<div class="mt-4 flex flex-wrap justify-center gap-2.5">
				{#if searchQuery || activeCategoryId !== 'all'}
					<Button
						variant="outline"
						size="sm"
						onclick={() => {
							searchQuery = '';
							activeCategoryId = 'all';
						}}
						class="text-xs"
					>
						Tampilkan Semua
					</Button>
				{/if}
				<Button size="sm" href={resolve('/pesan')} class="text-xs font-bold">
					Buat Pesanan Kustom
				</Button>
			</div>
		</div>
	{/if}

	<!-- Custom Order Strip -->
	<aside
		class="flex flex-col justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row sm:items-center"
	>
		<div class="space-y-0.5">
			<h2 class="text-sm font-bold text-foreground">
				Tidak menemukan tempat atau bantuan yang dicari?
			</h2>
			<p class="text-xs text-muted-foreground">
				Tulis detail tempat atau kebutuhanmu langsung di formulir pesanan.
			</p>
		</div>
		<Button
			href={resolve('/pesan')}
			variant="outline"
			size="sm"
			class="w-fit shrink-0 text-xs font-semibold"
		>
			Buat Pesanan Kustom
		</Button>
	</aside>
</div>
