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
		Search,
		ChevronRight,
		MapPin,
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

	const filteredCategories = $derived.by(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) {
			return data.categories.map((cat) => ({
				cat,
				services: data.servicesByCategory[cat.id] ?? []
			}));
		}

		return data.categories
			.map((cat) => {
				const allServices = data.servicesByCategory[cat.id] ?? [];
				const catMatch =
					cat.name.toLowerCase().includes(q) || (cat.description ?? '').toLowerCase().includes(q);
				const matchedServices = catMatch
					? allServices
					: allServices.filter(
							(s) => s.title.toLowerCase().includes(q) || s.coverage_area.toLowerCase().includes(q)
						);
				return { cat, services: matchedServices, visible: catMatch || matchedServices.length > 0 };
			})
			.filter((entry) => entry.visible);
	});
</script>

<svelte:head>
	<title>Kategori Layanan - Titipin</title>
	<meta
		name="description"
		content="Jelajahi kategori layanan Titipin: Dititipin, Dianterin, Dibantuin, dan layanan lokal lainnya."
	/>
</svelte:head>

<div class="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
	<!-- Open Typographic Header -->
	<header class="border-b border-border/70 pb-8">
		<div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
			<div class="max-w-xl space-y-2">
				<h1 class="text-3xl font-black tracking-[-0.03em] text-foreground sm:text-4xl">
					Kategori Layanan
				</h1>
				<p class="text-sm leading-relaxed text-muted-foreground">
					Pilih layanan dari daftar di bawah ini, atau buka kategori untuk melihat detail area dan
					tarif dasar.
				</p>
			</div>

			<div class="w-full space-y-2 md:w-80">
				<div class="relative">
					<Search
						class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
					/>
					<Input
						type="search"
						placeholder="Cari kategori, layanan, atau area..."
						bind:value={searchQuery}
						class="h-10 pr-8 pl-9 text-xs"
						aria-label="Cari kategori atau layanan"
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
				<p class="text-right text-xs text-muted-foreground tabular-nums">
					{data.categories.length} kategori &middot; {data.totalActiveServices} layanan aktif
				</p>
			</div>
		</div>
	</header>

	<!-- Editorial Category Sections (Open layout, no stacked card boxes) -->
	{#if data.categories.length === 0}
		<div class="py-16 text-center">
			<p class="text-sm font-semibold text-foreground">Belum ada kategori layanan aktif</p>
			<p class="mt-1 text-xs text-muted-foreground">
				Anda tetap dapat membuat pesanan khusus melalui halaman pemesanan.
			</p>
			<div class="mt-4">
				<Button size="sm" href={resolve('/pesan')}>Buat Pesanan Khusus</Button>
			</div>
		</div>
	{:else if filteredCategories.length === 0}
		<div class="py-16 text-center">
			<p class="text-sm font-semibold text-foreground">
				Tidak ada hasil untuk "{searchQuery}"
			</p>
			<p class="mt-1 text-xs text-muted-foreground">
				Coba kata kunci lain atau tampilkan semua kategori.
			</p>
			<div class="mt-4">
				<Button variant="outline" size="sm" onclick={() => (searchQuery = '')}>
					Reset Pencarian
				</Button>
			</div>
		</div>
	{:else}
		<div class="divide-y divide-border/70">
			{#each filteredCategories as { cat, services } (cat.id)}
				{@const IconComponent = getCategoryIcon(cat.icon, cat.slug)}
				<section aria-labelledby="cat-{cat.slug}" class="py-8 sm:py-10">
					<div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
						<!-- Category Summary Column (4 cols) -->
						<div class="space-y-3 lg:col-span-4">
							<div class="flex items-center gap-3">
								<div
									class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
								>
									<IconComponent class="size-5" />
								</div>
								<div>
									<h2
										id="cat-{cat.slug}"
										class="text-lg font-extrabold tracking-tight text-foreground"
									>
										{cat.name}
									</h2>
									<p class="text-xs text-muted-foreground tabular-nums">
										{services.length} layanan tersedia
									</p>
								</div>
							</div>

							<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
								{cat.description || 'Layanan lokal sesuai kebutuhan Anda.'}
							</p>

							<a
								href={resolve('/kategori/[slug]', { slug: cat.slug })}
								class="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
							>
								<span>Buka {cat.name}</span>
								<ChevronRight class="size-3.5" />
							</a>
						</div>

						<!-- Services List Column (8 cols) -->
						<div class="lg:col-span-8">
							{#if services.length > 0}
								<div
									class="divide-y divide-border/70 overflow-hidden rounded-xl border border-border bg-card"
								>
									{#each services as svc (svc.id)}
										<div
											class="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
										>
											<div class="min-w-0 flex-1 space-y-1">
												<a
													href={resolve('/layanan/[id]', { id: svc.id })}
													class="block truncate text-sm font-bold text-foreground transition-colors hover:text-primary"
												>
													{svc.title}
												</a>
												<p class="flex items-center gap-1.5 text-xs text-muted-foreground">
													<MapPin class="size-3.5 shrink-0 text-primary" />
													<span class="truncate">{svc.store_location || svc.coverage_area}</span>
												</p>
											</div>

											<div class="flex items-center justify-between gap-4 sm:justify-end">
												<div class="text-left sm:text-right">
													<span class="block text-[11px] text-muted-foreground">Tarif dasar</span>
													<span class="text-sm font-extrabold text-primary tabular-nums">
														Rp {Number(svc.base_fee).toLocaleString('id-ID')}/{svc.price_unit ??
															'pesanan'}
													</span>
												</div>

												<!-- eslint-disable svelte/no-navigation-without-resolve -->
												<Button
													size="sm"
													href={`${resolve('/pesan')}?service_id=${svc.id}`}
													class="h-8 px-3 text-xs font-semibold"
												>
													Pesan
												</Button>
												<!-- eslint-enable svelte/no-navigation-without-resolve -->
											</div>
										</div>
									{/each}
								</div>
							{:else}
								<div
									class="flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-border px-5 py-4 sm:flex-row sm:items-center"
								>
									<p class="text-xs text-muted-foreground">
										Belum ada item layanan terdaftar di kategori ini.
									</p>
									<!-- eslint-disable svelte/no-navigation-without-resolve -->
									<Button
										variant="outline"
										size="sm"
										href={`${resolve('/pesan')}?kategori=${cat.slug}`}
										class="h-8 text-xs"
									>
										Pesan {cat.name}
									</Button>
									<!-- eslint-enable svelte/no-navigation-without-resolve -->
								</div>
							{/if}
						</div>
					</div>
				</section>
			{/each}
		</div>
	{/if}

	<!-- Flat Footer Action Strip -->
	<aside
		class="mt-4 flex flex-col gap-4 border-t border-border/70 pt-8 sm:flex-row sm:items-center sm:justify-between"
	>
		<div class="space-y-1">
			<h2 class="text-sm font-bold text-foreground">Kebutuhan di luar daftar kategori?</h2>
			<p class="text-xs text-muted-foreground">
				Tulis detail tempat atau bantuan yang Anda perlukan langsung pada formulir pesanan.
			</p>
		</div>
		<Button href={resolve('/pesan')} variant="outline" size="sm" class="w-fit shrink-0">
			Buat Pesanan Kustom
		</Button>
	</aside>
</div>
