<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import { ArrowRight, ChevronRight, HandHelping, MapPin, ShoppingBag, Truck } from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	const categoryIcons: Record<string, typeof ShoppingBag> = {
		'shopping-bag': ShoppingBag,
		dititipin: ShoppingBag,
		truck: Truck,
		dianterin: Truck,
		'hand-helping': HandHelping,
		dibantuin: HandHelping
	};

	const resolvedCategories = $derived(
		(data?.categories ?? []).map((cat) => ({
			id: cat.id,
			slug: cat.slug,
			name: cat.name,
			desc: cat.description || 'Layanan lokal sesuai kebutuhan Anda.',
			examples: data?.serviceExamplesByCategory?.[cat.id] ?? [],
			icon: categoryIcons[cat.icon || ''] || categoryIcons[cat.slug] || ShoppingBag
		}))
	);

	const workflowSteps = [
		{
			title: 'Pilih layanan atau tulis kebutuhan',
			desc: 'Gunakan daftar layanan yang tersedia atau buat pesanan kustom dengan titik awal dan alamat tujuan.'
		},
		{
			title: 'Diproses kurir dengan bukti foto',
			desc: 'Kurir mengerjakan pesanan di lokasi serta mengirim foto nota belanja atau bukti pengantaran langsung di halaman pesanan.'
		},
		{
			title: 'Bayar non-tunai sesuai nota',
			desc: 'Tarif jasa disepakati di awal, belanja ikut nota asli toko, dan pembayaran dilakukan melalui QRIS atau Transfer Bank.'
		}
	];
</script>

<svelte:head>
	<title>Titipin - Titip Beli, Antar Barang &amp; Bantuan Lokal Gatak</title>
	<meta
		name="description"
		content="Layanan Dititipin, Dianterin, dan Dibantuin untuk area Gatak, Gawok, hingga Kartasura. Tarif jasa jelas di awal, bayar via QRIS atau Transfer Bank."
	/>
</svelte:head>

<div class="space-y-16 sm:space-y-20">
	<!-- Hero: Value Prop + Live Services Directory -->
	<section class="border-b border-border/70 bg-background pt-10 pb-14 sm:pt-16 sm:pb-20">
		<div class="mx-auto max-w-6xl px-4 sm:px-6">
			<div class="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
				<div class="space-y-6 lg:col-span-7">
					<h1
						class="text-3xl font-black tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-5xl"
					>
						Titip beli, antar barang, sampai bantuan harian di sekitar Gatak.
					</h1>

					<p class="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						Untuk area Gatak, Gawok, hingga Kartasura. Tarif jasa jelas sejak awal, belanja barang
						mengikuti nota asli toko, dan pembayaran via QRIS atau Transfer Bank.
					</p>

					<div class="flex flex-wrap items-center gap-4 pt-1">
						<Button href={resolve('/pesan')} class="h-11 gap-2 px-5 text-xs font-bold">
							<span>Buat Pesanan</span>
							<ArrowRight class="size-4" />
						</Button>
						<a
							href={resolve('/kategori')}
							class="inline-flex h-11 items-center text-xs font-semibold text-foreground transition-colors hover:text-primary"
						>
							Lihat semua layanan
						</a>
					</div>
				</div>

				<!-- Live Featured Services from DB (direct 1-click order) -->
				<div class="lg:col-span-5">
					<div class="overflow-hidden rounded-2xl border border-border bg-card">
						<div class="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
							<h2 class="text-sm font-bold text-foreground">Layanan Tersedia</h2>
							<a
								href={resolve('/kategori')}
								class="text-xs font-semibold text-primary hover:underline"
							>
								Semua kategori
							</a>
						</div>

						{#if data.featuredServices.length > 0}
							<div class="divide-y divide-border/70">
								{#each data.featuredServices as svc (svc.id)}
									<!-- eslint-disable svelte/no-navigation-without-resolve -->
									<a
										href={`${resolve('/pesan')}?service_id=${svc.id}`}
										class="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/35"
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
												Rp {Number(svc.base_fee).toLocaleString('id-ID')}/{svc.price_unit ??
													'pesanan'}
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
							<div class="p-6 text-center text-xs text-muted-foreground">
								Belum ada layanan terdaftar. Anda tetap dapat membuat
								<a href={resolve('/pesan')} class="font-semibold text-primary underline">
									pesanan kustom di sini
								</a>.
							</div>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Three Core Service Pillars (Open hairline strip, zero card clutter) -->
	<section id="eksplor" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="flex flex-col justify-between gap-2 pb-6 sm:flex-row sm:items-end">
			<div>
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Tiga Jenis Bantuan Utama
				</h2>
				<p class="mt-1 text-xs text-muted-foreground sm:text-sm">
					Pilih kategori untuk melihat daftar layanan beserta tarif dan satuannya.
				</p>
			</div>
			<a
				href={resolve('/kategori')}
				class="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
			>
				<span>Buka Direktori Kategori</span>
				<ChevronRight class="size-4" />
			</a>
		</div>

		{#if resolvedCategories.length > 0}
			<div
				class="grid grid-cols-1 divide-y divide-border/70 border-y border-border/70 lg:grid-cols-3 lg:divide-x lg:divide-y-0"
			>
				{#each resolvedCategories as category (category.id)}
					{@const IconComponent = category.icon}
					<a
						href={resolve('/kategori/[slug]', { slug: category.slug })}
						class="group flex flex-col justify-between py-6 transition-colors lg:px-6 lg:first:pl-0 lg:last:pr-0"
					>
						<div class="space-y-3">
							<div class="flex items-center justify-between gap-3">
								<div class="flex items-center gap-2.5">
									<div
										class="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
									>
										<IconComponent class="size-4.5" />
									</div>
									<h3 class="text-lg font-bold text-foreground group-hover:text-primary">
										{category.name}
									</h3>
								</div>
								<ChevronRight
									class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
								/>
							</div>

							<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
								{category.desc}
							</p>
						</div>

						{#if category.examples.length > 0}
							<div class="mt-4 flex flex-wrap gap-1.5">
								{#each category.examples as example (example)}
									<span
										class="rounded-md border border-border/80 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
									>
										{example}
									</span>
								{/each}
							</div>
						{/if}
					</a>
				{/each}
			</div>
		{/if}
	</section>

	<!-- How It Works (Clean 3-column typographic strip) -->
	<section id="carakerja" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="max-w-xl pb-6">
			<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
				Cara Kerja Pesanan
			</h2>
			<p class="mt-1 text-xs text-muted-foreground sm:text-sm">
				Alur singkat dari mengirim detail kebutuhan hingga pembayaran selesai.
			</p>
		</div>

		<div
			class="grid grid-cols-1 divide-y divide-border/70 rounded-2xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0"
		>
			{#each workflowSteps as step (step.title)}
				<div class="space-y-1.5 p-6">
					<h3 class="text-sm font-bold text-foreground sm:text-base">{step.title}</h3>
					<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">{step.desc}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Closing CTA -->
	<section class="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
		<div
			class="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-9"
		>
			<div class="max-w-xl space-y-1.5">
				<h2 class="text-xl font-black tracking-tight sm:text-2xl">
					Siap titip, antar, atau minta bantuan hari ini?
				</h2>
				<p class="text-xs leading-relaxed text-primary-foreground/90 sm:text-sm">
					{#if data?.user}
						Buat pesanan langsung atau pantau progres pesanan yang sedang berjalan.
					{:else}
						Masuk atau daftar akun gratis untuk memantau status, chat kurir, dan bukti foto pesanan.
					{/if}
				</p>
			</div>

			<div class="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
				<a
					href={resolve('/pesan')}
					class="inline-flex h-11 items-center justify-center rounded-xl bg-background px-5 text-xs font-bold text-primary transition-colors hover:bg-background/90"
				>
					Buat Pesanan
				</a>
				{#if data?.user}
					<a
						href={resolve('/pesanan')}
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/30 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Pesanan Saya
					</a>
				{:else}
					<a
						href={resolve('/daftar')}
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/30 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Daftar Akun
					</a>
				{/if}
			</div>
		</div>
	</section>
</div>
