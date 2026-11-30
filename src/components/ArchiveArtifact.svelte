<script lang="ts">
	import type { ArchiveAsset } from '../data/archiveAssets';
	import type { EvidenceAssociation } from '../data/evidenceAssociations';

	export let asset: ArchiveAsset;
	export let evidenceDetail: EvidenceAssociation | undefined = undefined;
	$: croppedDetail = evidenceDetail && (evidenceDetail.detailCrop.width < 1 || evidenceDetail.detailCrop.height < 1) ? evidenceDetail : undefined;
	let detail: HTMLDialogElement;
	let trigger: HTMLButtonElement | null = null;

	function openDetails(event: MouseEvent) {
		trigger = event.currentTarget as HTMLButtonElement;
		detail.showModal();
	}

	function closeFromBackdrop(event: MouseEvent) {
		if (event.target === detail) detail.close();
	}

	function restoreFocus() {
		trigger?.focus();
	}
</script>

<figure class="archive-artifact">
	<button class="archive-image-trigger" class:field-detail={Boolean(croppedDetail)} style={croppedDetail ? `aspect-ratio:${croppedDetail.detailCrop.aspect}` : undefined} onclick={openDetails} aria-label={`Open image details: ${asset.title}`}>
		<img src={asset.imageUrl} alt={asset.alt} loading="eager" style={croppedDetail ? `position:absolute;width:${100 / croppedDetail.detailCrop.width}%;height:${100 / croppedDetail.detailCrop.height}%;max-height:none;left:${-100 * croppedDetail.detailCrop.left / croppedDetail.detailCrop.width}%;top:${-100 * croppedDetail.detailCrop.top / croppedDetail.detailCrop.height}%;object-fit:fill` : undefined} />
	</button>
	<figcaption>
		<span>{evidenceDetail?.detailLabel ?? asset.title} · {asset.date}</span>
		<button class="archive-detail-trigger" onclick={openDetails}>Image, Source + Rights</button>
	</figcaption>
</figure>

<dialog bind:this={detail} class="archive-dialog" aria-label={`Archive detail: ${asset.title}`} onclose={restoreFocus} onclick={closeFromBackdrop} onkeydown={(event) => { if (event.key === 'Escape') { event.preventDefault(); detail.close(); } }}>
	<article class="archive-detail">
		<header>
			<p>{asset.institution} · {asset.date}</p>
			<h2>{asset.title}</h2>
		</header>
		<img class="archive-detail-image" src={asset.imageUrl} alt={asset.alt} />
		<p class="archive-credit">{asset.credit}</p>
		<p class="archive-rights">{asset.rightsBasis}</p>
		<footer>
			<a href={asset.sourceUrl} target="_blank" rel="noreferrer">Open original source</a>
			<button onclick={() => detail.close()}>Close</button>
		</footer>
	</article>
</dialog>

<style>
	.archive-artifact { margin: 0 0 12px; color: var(--paper); }
	.archive-image-trigger { display: block; width: 100%; max-height: 210px; overflow: hidden; border: 0; padding: 0; background: #171a19; cursor: zoom-in; }
	.archive-image-trigger img { display: block; width: 100%; max-height: 210px; object-fit: contain; object-position: center; }
	.archive-image-trigger.field-detail { position: relative; max-height: 190px; }
	.archive-artifact figcaption { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 5px 12px; padding-top: 5px; color: #b9c0ba; font: 12px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.archive-detail-trigger, .archive-detail footer button { border: 0; padding: 0; background: transparent; color: var(--paper); font: inherit; text-decoration: underline; text-decoration-color: #77817e; text-decoration-thickness: 1px; text-underline-offset: var(--text-underline-gap); cursor: pointer; }
	.archive-dialog { width: min(940px, calc(100vw - 32px)); max-width: none; max-height: min(92vh, 900px); overflow: auto; border: 1px solid #59615e; padding: 0; background: #111516; color: var(--paper); }
	.archive-dialog::backdrop { background: #070909d9; }
	.archive-detail { padding: clamp(16px, 3vw, 30px); }
	.archive-detail header p, .archive-credit, .archive-rights { color: #adb7b2; font: 11px/1.55 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.archive-detail header p { margin: 0 0 6px; color: var(--accent); }
	.archive-detail h2 { margin: 0 0 18px; font: 400 clamp(18px, 3vw, 30px)/1.12 Georgia, serif; }
	.archive-detail-image { display: block; width: 100%; max-height: 58vh; object-fit: contain; background: #171a19; }
	.archive-credit { margin: 14px 0 6px; }
	.archive-rights { margin: 0; }
	.archive-detail footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-top: 20px; font: 11px/1.4 "Helvetica Neue", Helvetica, Arial, sans-serif; }
	.archive-detail footer a { color: var(--accent); text-underline-offset: var(--text-underline-gap); }
	.archive-detail-trigger, .archive-detail footer a, .archive-detail footer button { display: inline-flex; align-items: center; min-height: 24px; }
	.archive-detail footer button { padding: 5px 0; min-height: 32px; }
	@media (max-width: 800px) {
		.archive-image-trigger, .archive-image-trigger img { max-height: 150px; }
		.archive-dialog { max-height: 94dvh; }
		.archive-detail-image { max-height: 48dvh; }
	}
</style>
