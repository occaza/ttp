<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import {
		ORDER_STATUS_LABELS,
		formatCleanAddress,
		formatWhatsAppUrl
	} from '#lib/constants/order.js';
	import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '#lib/constants/payment.js';
	import type { PricingSnapshot } from '#lib/server/pricing.js';
	import type { PaymentMethod } from '#lib/types/database.types.js';
	import {
		AlertCircle,
		AlertTriangle,
		ArrowLeft,
		Check,
		CheckCircle2,
		Clock,
		Copy,
		FileText,
		MapPin,
		MessageSquare,
		Phone,
		Send,
		ShieldCheck,
		Star,
		Store,
		Truck,
		Upload,
		Wallet
	} from 'lucide-svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Select } from '#lib/components/ui/select/index.js';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const o = $derived(data.order);
	const p = $derived(data.payment);
	const isRunnerView = $derived(data.isAdmin || data.isProvider);

	const statusMeta = $derived(
		ORDER_STATUS_LABELS[o.status] || {
			label: o.status,
			badgeClass: 'bg-muted text-muted-foreground'
		}
	);
	const paymentStatusMeta = $derived(
		p ? PAYMENT_STATUS_LABELS[p.status] : PAYMENT_STATUS_LABELS.unpaid
	);

	const pricingSnapshot = $derived(o.pricing_snapshot as unknown as PricingSnapshot);
	const expectedTotalAmount = $derived(Number(o.actual_total || o.total_estimated || 0));

	let showDisputeForm = $state(false);
	let submittingDispute = $state(false);
	let disputeReason = $state('');
	let disputeDescription = $state('');

	const DISPUTE_STATUS_LABELS: Record<string, string> = {
		open: 'Menunggu',
		investigating: 'Ditinjau',
		resolved: 'Selesai',
		dismissed: 'Ditutup'
	};

	const ORDER_STEPS = [
		{ num: 1, label: 'Menunggu' },
		{ num: 2, label: 'Diproses' },
		{ num: 3, label: 'Diantar' },
		{ num: 4, label: 'Selesai' }
	];

	const stepNumber = $derived.by(() => {
		switch (o.status) {
			case 'pending':
				return 1;
			case 'accepted':
			case 'shopping':
				return 2;
			case 'purchased':
			case 'delivering':
				return 3;
			case 'completed':
				return 4;
			default:
				return 0;
		}
	});

	const stepFocus = $derived.by(() => {
		switch (o.status) {
			case 'pending':
				return {
					title: 'Menunggu Konfirmasi',
					subtitle: `Pesanan masuk untuk ${o.origin_name}. Kurir akan segera mengonfirmasi.`,
					icon: Clock,
					toneClass: 'border-amber-500/30 bg-amber-500/5'
				};
			case 'accepted':
			case 'shopping':
				return {
					title: `Sedang Diproses di ${o.origin_name}`,
					subtitle:
						'Petugas sedang menuju atau membelikan kebutuhan Anda. Update dikirim via chat.',
					icon: Store,
					toneClass: 'border-primary/30 bg-primary/5'
				};
			case 'purchased':
			case 'delivering':
				return {
					title: 'Sedang Diantar ke Tujuan',
					subtitle: `Menuju ${formatCleanAddress(o.destination_address_text)}.`,
					icon: Truck,
					toneClass: 'border-primary/30 bg-primary/5'
				};
			case 'completed':
				return {
					title: 'Pesanan Selesai',
					subtitle: 'Terima kasih sudah menggunakan layanan Titipin.',
					icon: CheckCircle2,
					toneClass: 'border-emerald-500/30 bg-emerald-500/5'
				};
			default:
				return {
					title: o.status === 'cancelled' ? 'Pesanan Dibatalkan' : 'Pesanan Ditolak',
					subtitle: o.cancellation_reason || 'Pesanan ini telah dihentikan.',
					icon: AlertCircle,
					toneClass: 'border-rose-500/30 bg-rose-500/5'
				};
		}
	});
	const StepIcon = $derived(stepFocus.icon);

	const waUrl = $derived.by(() => {
		const msg = encodeURIComponent(
			`Halo Titipin, saya ingin menanyakan pesanan ${o.order_number} (${o.origin_name}).`
		);
		return `https://wa.me/628161666202?text=${msg}`;
	});

	async function copyBankAccount(accountNumber: string) {
		try {
			await navigator.clipboard.writeText(accountNumber);
			toast.success('Nomor rekening disalin.');
		} catch {
			toast.error('Gagal menyalin nomor rekening.');
		}
	}

	// Local UI state
	let isCancelling = $state(false);
	let showCancelInline = $state(false);
	let cancelReason = $state('Salah tulis rincian / berubah pikiran');

	let chatInput = $state('');
	let sendingChat = $state(false);
	let uploadingEvidence = $state(false);
	let attachmentType = $state<'receipt' | 'delivery_proof' | 'chat_image'>('receipt');
	let evidenceNote = $state('');

	let selectedMethod = $state<PaymentMethod>('qris_manual');
	let payerName = $state('');
	let paymentExternalRef = $state('');
	let submittingPayment = $state(false);
	let showPaymentForm = $state(false);

	let verifyAmount = $state('');
	let rejectReason = $state('');
	let refundNote = $state('');
	let processingPrivilegePayment = $state(false);

	let selectedRating = $state(5);
	let reviewComment = $state('');
	let submittingReview = $state(false);

	$effect(() => {
		if (p) {
			selectedMethod = p.method === 'cash_on_delivery' ? 'qris_manual' : p.method;
			payerName = p.payer_name || '';
			paymentExternalRef = p.external_reference || '';
		} else {
			selectedMethod = 'qris_manual';
			payerName = o.recipient_name || '';
		}
		verifyAmount = String(expectedTotalAmount);
	});

	$effect(() => {
		if (form?.paymentError || form?.paymentSuccess || p?.status === 'rejected') {
			showPaymentForm = true;
		}
	});

	let lastHandledForm: ActionData | null = null;
	$effect(() => {
		if (!form || form === lastHandledForm) return;
		lastHandledForm = form;
		if (form.error) toast.error(form.error);
		if (form.paymentError) toast.error(form.paymentError);
		if (form.evidenceError) toast.error(form.evidenceError);
		if (form.reviewError) toast.error(form.reviewError);
		if (form.disputeError) toast.error(form.disputeError);
		if (form.chatError) toast.error(form.chatError);

		if (form.cancelSuccess) toast.success(form.cancelSuccess);
		if (form.statusSuccess) toast.success(form.statusSuccess);
		if (form.paymentSuccess) toast.success(form.paymentSuccess);
		if (form.evidenceSuccess) toast.success(form.evidenceSuccess);
		if (form.reviewSuccess) toast.success(form.reviewSuccess);
		if (form.disputeSuccess) toast.success(form.disputeSuccess);
	});
</script>

<svelte:head>
	<title>Pesanan {o.order_number} - Titipin</title>
</svelte:head>

{#snippet routeAndItemsSection()}
	<!-- Rute Pengantaran (Single split surface with hairline divider) -->
	<section
		class="grid grid-cols-1 divide-y divide-border/70 rounded-xl border border-border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0"
	>
		<div class="space-y-1.5 p-4 sm:p-5">
			<div class="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
				<Store class="size-3.5 text-primary" />
				<span>Lokasi Awal / Toko</span>
			</div>
			<p class="text-sm font-bold text-foreground">{o.origin_name}</p>
			{#if o.origin_address}
				<p class="text-xs leading-relaxed text-muted-foreground">{o.origin_address}</p>
			{/if}
		</div>

		<div class="space-y-1.5 p-4 sm:p-5">
			<div class="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
				<MapPin class="size-3.5 text-primary" />
				<span>Tujuan &amp; Penerima</span>
			</div>
			<p class="text-sm font-bold text-foreground">
				{formatCleanAddress(o.destination_address_text)}
			</p>
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs">
				<span class="font-medium text-foreground">{o.recipient_name}</span>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={formatWhatsAppUrl(
						o.recipient_phone,
						`Halo ${o.recipient_name}, mengenai pesanan ${o.order_number} di Titipin.`
					)}
					target="_blank"
					rel="external noopener noreferrer"
					class="inline-flex items-center gap-1 font-semibold text-primary tabular-nums hover:underline"
				>
					<Phone class="size-3.5" />
					<span>{o.recipient_phone}</span>
				</a>
			</div>
		</div>
	</section>

	<!-- Daftar Kebutuhan & Rincian Nota -->
	<section class="overflow-hidden rounded-xl border border-border bg-card">
		<div class="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
			<h2 class="text-sm font-bold text-foreground">Rincian Kebutuhan &amp; Biaya</h2>
			<span class="text-xs font-medium text-muted-foreground tabular-nums">
				{o.items.length} item
			</span>
		</div>

		<div class="divide-y divide-border/60 px-5">
			{#each o.items as it (it.id)}
				<div class="flex items-start justify-between gap-4 py-3.5">
					<div class="min-w-0 space-y-0.5">
						<p class="text-sm font-semibold text-foreground">{it.name}</p>
						<p class="text-xs text-muted-foreground tabular-nums">
							{#if it.estimated_price}
								{it.quantity}
								{it.unit} &times; Rp {Number(it.estimated_price).toLocaleString('id-ID')}
							{:else}
								{it.quantity} {it.unit}
							{/if}
						</p>
						{#if it.notes}
							<p class="text-xs text-amber-700 dark:text-amber-300">
								Catatan: {it.notes}
							</p>
						{/if}
					</div>

					{#if it.estimated_price}
						<span class="shrink-0 text-sm font-bold text-foreground tabular-nums">
							Rp {Number(it.estimated_price * it.quantity).toLocaleString('id-ID')}
						</span>
					{/if}
				</div>
			{/each}
		</div>

		{#if o.customer_notes}
			<div
				class="border-t border-amber-500/20 bg-amber-500/5 px-5 py-3 text-xs text-amber-900 dark:text-amber-200"
			>
				<strong>Catatan Pemesan:</strong>
				{o.customer_notes}
			</div>
		{/if}

		<div class="space-y-2 border-t border-border/70 bg-muted/20 px-5 py-4 text-xs">
			{#if pricingSnapshot?.lineItems}
				{#each pricingSnapshot.lineItems as li (li.code)}
					{@const isItemEstimate = li.code === 'ITEM_ESTIMATE'}
					{@const displayLabel =
						isItemEstimate && o.actual_item_cost !== null && o.actual_item_cost !== undefined
							? 'Belanja Toko (Sesuai Nota)'
							: li.label}
					{@const displayAmount =
						isItemEstimate && o.actual_item_cost !== null && o.actual_item_cost !== undefined
							? o.actual_item_cost
							: li.amount}
					<div class="flex items-baseline justify-between gap-2">
						<span class="text-muted-foreground">{displayLabel}</span>
						<span class="font-medium text-foreground tabular-nums">
							Rp {Number(displayAmount).toLocaleString('id-ID')}
						</span>
					</div>
				{/each}
			{:else}
				<div class="flex items-baseline justify-between gap-2">
					<span class="text-muted-foreground">Ongkos Layanan</span>
					<span class="font-medium text-foreground tabular-nums">
						Rp {Number(o.jastip_fee).toLocaleString('id-ID')}
					</span>
				</div>
			{/if}

			<div class="flex items-baseline justify-between border-t border-dashed border-border pt-2.5">
				<span class="text-sm font-bold text-foreground">
					{o.actual_total ? 'Total Nota Akhir' : 'Total Estimasi'}
				</span>
				<span class="text-base font-extrabold text-primary tabular-nums">
					Rp {expectedTotalAmount.toLocaleString('id-ID')}
				</span>
			</div>
		</div>
	</section>
{/snippet}

{#snippet chatSection()}
	<section class="space-y-3 rounded-xl border border-border bg-card p-5">
		<div class="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
			<h2 class="text-sm font-bold text-foreground">
				{isRunnerView ? 'Chat dengan Pemesan' : 'Chat Kurir'}
			</h2>
			{#if !isRunnerView}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={waUrl}
					target="_blank"
					rel="external noopener noreferrer"
					class="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-600/10 px-3 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600/20 dark:text-emerald-300"
				>
					<MessageSquare class="size-3.5" />
					<span>WhatsApp</span>
				</a>
			{/if}
		</div>

		{#if data.messages.length > 0}
			<div class="max-h-64 space-y-2.5 overflow-y-auto py-1">
				{#each data.messages as msg (msg.id)}
					{#if msg.is_system}
						<p class="py-1 text-center text-[11px] text-muted-foreground">{msg.message}</p>
					{:else}
						{@const isMine = msg.sender_id === data.user.id}
						<div class="flex flex-col {isMine ? 'items-end' : 'items-start'}">
							<div
								class="max-w-[85%] rounded-2xl px-3.5 py-2 text-xs {isMine
									? 'bg-primary text-primary-foreground'
									: 'bg-muted text-foreground'}"
							>
								<p class="leading-relaxed">{msg.message}</p>
							</div>
							<span class="mt-0.5 text-[10px] text-muted-foreground tabular-nums">
								{msg.sender_role === 'customer' ? 'Pemesan' : 'Titipin'} &middot;
								{new Date(msg.created_at).toLocaleTimeString('id-ID', {
									hour: '2-digit',
									minute: '2-digit'
								})}
							</span>
						</div>
					{/if}
				{/each}
			</div>
		{:else}
			<p class="py-3 text-center text-xs text-muted-foreground">
				Belum ada percakapan. Gunakan kolom di bawah untuk berkabar.
			</p>
		{/if}

		{#if ['completed', 'cancelled', 'rejected'].includes(o.status)}
			<p class="border-t border-border/60 pt-3 text-center text-xs text-muted-foreground">
				{o.status === 'completed'
					? 'Chat ditutup karena pesanan sudah selesai.'
					: 'Chat ditutup karena pesanan telah dihentikan.'}
			</p>
		{:else}
			<form
				method="POST"
				action="?/sendMessage"
				use:enhance={() => {
					sendingChat = true;
					return async ({ update }) => {
						sendingChat = false;
						chatInput = '';
						await update();
					};
				}}
				class="flex gap-2 border-t border-border/60 pt-3"
			>
				<Input
					name="message"
					type="text"
					bind:value={chatInput}
					placeholder={isRunnerView ? 'Kabar untuk pemesan...' : 'Tulis pesan untuk kurir...'}
					required
					class="h-10 flex-1 text-base sm:h-9 sm:text-xs"
				/>
				<Button
					type="submit"
					disabled={sendingChat}
					class="h-10 gap-1.5 px-4 text-xs font-bold sm:h-9"
				>
					<Send class="size-3.5" />
					<span>{sendingChat ? 'Mengirim...' : 'Kirim'}</span>
				</Button>
			</form>
		{/if}
	</section>
{/snippet}

<div class="mx-auto max-w-5xl space-y-6 px-4 pt-5 pb-24 sm:px-6 sm:pt-8 md:pb-14">
	<!-- Open Typographic Header -->
	<header class="space-y-4 border-b border-border/70 pb-5">
		<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
			<a
				href={isRunnerView ? resolve('/admin') : resolve('/pesanan')}
				class="inline-flex items-center gap-1.5 font-semibold transition-colors hover:text-foreground"
			>
				<ArrowLeft class="size-3.5" />
				<span>{isRunnerView ? 'Kembali ke Dashboard Admin' : 'Semua Pesanan'}</span>
			</a>

			<time class="tabular-nums" datetime={o.created_at}>
				{new Date(o.created_at).toLocaleDateString('id-ID', {
					day: 'numeric',
					month: 'short',
					year: 'numeric',
					hour: '2-digit',
					minute: '2-digit'
				})}
			</time>
		</div>

		<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
			<div class="flex flex-wrap items-center gap-2.5">
				{#if isRunnerView}
					<ShieldCheck class="size-5 text-primary" />
				{/if}
				<h1
					class="font-mono text-2xl font-black tracking-tight text-foreground tabular-nums sm:text-3xl"
				>
					{o.order_number}
				</h1>
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<span class="rounded-full border px-3 py-1 text-xs font-semibold {statusMeta.badgeClass}">
					{statusMeta.label}
				</span>
				<span
					class="rounded-full border px-3 py-1 text-xs font-semibold {paymentStatusMeta.badgeClass}"
				>
					{paymentStatusMeta.label}
				</span>
			</div>
		</div>

		<!-- Status Stepper / Focus Strip -->
		{#if !isRunnerView}
			<div class="rounded-xl border p-4 {stepFocus.toneClass}">
				<div class="flex items-start gap-3">
					<div
						class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary"
					>
						<StepIcon class="size-4.5" />
					</div>
					<div class="min-w-0 flex-1 space-y-1">
						<p class="text-sm font-bold text-foreground">{stepFocus.title}</p>
						<p class="text-xs leading-relaxed text-muted-foreground">{stepFocus.subtitle}</p>
					</div>
				</div>

				{#if o.status !== 'cancelled' && o.status !== 'rejected'}
					<div class="mt-4 grid grid-cols-4 gap-2 border-t border-border/50 pt-3">
						{#each ORDER_STEPS as st (st.num)}
							{@const isDone = stepNumber > st.num}
							{@const isCurrent = stepNumber === st.num}
							<div class="space-y-1.5">
								<div
									class="h-1.5 w-full rounded-full {isDone || isCurrent
										? 'bg-primary'
										: 'bg-background/80'}"
								></div>
								<div class="flex items-center gap-1 text-[11px]">
									{#if isDone}
										<Check class="size-3 shrink-0 text-primary" />
									{/if}
									<span
										class="truncate {isCurrent
											? 'font-bold text-foreground'
											: isDone
												? 'font-medium text-foreground/80'
												: 'text-muted-foreground'}"
									>
										{st.label}
									</span>
								</div>
							</div>
						{/each}
					</div>
				{:else}
					<div class="mt-3">
						<Button href={resolve('/pesan')} size="sm" class="h-9 text-xs font-bold">
							Buat Pesanan Baru
						</Button>
					</div>
				{/if}
			</div>
		{/if}
	</header>

	<!-- ===================================================================== -->
	<!-- TAMPILAN KHUSUS OWNER / KURIR                                          -->
	<!-- ===================================================================== -->
	{#if isRunnerView}
		{#if o.status !== 'completed' && o.status !== 'cancelled' && o.status !== 'rejected'}
			<section
				class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4"
			>
				<div class="space-y-0.5">
					<p class="text-xs font-bold text-foreground">Tindakan Lapangan Kurir</p>
					<p class="text-xs text-muted-foreground">Perbarui progres pesanan saat di lokasi.</p>
				</div>

				<div class="flex flex-wrap items-center gap-2">
					{#if o.status === 'pending'}
						<form method="POST" action="?/updateOrderStatus" use:enhance>
							<input type="hidden" name="to_status" value="shopping" />
							<Button size="sm" type="submit" class="h-10 text-xs font-bold">
								Terima &amp; Proses
							</Button>
						</form>
						<form method="POST" action="?/updateOrderStatus" use:enhance>
							<input type="hidden" name="to_status" value="rejected" />
							<Button
								size="sm"
								variant="outline"
								type="submit"
								class="h-10 text-xs text-destructive hover:bg-destructive/10"
							>
								Tolak Pesanan
							</Button>
						</form>
					{:else if o.status === 'accepted'}
						<form method="POST" action="?/updateOrderStatus" use:enhance>
							<input type="hidden" name="to_status" value="shopping" />
							<Button size="sm" type="submit" class="h-10 text-xs font-bold">
								Mulai Proses Layanan
							</Button>
						</form>
					{:else if o.status === 'shopping'}
						<form
							method="POST"
							action="?/updateOrderStatus"
							use:enhance
							class="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center"
						>
							<input type="hidden" name="to_status" value="delivering" />
							<Input
								name="actual_item_cost"
								type="number"
								min="0"
								step="500"
								placeholder="Total nota toko (Rp)"
								required
								class="h-10 bg-background text-base tabular-nums sm:w-44 sm:text-xs"
							/>
							<Button size="sm" type="submit" class="h-10 text-xs font-bold">
								Input Nota &amp; Antar
							</Button>
						</form>
					{:else if o.status === 'purchased'}
						<form method="POST" action="?/updateOrderStatus" use:enhance>
							<input type="hidden" name="to_status" value="delivering" />
							<Button size="sm" type="submit" class="h-10 text-xs font-bold">
								Berangkat Antar
							</Button>
						</form>
					{:else if o.status === 'delivering'}
						<form method="POST" action="?/updateOrderStatus" use:enhance>
							<input type="hidden" name="to_status" value="completed" />
							<Button
								size="sm"
								type="submit"
								class="h-10 bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
							>
								Pesanan Selesai &amp; Diterima
							</Button>
						</form>
					{/if}
				</div>
			</section>
		{/if}

		<!-- 2-Column Operate Workspace for Runner -->
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
			<div class="space-y-6 lg:col-span-7">
				{@render routeAndItemsSection()}

				<!-- Upload Struk / Bukti -->
				<section class="space-y-4 rounded-xl border border-border bg-card p-5">
					<h2 class="border-b border-border/60 pb-2.5 text-sm font-bold text-foreground">
						Unggah Struk Kasir &amp; Bukti Antar
					</h2>

					{#if data.attachments.length > 0}
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
							{#each data.attachments as att (att.id)}
								<div class="space-y-1.5 border-b border-border/50 pb-2.5 text-xs sm:border-b-0">
									<span class="font-semibold text-primary">
										{att.attachment_type === 'receipt'
											? 'Struk Kasir'
											: att.attachment_type === 'delivery_proof'
												? 'Bukti Antar'
												: 'Lampiran'}
									</span>
									{#if att.signedUrl && att.mime_type.startsWith('image/')}
										<img
											src={att.signedUrl}
											alt={att.file_name}
											class="h-36 w-full rounded-lg border border-border/60 object-cover"
										/>
									{:else}
										<div class="flex items-center gap-2 rounded-lg bg-muted/40 p-2">
											<FileText class="size-4 text-primary" />
											<span class="truncate">{att.file_name}</span>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					{/if}

					<form
						method="POST"
						action="?/uploadEvidence"
						enctype="multipart/form-data"
						use:enhance={() => {
							uploadingEvidence = true;
							return async ({ update }) => {
								uploadingEvidence = false;
								evidenceNote = '';
								await update();
							};
						}}
						class="space-y-2.5"
					>
						<div class="grid grid-cols-1 gap-2 sm:grid-cols-12">
							<div class="sm:col-span-5">
								<Select
									name="attachment_type"
									bind:value={attachmentType}
									options={[
										{ value: 'receipt', label: 'Nota Belanja Toko' },
										{ value: 'delivery_proof', label: 'Bukti Pengantaran' }
									]}
								/>
							</div>
							<input
								type="file"
								name="file"
								accept="image/jpeg,image/png,image/webp,application/pdf"
								required
								class="block text-xs text-muted-foreground file:mr-2.5 file:rounded-md file:border file:border-border file:bg-muted file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-foreground sm:col-span-7"
							/>
						</div>
						<div class="flex gap-2">
							<Input
								name="note"
								type="text"
								bind:value={evidenceNote}
								placeholder="Catatan nota (opsional)"
								class="h-9 flex-1 text-base sm:text-xs"
							/>
							<Button
								type="submit"
								size="sm"
								disabled={uploadingEvidence}
								class="h-9 gap-1.5 text-xs font-bold"
							>
								<Upload class="size-3.5" />
								<span>{uploadingEvidence ? 'Mengunggah...' : 'Unggah'}</span>
							</Button>
						</div>
					</form>
				</section>
			</div>

			<div class="space-y-6 lg:col-span-5">
				<!-- Verifikasi Pembayaran -->
				<section class="space-y-3.5 rounded-xl border border-border bg-card p-5">
					<div class="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
						<div class="flex items-center gap-2">
							<Wallet class="size-4 text-primary" />
							<div>
								<h2 class="text-sm font-bold text-foreground">Verifikasi Pembayaran</h2>
								<p class="text-[11px] text-muted-foreground tabular-nums">
									{p
										? `${PAYMENT_METHOD_LABELS[p.method].shortLabel} · ${p.payment_reference}`
										: 'Belum memilih metode'}
								</p>
							</div>
						</div>
					</div>

					{#if p?.proofSignedUrl && p.proof_mime_type?.startsWith('image/')}
						<img
							src={p.proofSignedUrl}
							alt={p.proof_file_name || 'Bukti transfer'}
							class="max-h-52 w-full rounded-lg border border-border/60 bg-muted/20 object-contain"
						/>
					{/if}

					{#if !p || (p.status !== 'verified' && p.status !== 'refunded')}
						<form
							method="POST"
							action="?/verifyPayment"
							use:enhance={() => {
								processingPrivilegePayment = true;
								return async ({ update }) => {
									processingPrivilegePayment = false;
									await update();
								};
							}}
							class="flex flex-wrap items-center gap-2"
						>
							<Input
								name="paid_amount"
								type="number"
								min="0"
								step="500"
								bind:value={verifyAmount}
								required
								class="h-9 flex-1 text-base tabular-nums sm:text-xs"
							/>
							<Button
								type="submit"
								size="sm"
								disabled={processingPrivilegePayment}
								class="h-9 bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
							>
								Verifikasi Lunas
							</Button>
						</form>
					{/if}

					{#if p && p.status === 'awaiting_verification'}
						<details class="text-xs">
							<summary class="cursor-pointer font-semibold text-destructive">
								Tolak bukti pembayaran
							</summary>
							<form
								method="POST"
								action="?/rejectPayment"
								use:enhance={() => {
									processingPrivilegePayment = true;
									return async ({ update }) => {
										processingPrivilegePayment = false;
										rejectReason = '';
										await update();
									};
								}}
								class="mt-2 flex gap-2"
							>
								<Input
									name="rejection_reason"
									type="text"
									bind:value={rejectReason}
									placeholder="Alasan penolakan..."
									required
									class="h-8 flex-1 text-xs"
								/>
								<Button type="submit" size="sm" variant="destructive" class="h-8 text-xs font-bold">
									Tolak
								</Button>
							</form>
						</details>
					{/if}

					{#if p && p.status === 'verified'}
						<details class="text-xs">
							<summary class="cursor-pointer font-semibold text-muted-foreground">
								Catat pengembalian dana
							</summary>
							<form
								method="POST"
								action="?/refundPayment"
								use:enhance={() => {
									processingPrivilegePayment = true;
									return async ({ update }) => {
										processingPrivilegePayment = false;
										refundNote = '';
										await update();
									};
								}}
								class="mt-2 flex gap-2"
							>
								<Input
									name="note"
									type="text"
									bind:value={refundNote}
									placeholder="Alasan refund..."
									required
									class="h-8 flex-1 text-xs"
								/>
								<Button type="submit" size="sm" variant="outline" class="h-8 text-xs">
									Simpan Refund
								</Button>
							</form>
						</details>
					{/if}
				</section>

				{@render chatSection()}
			</div>
		</div>

		<!-- ===================================================================== -->
		<!-- TAMPILAN KHUSUS PELANGGAN                                              -->
		<!-- ===================================================================== -->
	{:else}
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
			<!-- Left Primary Details (7 cols) -->
			<div class="space-y-6 lg:col-span-7">
				{@render routeAndItemsSection()}

				<!-- Foto Struk Kasir & Bukti -->
				{#if data.attachments.length > 0}
					<section class="space-y-3 rounded-xl border border-border bg-card p-5">
						<h2 class="border-b border-border/60 pb-2.5 text-sm font-bold text-foreground">
							Foto Struk &amp; Bukti Pengantaran
						</h2>
						<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
							{#each data.attachments as att (att.id)}
								<div class="space-y-1.5 text-xs">
									<span class="font-semibold text-primary">
										{att.attachment_type === 'receipt'
											? 'Nota Belanja'
											: att.attachment_type === 'delivery_proof'
												? 'Bukti Pengantaran'
												: 'Lampiran'}
									</span>
									{#if att.signedUrl && att.mime_type.startsWith('image/')}
										<img
											src={att.signedUrl}
											alt={att.file_name}
											class="h-40 w-full rounded-lg border border-border/60 object-cover"
										/>
									{:else}
										<div class="flex items-center gap-2 rounded-lg bg-muted/40 p-2.5">
											<FileText class="size-4 text-primary" />
											<span class="truncate">{att.file_name}</span>
										</div>
									{/if}
									{#if att.note}
										<p class="text-[11px] text-muted-foreground">{att.note}</p>
									{/if}
								</div>
							{/each}
						</div>
					</section>
				{/if}

				<!-- Ulasan Pelanggan -->
				{#if o.status === 'completed' && (data.review || data.reviewEligibility.eligible)}
					<section class="space-y-3 rounded-xl border border-border bg-card p-5">
						<div class="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
							<h2 class="text-sm font-bold text-foreground">Ulasan Anda</h2>
							{#if data.review}
								<span class="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
									<Star class="size-3.5 fill-amber-400 text-amber-400" />
									<span>{data.review.rating}/5</span>
								</span>
							{/if}
						</div>

						{#if data.review}
							<div class="space-y-1.5 text-xs">
								<div class="flex items-center gap-1">
									{#each [1, 2, 3, 4, 5] as star (star)}
										<Star
											class="size-4 {star <= data.review.rating
												? 'fill-amber-400 text-amber-400'
												: 'text-muted-foreground/30'}"
										/>
									{/each}
								</div>
								{#if data.review.comment}
									<p class="leading-relaxed text-foreground">{data.review.comment}</p>
								{/if}
							</div>
						{:else if data.reviewEligibility.eligible}
							<form
								method="POST"
								action="?/submitReview"
								use:enhance={() => {
									submittingReview = true;
									return async ({ update }) => {
										submittingReview = false;
										await update();
									};
								}}
								class="space-y-3"
							>
								<div class="flex items-center gap-1.5">
									{#each [1, 2, 3, 4, 5] as star (star)}
										<button
											type="button"
											aria-label="Beri {star} bintang"
											onclick={() => (selectedRating = star)}
											class="rounded-lg p-1 transition-transform hover:scale-110"
										>
											<Star
												class="size-6 {star <= selectedRating
													? 'fill-amber-400 text-amber-400'
													: 'text-muted-foreground/30'}"
											/>
										</button>
									{/each}
									<input type="hidden" name="rating" value={selectedRating} />
									<span class="ml-2 text-xs font-semibold text-muted-foreground tabular-nums">
										{selectedRating}/5
									</span>
								</div>

								<div class="flex flex-col gap-2 sm:flex-row">
									<Input
										name="comment"
										type="text"
										bind:value={reviewComment}
										placeholder="Bagaimana pengalaman layanan kali ini? (opsional)"
										class="h-9 flex-1 text-base sm:text-xs"
									/>
									<Button
										type="submit"
										size="sm"
										disabled={submittingReview}
										class="h-9 text-xs font-bold"
									>
										{submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
									</Button>
								</div>
							</form>
						{/if}
					</section>
				{/if}
			</div>

			<!-- Right Actions Column: Payment + Chat + Cancel (5 cols) -->
			<div class="space-y-6 lg:col-span-5">
				<!-- Pembayaran Pelanggan -->
				<section class="space-y-3.5 rounded-xl border border-border bg-card p-5">
					<div class="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
						<div class="flex items-center gap-2">
							<Wallet class="size-4 text-primary" />
							<div>
								<h2 class="text-sm font-bold text-foreground">Pembayaran</h2>
								<p class="text-[11px] text-muted-foreground">
									{p ? PAYMENT_METHOD_LABELS[p.method].shortLabel : 'Transfer Bank atau QRIS'}
								</p>
							</div>
						</div>
						{#if !p || (p.status !== 'verified' && p.status !== 'refunded')}
							<button
								type="button"
								onclick={() => (showPaymentForm = !showPaymentForm)}
								class="text-xs font-semibold text-primary hover:underline"
							>
								{showPaymentForm ? 'Tutup' : p ? 'Ubah' : 'Pilih'}
							</button>
						{/if}
					</div>

					{#if p?.status === 'awaiting_verification'}
						<p class="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
							Bukti transfer sudah dikirim dan menunggu verifikasi kurir/admin.
						</p>
					{:else if p?.status === 'rejected' && p.rejection_reason}
						<p class="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-900 dark:text-rose-200">
							<strong>Bukti ditolak:</strong>
							{p.rejection_reason}
						</p>
					{:else if p?.status === 'verified'}
						<p
							class="rounded-lg bg-emerald-500/10 p-3 text-xs text-emerald-900 dark:text-emerald-200"
						>
							Pembayaran terverifikasi lunas sebesar Rp {Number(
								p.paid_amount ?? expectedTotalAmount
							).toLocaleString('id-ID')}.
						</p>
					{/if}

					{#if (showPaymentForm || !p || p.status === 'unpaid' || p.status === 'rejected') && (!p || (p.status !== 'verified' && p.status !== 'refunded'))}
						<form
							method="POST"
							action="?/submitPayment"
							enctype="multipart/form-data"
							use:enhance={() => {
								submittingPayment = true;
								return async ({ update }) => {
									submittingPayment = false;
									await update();
								};
							}}
							class="space-y-3"
						>
							<div class="grid grid-cols-2 gap-2">
								{#each Object.entries(PAYMENT_METHOD_LABELS).filter(([mKey]) => mKey !== 'cash_on_delivery') as [mKey, mMeta] (mKey)}
									<label
										class="flex cursor-pointer items-center justify-center rounded-lg border px-2 py-2 text-center text-xs transition-colors {selectedMethod ===
										mKey
											? 'border-primary bg-primary/10 font-bold text-primary'
											: 'border-border/70 text-muted-foreground hover:bg-muted/30 hover:text-foreground'}"
									>
										<input
											type="radio"
											name="method"
											value={mKey}
											bind:group={selectedMethod}
											class="sr-only"
										/>
										<span>{mMeta.shortLabel}</span>
									</label>
								{/each}
							</div>

							{#if selectedMethod === 'bank_transfer'}
								{#if data.paymentInfo?.bank_account_number}
									<div
										class="space-y-1.5 rounded-lg border border-border/80 bg-muted/30 p-3 text-xs"
									>
										<p class="font-semibold text-muted-foreground">Rekening Tujuan Transfer</p>
										<div class="flex items-center justify-between gap-2">
											<div>
												<p class="font-bold text-foreground">
													{data.paymentInfo.bank_name || 'Transfer Bank'} &middot;
													<span class="font-mono tabular-nums">
														{data.paymentInfo.bank_account_number}
													</span>
												</p>
												{#if data.paymentInfo.bank_account_holder}
													<p class="text-[11px] text-muted-foreground">
														a.n. {data.paymentInfo.bank_account_holder}
													</p>
												{/if}
											</div>
											<Button
												type="button"
												variant="outline"
												size="sm"
												onclick={() => copyBankAccount(data.paymentInfo.bank_account_number)}
												class="h-7 gap-1 px-2 text-[11px]"
											>
												<Copy class="size-3" />
												<span>Salin</span>
											</Button>
										</div>
									</div>
								{:else}
									<p class="rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground">
										Nomor rekening tujuan dapat ditanyakan langsung ke kurir melalui chat.
									</p>
								{/if}
							{:else if selectedMethod === 'qris_manual'}
								{#if data.paymentInfo?.qris_image_url}
									<div
										class="space-y-2 rounded-lg border border-border/80 bg-muted/20 p-3 text-center text-xs"
									>
										{#if data.paymentInfo.qris_merchant_name}
											<p class="font-bold text-foreground">{data.paymentInfo.qris_merchant_name}</p>
										{/if}
										<img
											src={data.paymentInfo.qris_image_url}
											alt={data.paymentInfo.qris_merchant_name || 'QRIS Pembayaran Titipin'}
											class="mx-auto max-h-60 w-auto rounded-lg border border-border/60 bg-white p-1.5"
										/>
										<p class="text-[11px] text-muted-foreground">
											Scan QRIS di atas, lalu unggah bukti bayar di bawah ini.
										</p>
									</div>
								{:else}
									<p class="rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground">
										QRIS belum diatur di sistem. Minta kode QRIS ke kurir melalui chat atau
										WhatsApp.
									</p>
								{/if}
							{/if}

							<div class="space-y-2.5">
								<Input
									name="payer_name"
									type="text"
									bind:value={payerName}
									placeholder="Nama pengirim rekening / e-wallet"
									class="h-9 text-base sm:text-xs"
								/>
								<Input
									name="external_reference"
									type="text"
									bind:value={paymentExternalRef}
									placeholder="No. referensi (opsional)"
									class="h-9 text-base sm:text-xs"
								/>
								<input
									type="file"
									name="proof_file"
									accept="image/jpeg,image/png,image/webp,application/pdf"
									class="block w-full text-xs text-muted-foreground file:mr-2.5 file:rounded-md file:border file:border-border file:bg-muted file:px-2.5 file:py-1.5 file:text-xs file:font-semibold file:text-foreground"
								/>
								<Button
									type="submit"
									size="sm"
									disabled={submittingPayment}
									class="h-9 w-full text-xs font-bold"
								>
									{submittingPayment ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
								</Button>
							</div>
						</form>
					{/if}
				</section>

				{@render chatSection()}

				{#if o.status === 'pending' && data.isCustomer}
					<div class="pt-1 text-center">
						{#if !showCancelInline}
							<button
								type="button"
								onclick={() => (showCancelInline = true)}
								class="text-xs font-semibold text-destructive/80 transition-colors hover:text-destructive hover:underline"
							>
								Batalkan pesanan ini
							</button>
						{:else}
							<form
								method="POST"
								action="?/cancelOrder"
								use:enhance={() => {
									isCancelling = true;
									return async ({ update }) => {
										isCancelling = false;
										showCancelInline = false;
										await update();
									};
								}}
								class="space-y-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-left"
							>
								<label
									for="cancellation_reason"
									class="block text-xs font-semibold text-destructive"
								>
									Alasan Pembatalan
								</label>
								<Input
									id="cancellation_reason"
									name="cancellation_reason"
									type="text"
									bind:value={cancelReason}
									required
									class="h-9 bg-background text-base sm:text-xs"
								/>
								<div class="flex justify-end gap-2">
									<Button
										type="button"
										variant="ghost"
										size="sm"
										onclick={() => (showCancelInline = false)}
										class="h-8 text-xs"
									>
										Kembali
									</Button>
									<Button
										type="submit"
										variant="destructive"
										size="sm"
										disabled={isCancelling}
										class="h-8 text-xs font-bold"
									>
										{isCancelling ? 'Membatalkan...' : 'Konfirmasi Batalkan'}
									</Button>
								</div>
							</form>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/if}

	<!-- Laporan Kendala (Subtle hairline footer section, zero heavy nested cards) -->
	{#if data.isCustomer || data.isProvider}
		<section class="space-y-3 border-t border-border/70 pt-5">
			<div class="flex items-center justify-between gap-2">
				<div class="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
					<AlertTriangle class="size-3.5 text-amber-600" />
					<span>Ada kendala dengan pesanan ini?</span>
				</div>
				<button
					type="button"
					onclick={() => (showDisputeForm = !showDisputeForm)}
					class="text-xs font-semibold text-primary hover:underline"
				>
					{showDisputeForm ? 'Tutup' : 'Laporkan ke Admin'}
				</button>
			</div>

			{#if data.disputes && data.disputes.length > 0}
				<div class="divide-y divide-border/60 rounded-xl border border-border/70 bg-card px-4">
					{#each data.disputes as disp (disp.id)}
						<div class="py-3 text-xs">
							<div class="flex items-center justify-between gap-2">
								<span class="font-bold text-foreground">{disp.reason}</span>
								<span class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">
									{DISPUTE_STATUS_LABELS[disp.status] || disp.status}
								</span>
							</div>
							<p class="mt-1 text-muted-foreground">{disp.description}</p>
							{#if disp.resolution_note}
								<p class="mt-1.5 text-[11px] font-medium text-primary">
									Catatan Admin: {disp.resolution_note}
								</p>
							{/if}
						</div>
					{/each}
				</div>
			{/if}

			{#if showDisputeForm}
				<form
					method="POST"
					action="?/reportDispute"
					class="space-y-2.5 rounded-xl border border-border/70 bg-card p-4"
					use:enhance={() => {
						submittingDispute = true;
						return async ({ update }) => {
							submittingDispute = false;
							disputeReason = '';
							disputeDescription = '';
							showDisputeForm = false;
							await update();
						};
					}}
				>
					<Input
						name="reason"
						bind:value={disputeReason}
						placeholder="Ringkasan kendala (misal: Barang kurang / salah kirim)"
						required
						class="h-9 text-base sm:text-xs"
					/>
					<Input
						name="description"
						bind:value={disputeDescription}
						placeholder="Jelaskan detail kendala agar Admin dapat menindaklanjuti..."
						required
						class="h-9 text-base sm:text-xs"
					/>
					<div class="flex justify-end">
						<Button
							type="submit"
							size="sm"
							variant="outline"
							disabled={submittingDispute}
							class="h-8 text-xs font-semibold"
						>
							{submittingDispute ? 'Mengirim...' : 'Kirim Laporan'}
						</Button>
					</div>
				</form>
			{/if}
		</section>
	{/if}
</div>
