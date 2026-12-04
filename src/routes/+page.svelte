<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ArrowRight, ChevronRight, MapPin } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let activeCategoryId = $state<string>('all');

	const activeCategory = $derived(
		activeCategoryId === 'all'
			? null
			: (data.categories.find((c) => c.id === activeCategoryId) ?? null)
	);

	const visibleServices = $derived(
		activeCategoryId === 'all'
			? data.services.slice(0, 6)
			: data.services.filter((s) => s.category_id === activeCategoryId)
	);
</script>

<svelte:head>
	<title>Titipin - Titip Beli, Antar Barang &amp; Bantuan Lokal Gatak</title>
	<meta
		name="description"
		content="Layanan Dititipin, Dianterin, dan Dibantuin untuk area Gatak, Gawok, hingga Kartasura. Tarif jasa jelas sejak awal, bayar via QRIS atau Transfer Bank."
	/>
</svelte:head>

<div class="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
	<!-- Main Split: Value Prop + Interactive Service Directory -->
	<section class="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
		<div class="space-y-6 lg:col-span-5 lg:pt-2">
			<h1 class="text-3xl font-black tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
				Titip beli, antar barang, sampai bantuan harian di sekitar Gatak.
			</h1>

			<p class="text-sm leading-relaxed text-muted-foreground sm:text-base">
				Untuk area Gatak, Gawok, hingga Kartasura. Tarif jasa jelas di awal, belanja ikut nota asli
				toko, dan pembayaran via QRIS atau Transfer Bank.
			</p>

			<div class="flex flex-wrap items-center gap-3 pt-1">
				<Button href={resolve('/pesan')} class="h-11 gap-2 px-5 text-xs font-bold">
					<span>Buat Pesanan Kustom</span>
					<ArrowRight class="size-4" />
				</Button>
				{#if data?.user}
					<Button
						href={resolve('/pesanan')}
						variant="outline"
						class="h-11 px-4 text-xs font-semibold"
					>
						Pesanan Saya
					</Button>
				{:else}
					<Button
						href={resolve('/kategori')}
						variant="outline"
						class="h-11 px-4 text-xs font-semibold"
					>
						Semua Kategori
					</Button>
				{/if}
			</div>
		</div>

		<!-- Interactive Filterable Service Directory -->
		<div class="lg:col-span-7">
			<div class="overflow-hidden rounded-2xl border border-border bg-card">
				<!-- Category Filter Tabs -->
				<div
					class="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 sm:px-5"
				>
					<div
						class="flex flex-wrap items-center gap-1.5"
						role="tablist"
						aria-label="Kategori layanan"
					>
						<button
							type="button"
							role="tab"
							aria-selected={activeCategoryId === 'all'}
							onclick={() => (activeCategoryId = 'all')}
							class="rounded-full px-3 py-1 text-xs font-semibold transition-colors {activeCategoryId ===
							'all'
								? 'bg-primary text-primary-foreground'
								: 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
						>
							Semua
						</button>
						{#each data.categories as cat (cat.id)}
							<button
								type="button"
								role="tab"
								aria-selected={activeCategoryId === cat.id}
								onclick={() => (activeCategoryId = cat.id)}
								class="rounded-full px-3 py-1 text-xs font-semibold transition-colors {activeCategoryId ===
								cat.id
									? 'bg-primary text-primary-foreground'
									: 'text-muted-foreground hover:bg-muted hover:text-foreground'}"
							>
								{cat.name}
							</button>
						{/each}
					</div>

					<a
						href={activeCategory
							? resolve('/kategori/[slug]', { slug: activeCategory.slug })
							: resolve('/kategori')}
						class="text-xs font-semibold text-primary hover:underline"
					>
						{activeCategory ? `Buka ${activeCategory.name}` : 'Lihat semua'}
					</a>
				</div>

				{#if activeCategory?.description}
					<p
						class="border-b border-border/60 bg-muted/25 px-5 py-2.5 text-xs text-muted-foreground"
					>
						{activeCategory.description}
					</p>
				{/if}

				{#if visibleServices.length > 0}
					<div class="divide-y divide-border/70">
						{#each visibleServices as svc (svc.id)}
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								href={`${resolve('/pesan')}?service_id=${svc.id}`}
								class="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-muted/35"
							>
								<div class="min-w-0 space-y-0.5">
									<p
										class="truncate text-sm font-bold text-foreground transition-colors group-hover:text-primary"
									>
										{svc.title}
									</p>
									<p class="flex items-center gap-1 truncate text-xs text-muted-foreground">
										<MapPin class="size-3 shrink-0 text-primary/80" />
										<span class="truncate">{svc.store_location || svc.coverage_area}</span>
									</p>
								</div>
								<div class="flex shrink-0 items-center gap-2">
									<span class="text-xs font-extrabold text-primary tabular-nums">
										Rp {Number(svc.base_fee).toLocaleString('id-ID')}/{svc.price_unit ?? 'pesanan'}
									</span>
									<ChevronRight
										class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
									/>
								</div>
							</a>
							<!-- eslint-enable svelte/no-navigation-without-resolve -->
						{/each}
					</div>
				{:else}
					<div class="p-8 text-center text-xs text-muted-foreground">
						Belum ada layanan di kategori ini.
						<a href={resolve('/pesan')} class="ml-1 font-semibold text-primary underline">
							Buat pesanan kustom
						</a>
					</div>
				{/if}
			</div>
		</div>
	</section>

	<!-- Concise How It Works Strip -->
	<section id="carakerja" class="border-t border-border/70 pt-10">
		<div class="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
			<div class="space-y-1">
				<h2 class="text-sm font-bold text-foreground">Pilih layanan atau tulis sendiri</h2>
				<p class="text-xs leading-relaxed text-muted-foreground">
					Klik langsung layanan di atas atau isi kebutuhan kustom beserta alamat pengantaran.
				</p>
			</div>
			<div class="space-y-1">
				<h2 class="text-sm font-bold text-foreground">Kurir proses dan kirim bukti</h2>
				<p class="text-xs leading-relaxed text-muted-foreground">
					Progres, foto nota toko, dan bukti antar dikirim langsung di halaman detail pesanan.
				</p>
			</div>
			<div class="space-y-1">
				<h2 class="text-sm font-bold text-foreground">Bayar via QRIS atau Transfer</h2>
				<p class="text-xs leading-relaxed text-muted-foreground">
					Tarif jasa disepakati sejak awal dan belanja barang mengikuti harga asli di nota.
				</p>
			</div>
		</div>
	</section>
</div>
