<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';

	let { section, height, divider }: SlideProps = $props();

	/** Enter-mode `--p` threshold where the prose reveal begins. */
	const REVEAL_AT = 0.4;
	const REVEAL_SPAN = 0.22;
	const revealBodyAt = REVEAL_AT;
	const revealSquiggleFrom = REVEAL_AT + 0.05;
	const revealSquiggleTo = REVEAL_AT + 0.36;
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	width="wide"
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tl">
			<DrawSquiggle
				drive="progress"
				shape="belongTl"
				stroke="#264C60"
				width="clamp(12rem, 26vw, 20rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="lead-in"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-body-at={revealBodyAt}
	>
		{#if section.body}
			<p class="lead-in__body lead">
				<RichText text={section.body} />
			</p>
		{/if}
	</div>
</SectionShell>

<style>
	.flourish {
		position: absolute;
		pointer-events: none;
		z-index: 0;
	}

	.flourish--tl {
		top: clamp(4.5rem, 10vh, 7rem);
		left: 0;
	}

	/* 750px content column, centered on the slide. */
	.lead-in {
		position: relative;
		z-index: 1;
		width: min(100%, 46.875rem);
		margin-inline: auto;
		text-align: left;
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
	}

	.lead-in__body {
		margin: 0;
		font-weight: var(--fw-regular);
		line-height: 1.55;
		text-wrap: pretty;
		opacity: var(--reveal-o, 0);
		transform: translate3d(0, calc((1 - var(--reveal-o, 0)) * 1.5rem), 0);
		will-change: opacity, transform;
		--reveal-o: var(--in-body);
	}

	@media (prefers-reduced-motion: reduce) {
		.lead-in__body {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
