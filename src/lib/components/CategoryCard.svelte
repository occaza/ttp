<script lang="ts">
	import { resolve } from '$app/paths';
	import { ChevronRight, HandHelping, Pill, ShoppingBag, Truck } from 'lucide-svelte';

	interface Props {
		slug: string;
		name: string;
		description: string | null;
		icon?: string;
	}

	let { slug, name, description, icon = '' }: Props = $props();

	const IconComp = $derived.by(() => {
		const key = icon || slug;
		switch (key) {
			case 'truck':
			case 'dianterin':
				return Truck;
			case 'hand-helping':
			case 'dibantuin':
				return HandHelping;
			case 'pill':
			case 'diobatin':
				return Pill;
			default:
				return ShoppingBag;
		}
	});

	const resolvedDescription = $derived.by(() => {
		if (description && description.trim().length > 0) return description;
		switch (slug) {
			case 'dititipin':
				return 'Titip beli makanan, minuman, belanjaan harian, dan produk dari toko pilihan.';
			case 'dianterin':
				return 'Pengantaran dokumen, paket lokal, barang tertinggal, atau bantuan antar.';
			case 'dibantuin':
				return 'Survey lokasi, bersih-bersih, bantuan antre, dan urusan praktis harian.';
			case 'diobatin':
				return 'Bantuan pembelian obat di apotek pilihan. Bukan layanan konsultasi atau resep medis.';
			default:
				return 'Layanan lokal sesuai kebutuhan Anda.';
		}
	});
</script>

<a
	href={resolve('/kategori/[slug]', { slug })}
	class="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
>
	<div class="space-y-3">
		<div class="flex items-center justify-between gap-3">
			<div
				class="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
			>
				<IconComp class="size-5" aria-hidden="true" />
			</div>
			<ChevronRight
				class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
				aria-hidden="true"
			/>
		</div>

		<div class="space-y-1">
			<h3 class="text-base font-bold text-foreground group-hover:text-primary">{name}</h3>
			<p class="text-xs leading-relaxed text-muted-foreground">
				{resolvedDescription}
			</p>
		</div>
	</div>

	<div class="mt-4 pt-3 text-xs font-semibold text-primary">
		Lihat layanan {name}
	</div>
</a>
