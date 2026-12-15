<script lang="ts">
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import { assetUrl } from '#lib/paths.ts';

	let { section, height }: SlideProps = $props();
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	reveal="immediate"
>
	<div class="focus">
		{#if section.headline}
			<h2 class="focus__title">{section.headline}</h2>
		{/if}

		<div class="focus__intro">
			<div class="focus__split">
				{#if section.body}
					<p class="focus__body lead">
						<RichText text={section.body} />
					</p>
				{/if}
				{#if section.background}
					<img
						class="focus__blob"
						src={assetUrl('/media/figma/decor/focus-groups-blob.png')}
						width="698"
						height="706"
						alt="Participants seated in a circle during a focus group conversation"
						loading="lazy"
					/>
				{/if}
			</div>
		</div>

		<div class="focus__quotes">
			<QuoteList quotes={section.quotes} interleave scrub="view" />
		</div>
	</div>
</SectionShell>

<style>
	.focus {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
	}

	.focus__title {
		width: min(100%, var(--column));
		margin: 0 auto;
		font-size: var(--fs-h2);
		font-weight: var(--fw-bold);
		line-height: var(--lh-tight);
		text-align: center;
		text-wrap: balance;
	}

	.focus__split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
		align-items: center;
		gap: var(--space-7);
		width: min(100%, 56rem);
		margin-inline: auto;
	}

	.focus__body {
		margin: 0;
		text-wrap: pretty;
	}

	/* Organic stadium / pebble crop from Figma. */
	.focus__blob {
		display: block;
		width: 100%;
		height: auto;
		object-fit: cover;
		border-radius: 48% / 42%;
	}

	.focus__quotes {
		width: min(100%, 54rem);
		margin-inline: auto;
		padding-bottom: var(--space-8);
	}

	@media (max-width: 720px) {
		.focus__split {
			grid-template-columns: minmax(0, 1fr);
		}

		.focus__blob {
			max-width: min(100%, 22.5rem);
			margin-inline: auto;
			border-radius: 46% / 40%;
		}

		.focus__title {
			font-size: clamp(1.35rem, 1rem + 1.5vw, 2rem);
		}
	}
</style>
