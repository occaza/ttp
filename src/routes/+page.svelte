<script lang="ts">
	import type { PageData } from './$types';
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button/index.js';
	import CategoryCard from '#lib/components/CategoryCard.svelte';
	import ServiceCard from '#lib/components/ServiceCard.svelte';
	import {
		Camera,
		ChevronDown,
		ClipboardList,
		CreditCard,
		MapPin,
		MessageSquare,
		Receipt,
		ShieldCheck,
		Truck
	} from 'lucide-svelte';

	let { data }: { data: PageData } = $props();

	let activeCategoryId = $state<string>('all');
	let openFaqIndex = $state<number | null>(null);

	const categoryMap = $derived(new Map(data.categories.map((c) => [c.id, c])));

	const filteredServices = $derived(
		activeCategoryId === 'all'
			? data.services.slice(0, 6)
			: data.services.filter((s) => s.category_id === activeCategoryId)
	);

	const workflowSteps = [
		{
			step: '1',
			title: 'Pilih Layanan',
			desc: 'Temukan layanan yang tersedia atau tuliskan kebutuhanmu.',
			icon: ClipboardList
		},
		{
			step: '2',
			title: 'Diproses Kurir',
			desc: 'Kurir mengerjakan pesanan dan mengirimkan bukti pengerjaan.',
			icon: Truck
		},
		{
			step: '3',
			title: 'Selesaikan Pembayaran',
			desc: 'Bayar sesuai tarif jasa dan nota asli belanja.',
			icon: CreditCard
		}
	];

	const advantages = [
		{
			title: 'Tarif jasa transparan',
			desc: 'Biaya layanan dan satuannya tampil jelas di awal sebelum pesanan dikirim.',
			icon: ShieldCheck
		},
		{
			title: 'Belanja berdasarkan nota asli',
			desc: 'Harga barang titipan mengikuti struk resmi toko tanpa markup tersembunyi.',
			icon: Receipt
		},
		{
			title: 'Bukti pengerjaan melalui foto',
			desc: 'Kurir mengunggah foto nota belanja dan bukti pengantaran di halaman pesanan.',
			icon: Camera
		},
		{
			title: 'Komunikasi dengan kurir',
			desc: 'Sampaikan detail atau perubahan langsung melalui chat di dalam detail pesanan.',
			icon: MessageSquare
		},
		{
			title: 'Pembayaran non-tunai',
			desc: 'Mendukung pembayaran melalui QRIS dan Transfer Bank dengan unggah bukti.',
			icon: CreditCard
		}
	];

	const operationalAreas = ['Gatak', 'Gawok', 'Trangsan', 'Mayang', 'Kartasura', 'Baki'];

	const faqs = [
		{
			q: 'Bagaimana cara membuat pesanan?',
			a: 'Pilih salah satu layanan yang tersedia atau klik Buat Pesanan, isi lokasi awal, daftar kebutuhan, serta alamat tujuan, lalu kirim pesanan.'
		},
		{
			q: 'Bagaimana perhitungan tarif jasa?',
			a: 'Setiap layanan memiliki tarif dasar sesuai jenisnya, misalnya per pesanan, per antar, per jam, atau per lokasi. Tarif tampil jelas sebelum kamu mengirim pesanan.'
		},
		{
			q: 'Apakah harga barang sudah termasuk biaya jasa?',
			a: 'Belum. Tarif jasa terpisah dari harga barang. Jika ada pembelian barang di toko atau apotek, nominal belanja dibayarkan sesuai nota asli.'
		},
		{
			q: 'Bagaimana cara pembayaran?',
			a: 'Pembayaran dilakukan secara non-tunai melalui QRIS atau Transfer Bank di halaman detail pesanan, lalu unggah bukti pembayaran untuk diverifikasi.'
		},
		{
			q: 'Apakah saya mendapatkan bukti pembelian?',
			a: 'Ya. Kurir mengunggah foto nota belanja atau dokumentasi pengerjaan langsung pada halaman detail pesananmu.'
		},
		{
			q: 'Apakah layanan tersedia di luar Gatak?',
			a: 'Ya, cakupan aktif mencakup Gatak, Gawok, Trangsan, Mayang, Kartasura, Baki, serta area Solo Raya sekitarnya yang terjangkau.'
		},
		{
			q: 'Bagaimana cara menghubungi kurir?',
			a: 'Setelah pesanan dibuat, kamu bisa langsung mengirim pesan lewat fitur chat di halaman detail pesanan.'
		}
	];
</script>

<svelte:head>
	<title>Titipin - Layanan Lokal Titip Beli, Antar Barang &amp; Bantuan Harian</title>
	<meta
		name="description"
		content="Mulai dari titip beli makanan, antar barang, hingga bantuan harian di area Gatak, Gawok, Kartasura, dan Baki dengan tarif jasa transparan."
	/>
</svelte:head>

<div class="space-y-16 sm:space-y-24">
	<!-- B. Hero Section -->
	<section class="border-b border-border/70 bg-background pt-8 pb-12 sm:pt-14 sm:pb-18">
		<div class="mx-auto max-w-6xl px-4 sm:px-6">
			<div class="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
				<div class="space-y-6 lg:col-span-7">
					<h1
						class="text-3xl font-black tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-5xl"
					>
						Perlu Sesuatu? Biar Titipin yang Urus.
					</h1>

					<p class="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
						Mulai dari titip beli makanan, antar barang, hingga bantuan harian. Pesan layanan lokal
						dengan tarif jasa transparan dan bukti pengerjaan.
					</p>

					<div class="flex flex-wrap items-center gap-3 pt-1">
						<Button href={resolve('/pesan')} class="h-11 px-6 text-xs font-bold sm:text-sm">
							Buat Pesanan
						</Button>
						<Button
							href="#layanan-populer"
							variant="outline"
							class="h-11 px-5 text-xs font-semibold sm:text-sm"
						>
							Jelajahi Layanan
						</Button>
					</div>
				</div>

				<!-- Clean Local Service Illustration (SVG using project palette) -->
				<div class="lg:col-span-5">
					<div class="rounded-2xl border border-border bg-card p-6 sm:p-7">
						<svg
							viewBox="0 0 360 240"
							class="h-auto w-full"
							role="img"
							aria-label="Ilustrasi alur layanan lokal Titipin dari permintaan hingga pengantaran"
						>
							<rect x="16" y="20" width="328" height="200" rx="16" class="fill-muted/40" />
							<!-- Route line -->
							<path
								d="M72 150 C 130 150, 140 86, 195 86 C 245 86, 255 142, 292 142"
								fill="none"
								stroke="currentColor"
								stroke-width="2.5"
								stroke-dasharray="6 6"
								class="text-primary/60"
							/>
							<!-- Origin node: Store -->
							<rect
								x="36"
								y="112"
								width="72"
								height="72"
								rx="14"
								class="fill-card stroke-border"
								stroke-width="1.5"
							/>
							<rect x="52" y="128" width="40" height="8" rx="4" class="fill-primary/25" />
							<rect x="52" y="144" width="28" height="6" rx="3" class="fill-muted-foreground/30" />
							<circle cx="72" cy="112" r="7" class="fill-primary" />
							<!-- Middle node: Receipt / Verification -->
							<rect
								x="152"
								y="44"
								width="86"
								height="82"
								rx="14"
								class="fill-card stroke-primary/40"
								stroke-width="1.5"
							/>
							<rect x="168" y="60" width="54" height="8" rx="4" class="fill-primary" />
							<rect x="168" y="76" width="42" height="6" rx="3" class="fill-muted-foreground/35" />
							<rect x="168" y="88" width="48" height="6" rx="3" class="fill-muted-foreground/25" />
							<rect x="168" y="102" width="32" height="8" rx="4" class="fill-primary/25" />
							<!-- Destination node: Delivery -->
							<rect
								x="252"
								y="108"
								width="72"
								height="72"
								rx="14"
								class="fill-card stroke-border"
								stroke-width="1.5"
							/>
							<circle cx="288" cy="134" r="14" class="fill-primary/15" />
							<path
								d="M282 134 l4 4 l8 -8"
								fill="none"
								stroke="currentColor"
								stroke-width="2.5"
								stroke-linecap="round"
								stroke-linejoin="round"
								class="text-primary"
							/>
							<rect x="268" y="156" width="40" height="6" rx="3" class="fill-muted-foreground/30" />
						</svg>
						<div
							class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3.5 text-xs text-muted-foreground"
						>
							<span>Tarif jelas sebelum kirim</span>
							<span>Foto nota &amp; bukti antar</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- C. Quick Service Categories -->
	<section id="kategori" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="flex flex-col justify-between gap-2 pb-6 sm:flex-row sm:items-end">
			<div class="space-y-1">
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Kategori Layanan
				</h2>
				<p class="text-xs text-muted-foreground sm:text-sm">
					Empat jenis bantuan yang bisa kamu pesan sesuai kebutuhan.
				</p>
			</div>
			<a href={resolve('/kategori')} class="text-xs font-semibold text-primary hover:underline">
				Lihat direktori lengkap
			</a>
		</div>

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.categories as cat (cat.id)}
				<CategoryCard
					slug={cat.slug}
					name={cat.name}
					description={cat.description}
					icon={cat.icon}
				/>
			{/each}
		</div>
	</section>

	<!-- D. Popular Services (Live DB + Filter Tabs) -->
	<section id="layanan-populer" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div
			class="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 md:flex-row md:items-end"
		>
			<div class="space-y-1">
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Layanan yang Sering Dicari
				</h2>
				<p class="text-xs text-muted-foreground sm:text-sm">
					Pilih layanan langsung dengan tarif dasar yang sudah tertera.
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter layanan">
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
					Semua
				</button>
				{#each data.categories as cat (cat.id)}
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
						{cat.name}
					</button>
				{/each}
			</div>
		</div>

		{#if filteredServices.length > 0}
			<div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each filteredServices as svc (svc.id)}
					{@const cat = categoryMap.get(svc.category_id)}
					<ServiceCard
						id={svc.id}
						title={svc.title}
						categoryName={cat?.name || 'Layanan'}
						categorySlug={cat?.slug || ''}
						storeLocation={svc.store_location}
						coverageArea={svc.coverage_area}
						baseFee={svc.base_fee}
						priceUnit={svc.price_unit}
					/>
				{/each}
			</div>
		{:else}
			<div class="mt-6 rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
				<p class="text-sm font-semibold text-foreground">
					Belum ada layanan terdaftar pada kategori ini.
				</p>
				<p class="mt-1 text-xs text-muted-foreground">
					Kamu tetap bisa menuliskan kebutuhanmu lewat pesanan kustom.
				</p>
				<div class="mt-4">
					<Button size="sm" href={resolve('/pesan')} class="text-xs font-bold">
						Buat Pesanan Kustom
					</Button>
				</div>
			</div>
		{/if}
	</section>

	<!-- E. How It Works -->
	<section id="carakerja" class="border-y border-border/70 bg-muted/25 py-14 sm:py-18">
		<div class="mx-auto max-w-6xl px-4 sm:px-6">
			<div class="max-w-xl space-y-1 pb-8">
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">Cara Kerja</h2>
				<p class="text-xs text-muted-foreground sm:text-sm">
					Tiga langkah dari mengirim permintaan hingga pesanan selesai.
				</p>
			</div>

			<div class="grid grid-cols-1 gap-5 md:grid-cols-3">
				{#each workflowSteps as item (item.step)}
					{@const StepIcon = item.icon}
					<div class="rounded-2xl border border-border bg-card p-6">
						<div class="flex items-center justify-between">
							<div
								class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"
							>
								<StepIcon class="size-5" aria-hidden="true" />
							</div>
							<span class="text-xs font-bold text-muted-foreground tabular-nums">
								Langkah {item.step}
							</span>
						</div>
						<h3 class="mt-4 text-base font-bold text-foreground">{item.title}</h3>
						<p class="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							{item.desc}
						</p>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- F. Why Choose Titipin? -->
	<section id="keunggulan" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="grid items-start gap-8 lg:grid-cols-12">
			<div class="space-y-2 lg:col-span-5">
				<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
					Mengapa Memilih Titipin?
				</h2>
				<p class="text-sm leading-relaxed text-muted-foreground">
					Setiap pesanan mengikuti prinsip keterbukaan tarif, nota belanja asli, dan bukti foto
					pengerjaan.
				</p>
			</div>

			<div class="divide-y divide-border/70 rounded-2xl border border-border bg-card lg:col-span-7">
				{#each advantages as adv (adv.title)}
					{@const AdvIcon = adv.icon}
					<div class="flex items-start gap-4 p-4 sm:p-5">
						<div
							class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
						>
							<AdvIcon class="size-4.5" aria-hidden="true" />
						</div>
						<div class="space-y-0.5">
							<h3 class="text-sm font-bold text-foreground">{adv.title}</h3>
							<p class="text-xs leading-relaxed text-muted-foreground">{adv.desc}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- G. Operational Coverage -->
	<section id="area" class="mx-auto max-w-6xl px-4 sm:px-6">
		<div class="rounded-2xl border border-border bg-card p-6 sm:p-8">
			<div class="grid items-center gap-8 lg:grid-cols-12">
				<div class="space-y-2 lg:col-span-5">
					<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
						Area Layanan Aktif
					</h2>
					<p class="text-xs leading-relaxed text-muted-foreground sm:text-sm">
						Melayani pengiriman dan bantuan harian di wilayah utama berikut serta area Solo Raya
						sekitarnya yang terjangkau.
					</p>
				</div>

				<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
					{#each operationalAreas as area (area)}
						<div
							class="flex items-center gap-2 rounded-xl border border-border/80 bg-muted/25 px-3.5 py-3"
						>
							<MapPin class="size-4 shrink-0 text-primary" aria-hidden="true" />
							<span class="text-xs font-bold text-foreground sm:text-sm">{area}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- H. FAQ -->
	<section id="faq" class="mx-auto max-w-4xl px-4 sm:px-6">
		<div class="space-y-1 pb-6 text-center">
			<h2 class="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
				Pertanyaan yang Sering Diajukan
			</h2>
			<p class="text-xs text-muted-foreground sm:text-sm">
				Informasi singkat mengenai cara pesan, tarif, pembayaran, dan cakupan wilayah.
			</p>
		</div>

		<div class="divide-y divide-border/70 rounded-2xl border border-border bg-card">
			{#each faqs as faq, index (faq.q)}
				{@const isOpen = openFaqIndex === index}
				<div>
					<button
						type="button"
						aria-expanded={isOpen}
						onclick={() => (openFaqIndex = isOpen ? null : index)}
						class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
					>
						<span>{faq.q}</span>
						<ChevronDown
							class="size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none {isOpen
								? 'rotate-180 text-primary'
								: ''}"
							aria-hidden="true"
						/>
					</button>
					{#if isOpen}
						<div class="px-5 pb-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
							{faq.a}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</section>

	<!-- I. Final CTA -->
	<section class="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
		<div
			class="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-10"
		>
			<div class="max-w-xl space-y-2">
				<h2 class="text-2xl font-black tracking-tight sm:text-3xl">
					Urusan Jadi Lebih Mudah Bersama Titipin.
				</h2>
				<p class="text-xs leading-relaxed text-primary-foreground/90 sm:text-sm">
					Temukan layanan yang kamu butuhkan dan biarkan kami membantu menyelesaikannya.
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
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/35 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Pesanan Saya
					</a>
				{:else}
					<a
						href={resolve('/daftar')}
						class="inline-flex h-11 items-center justify-center rounded-xl border border-primary-foreground/35 px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
					>
						Daftar Sekarang
					</a>
				{/if}
			</div>
		</div>
	</section>
</div>
