<script lang="ts">
	import ChartBars from '#lib/components/shared/ChartBars.svelte';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';

	let { section, height, divider }: SlideProps = $props();

	const REVEAL_AT = 0.35;
	const REVEAL_SPAN = 0.2;
	const revealLeadAt = REVEAL_AT;
	const revealChartAt = REVEAL_AT + 0.08;
	const revealSquiggleFrom = REVEAL_AT + 0.05;
	const revealSquiggleTo = REVEAL_AT + 0.36;
	/* Bottom-right flourish: draw after enter has settled the pin. */
	const revealLowerSquiggleFrom = 0.55;
	const revealLowerSquiggleTo = 0.78;
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	source={section.source}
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
		<div class="flourish flourish--br">
			<DrawSquiggle
				drive="progress"
				shape="belongBr"
				stroke="#5D6844"
				width="clamp(14rem, 30vw, 23rem)"
				from={revealLowerSquiggleFrom}
				to={revealLowerSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="belong"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-lead-at={revealLeadAt}
		style:--reveal-chart-at={revealChartAt}
	>
		<p class="belong__lead lead">
			<RichText text={section.body} />
		</p>

		<div class="belong__chart">
			<ChartBars title={section.chart_title} bars={section.bars} flat replayForward />
		</div>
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

	.flourish--br {
		right: 0;
		bottom: clamp(10rem, 20vh, 3.5rem);
	}

	.belong {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-7);
		width: min(100%, 52rem);
		margin-inline: auto;
		--in-lead: clamp(0, (var(--p) - var(--reveal-lead-at)) / var(--reveal-span), 1);
		--in-chart: clamp(0, (var(--p) - var(--reveal-chart-at)) / var(--reveal-span), 1);
	}

	.belong__lead {
		margin: 0;
		/* Narrower than --column so the top-left flourish clears the first line. */
		max-width: 40rem;
		width: 100%;
		font-weight: var(--fw-regular);
		text-align: left;
		text-wrap: pretty;
		opacity: var(--in-lead);
		transform: translate3d(0, calc((1 - var(--in-lead)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	.belong__chart {
		width: 100%;
		opacity: var(--in-chart);
		transform: translate3d(0, calc((1 - var(--in-chart)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	.belong__chart :global(.chart--flat .row) {
		grid-template-columns: minmax(7.5rem, 11rem) minmax(0, 1fr);
	}

	@media (max-width: 720px) {
		.belong {
			width: 100%;
			gap: var(--space-4);
		}

		.belong__lead {
			max-width: none;
			font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.25rem);
		}

		.belong__chart :global(.chart--flat .chart__header) {
			margin-bottom: var(--space-3);
		}

		.belong__chart :global(.chart--flat .chart__title-slot) {
			min-height: 0;
		}

		.flourish--tl,
		.flourish--br {
			opacity: 0.7;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.belong__lead,
		.belong__chart {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>