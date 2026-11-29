<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Select } from '#lib/components/ui/select/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import {
		Carrot,
		CheckCircle2,
		ChevronRight,
		HandHelping,
		MapPin,
		Pill,
		Search,
		ShoppingBag,
		Sparkles,
		Store,
		Truck,
		Utensils,
		Wrench,
		XCircle
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let searchQuery = $state('');
	let selectedLocation = $state('Gatak (Pusat)');

	const locations = [
		'Gatak (Pusat)',
		'Gawok & Blimbing',
		'Trangsan & Luwang',
		'Mayang & Sanggung',
		'Kartasura & UMS',
		'Baki & Gentan',
		'Sawit & Sekitarnya'
	];

	const locationOptions = locations.map((loc) => ({ value: loc, label: loc }));

	const categoryIcons: Record<string, typeof ShoppingBag> = {
		'shopping-bag': ShoppingBag,
		dititipin: ShoppingBag,
		truck: Truck,
		dianterin: Truck,
		'pickup-delivery': Truck,
		'hand-helping': HandHelping,
		dibantuin: HandHelping,
		wrench: Wrench,
		utensils: Utensils,
		'food-beverage': Utensils,
		store: Store,
		'grocery-mart': Store,
		carrot: Carrot,
		'traditional-market': Carrot,
		pill: Pill,
		pharmacy: Pill,
		sparkles: Sparkles,
		'custom-request': Sparkles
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

	const filteredCategories = $derived(
		searchQuery.trim()
			? resolvedCategories.filter(
					(cat) =>
						cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
						cat.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
						cat.examples.some((ex) => ex.toLowerCase().includes(searchQuery.toLowerCase()))
				)
			: resolvedCategories
	);

	const workflowSteps = [
		{
			num: '1',
			title: 'Pilih layanan dan isi detail',
			desc: 'Tentukan kategori Dititipin, Dianterin, atau Dibantuin, lalu tulis lokasi dan catatan kebutuhan Anda.'
		},
		{
			num: '2',
			title: 'Dikerjakan mitra di lokasi',
			desc: 'Mitra membeli barang, mengantar kiriman, atau menyelesaikan tugas sambil mengirim pembaruan foto.'
		},
		{
			num: '3',
			title: 'Bayar sesuai kesepakatan',
			desc: 'Tarif jasa disepakati sejak awal. Jika ada pembelian barang, biayanya mengikuti nota asli.'
		}
	];

	const comparisons = [
		{
			feature: 'Cakupan layanan',
			titipin: 'Titip beli di mana saja, antar barang/dokumen, hingga bantuan harian',
			other: 'Terbatas pada restoran atau toko rekanan aplikasi'
		},
		{
			feature: 'Harga barang titipan',
			titipin: 'Mengikuti harga asli di lokasi sesuai foto nota',
			other: 'Sering lebih mahal dari harga beli langsung di tempat'
		},
		{
			feature: 'Struktur biaya jasa',
			titipin: 'Tarif dasar jasa tampil jelas di awal sebelum konfirmasi',
			other: 'Berubah-ubah dengan biaya tambahan saat jam ramai'
		},
		{
			feature: 'Bukti pengerjaan',
			titipin: 'Foto nota belanja atau dokumentasi lokasi dikirim di detail pesanan',
			other: 'Hanya menampilkan ringkasan status di layar'
		}
	];
</script>

<svelte:head>
	<title>Titipin - Layanan Titip, Antar &amp; Bantuan Lokal Gatak</title>
	<meta
		name="description"
		content="Layanan lokal Dititipin, Dianterin, dan Dibantuin untuk area Gatak, Gawok, hingga Kartasura dengan tarif jelas sejak awal."
	/>
</svelte:head>

<div class="space-y-16 sm:space-y-24">
	<!-- Hero Section (Solid ground, clear split hierarchy, zero generic gradients) -->
	<section class="border-b border-border/70 bg-background pt-10 pb-14 sm:pt-16 sm:pb-20">
		<div class="mx-auto max-w-6xl px-4 sm:px-6">
			<div class="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
				<div class="space-y-6 lg:col-span-7">
					<h1
						class="text-3xl font-black tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-5xl"
					>
						Titip beli, antar barang, hingga bantuan harian di sekitar Gatak.
					</h1>

					<p class="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						Satu tempat untuk kebutuhan lokal di area Gatak, Gawok, hingga Kartasura. Pilih layanan
						Dititipin, Dianterin, atau Dibantuin dengan tarif jasa yang jelas sejak awal.
					</p>

					<!-- Location & Search Bar -->
					<form
						onsubmit={(e) => {
							e.preventDefault();
							const params = new SvelteURLSearchParams();
							if (searchQuery.trim()) params.set('q', searchQuery.trim());
							if (selectedLocation) params.set('area', selectedLocation);
							const qs = params.toString();
							// eslint-disable-next-line svelte/no-navigation-without-resolve
							void goto(qs ? `${resolve('/layanan')}?${qs}` : resolve('/layanan'));
						}}
						class="rounded-2xl border border-border bg-card p-2.5 sm:p-3"
					>
						<div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
							<label class="sr-only" for="hero-area">Pilih area layanan</label>
							<div
								class="flex min-h-11 items-center gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-1 sm:w-52"
							>
								<MapPin class="size-4 shrink-0 text-primary" />
								<Select
									id="hero-area"
									bind:value={selectedLocation}
									options={locationOptions}
									triggerClass="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
								/>
							</div>

							<div class="relative flex-1">
								<label class="sr-only" for="hero-search">Cari layanan atau tempat</label>
								<Search
									class="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground sm:top-3"
								/>
								<Input
									id="hero-search"
									type="text"
									bind:value={searchQuery}
									placeholder="Cari layanan (Gacoan, roti, dokumen, survey...)"
									class="h-11 border-border/70 pl-9 text-base sm:h-10 sm:text-sm"
								/>
							</div>

							<Button type="submit" class="h-11 px-5 text-sm font-bold sm:h-10 sm:text-xs">
								Cari Layanan
							</Button>
						</div>
					</form>

					<!-- Direct Action & Honest Baseline -->
					<div class="flex flex-wrap items-center gap-4 pt-1">
						<Button href={resolve('/pesan')} variant="outline" class="h-11 px-4 text-xs font-bold">
							Buat Pesanan Langsung
						</Button>
						<span class="text-xs text-muted-foreground">
							Pembelian barang mengikuti nota asli toko
						</span>
					</div>
				</div>

				<!-- Live Service Pillars Directory (Real DB categories, no fake order numbers) -->
				<div class="lg:col-span-5">
					<div class="overflow-hidden rounded-2xl border border-border bg-card">
						<div class="flex items-center justify-between border-b border-border/70 px-5 py-4">
							<div>
								<h2 class="text-sm font-bold text-foreground">Layanan Aktif Titipin</h2>
								<p class="text-xs text-muted-foreground">Pilih langsung sesuai kebutuhan Anda</p>
							</div>
							<a
								href={resolve('/kategori')}
								class="text-xs font-semibold text-primary hover:underline"
							>
								Semua
							</a>
						</div>

						{#if resolvedCategories.length > 0}
							<div class="divide-y divide-border/70">
								{#each resolvedCategories as cat (cat.id)}
									{@const IconComp = cat.icon}
									<a
										href={resolve('/kategori/[slug]', { slug: cat.slug })}
										class="group flex items-start gap-3.5 px-5 py-4 transition-colors hover:bg-muted/35"
									>
										<div
											class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
										>
											<IconComp class="size-4.5" />
										</div>
										<div class="min-w-0 flex-1">
											<div class="flex items-center justify-between gap-2">
												<span
													class="text-sm font-bold text-foreground transition-colors group-hover:text-primary"
												>
													{cat.name}
												</span>
												<ChevronRight
													class="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
												/>
											</div>
											<p class="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
												{cat.desc}
											</p>
										</div>
									</a>
								{/each}
							</div>
						{:else}
							<div class="p-6 text-center text-xs text-muted-foreground">
								Daftar kategori layanan sedang dimuat. Anda tetap dapat langsung
								<a href={resolve('/pesan')} class="font-semibold text-primary underline">
									membuat pesanan di sini
								</a>.
							</div>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Core Categories & Service Examples -->
	<section id="eksplor" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div
			class="flex flex-col items-start justify-between gap-3 border-b border-border/70 pb-5 sm:flex-row sm:items-end"
		>
			<div>
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Jenis Layanan yang Tersedia
				</h2>
				<p class="mt-1 text-xs text-muted-foreground sm:text-sm">
					Cakupan aktif untuk area {selectedLocation} dan sekitarnya.
				</p>
			</div>
			<a
				href={resolve('/layanan')}
				class="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-primary hover:underline"
			>
				<span>Lihat Semua Layanan</span>
				<ChevronRight class="size-4" />
			</a>
		</div>

		{#if filteredCategories.length === 0}
			<div
				class="mt-6 rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-xs text-muted-foreground"
			>
				Tidak ada kategori yang cocok dengan "{searchQuery}". Coba kata kunci lain atau
				<a href={resolve('/pesan')} class="font-semibold text-primary underline">
					buat pesanan langsung
				</a>.
			</div>
		{:else}
			<div class="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
				{#each filteredCategories as category (category.id)}
					{@const IconComponent = category.icon}
					<a
						href={resolve('/kategori/[slug]', { slug: category.slug })}
						class="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/60"
					>
						<div class="space-y-3">
							<div class="flex items-center justify-between gap-3">
								<div
									class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
								>
									<IconComponent class="size-5" />
								</div>
								<ChevronRight
									class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
								/>
							</div>

							<div>
								<h3 class="text-lg font-bold text-foreground group-hover:text-primary">
									{category.name}
								</h3>
								<p class="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
									{category.desc}
								</p>
							</div>
						</div>

						{#if category.examples.length > 0}
							<div class="mt-5 flex flex-wrap gap-1.5 border-t border-border/60 pt-4">
								{#each category.examples as example (example)}
									<span
										class="rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground"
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

	<!-- How It Works (Hairline-divided step strip, no copy-paste grey boxes) -->
	<section id="carakerja" class="border-y border-border/70 bg-muted/25 py-14 sm:py-18">
		<div class="mx-auto max-w-6xl px-4 sm:px-6">
			<div class="max-w-xl">
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Alur Pemesanan
				</h2>
				<p class="mt-1.5 text-xs text-muted-foreground sm:text-sm">
					Dari mengirim detail kebutuhan hingga tugas selesai di tempat Anda.
				</p>
			</div>

			<div
				class="mt-8 grid grid-cols-1 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0"
			>
				{#each workflowSteps as item (item.num)}
					<div class="p-6">
						<span class="text-xs font-extrabold text-primary tabular-nums">
							0{item.num}
						</span>
						<h3 class="mt-2 text-base font-bold text-foreground">{item.title}</h3>
						<p class="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							{item.desc}
						</p>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Transparent Comparison -->
	<section id="keunggulan" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="max-w-xl">
			<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
				Mengapa Memakai Titipin
			</h2>
			<p class="mt-1.5 text-xs text-muted-foreground sm:text-sm">
				Perbandingan skema layanan lokal Titipin dibanding aplikasi pesan antar biasa.
			</p>
		</div>

		<div class="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
			<div
				class="hidden grid-cols-12 border-b border-border/80 bg-muted/50 px-5 py-3.5 text-xs font-bold sm:grid"
			>
				<div class="col-span-4 text-foreground">Aspek</div>
				<div class="col-span-4 text-primary">Titipin</div>
				<div class="col-span-4 text-muted-foreground">Aplikasi Pesan Antar Biasa</div>
			</div>

			<div class="divide-y divide-border/60">
				{#each comparisons as comp (comp.feature)}
					<div class="grid grid-cols-1 gap-2.5 p-4 text-xs sm:grid-cols-12 sm:items-center sm:p-5">
						<div class="font-bold text-foreground sm:col-span-4">{comp.feature}</div>
						<div
							class="flex items-start gap-2 font-medium text-emerald-700 sm:col-span-4 sm:pr-3 dark:text-emerald-300"
						>
							<CheckCircle2 class="mt-0.5 size-4 shrink-0 text-emerald-600" />
							<span>{comp.titipin}</span>
						</div>
						<div class="flex items-start gap-2 text-muted-foreground sm:col-span-4 sm:pr-3">
							<XCircle class="mt-0.5 size-4 shrink-0 text-muted-foreground/70" />
							<span>{comp.other}</span>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Closing CTA -->
	<section id="bantuan" class="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
		<div
			class="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-10"
		>
			<div class="max-w-xl">
				<h2 class="text-xl font-black tracking-tight sm:text-2xl">
					Perlu titip beli, antar barang, atau bantuan harian hari ini?
				</h2>
				<p class="mt-2 text-xs leading-relaxed text-primary-foreground/90 sm:text-sm">
					{#if data?.user}
						Kirim detail pesanan, pantau progres pengerjaan, dan lihat bukti foto langsung dari akun
						Anda.
					{:else}
						Buat akun gratis untuk mengirim pesanan, memantau progres, dan melihat bukti pengerjaan
						secara langsung.
					{/if}
				</p>
			</div>

			<div class="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row">
				{#if data?.user}
					<a
						href={resolve('/pesan')}
						class="inline-flex h-11 items-center justify-center rounded-xl bg-background px-5 text-xs font-bold text-primary transition-colors hover:bg-background/90"
					>
						Buat Pesanan
					</a>
					<a
						href={resolve('/pesanan')}
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/30 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Pesanan Saya
					</a>
				{:else}
					<a
						href={resolve('/daftar')}
						class="inline-flex h-11 items-center justify-center rounded-xl bg-background px-5 text-xs font-bold text-primary transition-colors hover:bg-background/90"
					>
						Daftar Akun
					</a>
					<a
						href={resolve('/pesan')}
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/30 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Buat Pesanan
					</a>
				{/if}
			</div>
		</div>
	</section>
</div>
