<script lang="ts">
	import { resolve } from '$app/paths';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { HandHelping, MapPin, Pill, ShoppingBag, Truck } from 'lucide-svelte';

	interface Props {
		id: string;
		title: string;
		categoryName: string;
		categorySlug?: string;
		storeLocation?: string | null;
		coverageArea: string;
		baseFee: number;
		priceUnit?: string | null;
	}

	let {
		id,
		title,
		categoryName,
		categorySlug = '',
		storeLocation = null,
		coverageArea,
		baseFee,
		priceUnit = 'pesanan'
	}: Props = $props();

	const IconComp = $derived.by(() => {
		switch (categorySlug) {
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
</script>

<article
	class="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
>
	<div class="space-y-3">
		<div class="flex items-center justify-between gap-2">
			<Badge variant="secondary" class="gap-1.5 text-[11px] font-semibold">
				<IconComp class="size-3 text-primary" aria-hidden="true" />
				<span>{categoryName}</span>
			</Badge>
			<span class="text-xs font-extrabold text-primary tabular-nums">
				Rp {Number(baseFee).toLocaleString('id-ID')}/{priceUnit || 'pesanan'}
			</span>
		</div>

		<div class="space-y-1">
			<h3 class="text-base font-bold text-foreground">
				<a
					href={resolve('/layanan/[id]', { id })}
					class="transition-colors hover:text-primary focus-visible:underline focus-visible:outline-none"
				>
					{title}
				</a>
			</h3>
			<p class="flex items-start gap-1.5 text-xs text-muted-foreground">
				<MapPin class="mt-0.5 size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
				<span class="line-clamp-2">{storeLocation || coverageArea}</span>
			</p>
		</div>
	</div>

	<div class="mt-4 flex items-center gap-2 border-t border-border/60 pt-3.5">
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<Button
			size="sm"
			href={`${resolve('/pesan')}?service_id=${id}`}
			class="h-9 flex-1 text-xs font-bold"
		>
			Pesan
		</Button>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		<Button
			size="sm"
			variant="outline"
			href={resolve('/layanan/[id]', { id })}
			class="h-9 px-3 text-xs font-semibold"
		>
			Detail
		</Button>
	</div>
</article>
