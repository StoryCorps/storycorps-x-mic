<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page as appPage } from '$app/state';
	import type { Attachment } from 'svelte/attachments';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import Footer from '#lib/components/shared/Footer.svelte';
	import Nav from '#lib/components/shared/Nav.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import VideoModal from '#lib/components/shared/VideoModal.svelte';
	import { EXPERIMENT_FRAMES, type ExperimentFrame } from '#lib/experimentFrames.ts';
	import { EXPERIMENT_CARD_IDS, experimentCardObjectPosition } from '#lib/experimentMedia.ts';
	import { appPath, assetUrl, videoSharePath } from '#lib/paths.ts';
	import { MediaQuery } from 'svelte/reactivity';
	import { fly } from 'svelte/transition';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const FILTER_FADE_MS = 280;
	const FILTER_FADE_Y = 12;
	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const filterTransition = $derived({
		y: FILTER_FADE_Y,
		duration: reducedMotion.current ? 0 : FILTER_FADE_MS
	});

	const siteTitle = $derived(
		data.copy.site_title ?? 'Shared Purpose: Inspiring Service and Connection Through Storytelling'
	);
	const siteDescription = $derived(
		data.copy.site_description ??
			'Explore what stories of service can teach us about encouraging Americans to volunteer and connect across differences, with practical tips for creating and sharing content.'
	);
	const pageTitle = $derived(`Videos — ${siteTitle}`);
	const videos = $derived(data.videos ?? []);
	const count = $derived(data.videoCount ?? videos.length);
	const ogImage = $derived(
		new URL(assetUrl('/media/hero/hero-poster.jpg'), appPage.url.origin).href
	);
	const canonicalUrl = $derived(`${appPage.url.origin}${appPage.url.pathname}`);

	type LengthFilter = 'short' | 'long';
	type FormatFilter = 'animation' | 'documentary';
	let lengthFilter = $state<LengthFilter>('short');
	let formatFilter = $state<FormatFilter>('animation');

	const filteredVideos = $derived(
		videos.filter((v) => {
			const length = (v.variant ?? '').toLowerCase();
			const format = (v.format ?? '').toLowerCase();
			return length === lengthFilter && format === formatFilter;
		})
	);

	const emptyFilterLabel = $derived(`${lengthFilter} ${formatFilter}`);

	const copyPage = $derived(data.copy.videos_page ?? {});
	const headline = $derived(copyPage.headline ?? 'Watch the stories');
	const body1 = $derived((copyPage.body_1 ?? '').replaceAll('{count}', String(count)));
	const body2 = $derived(copyPage.body_2 ?? '');

	const objectPosition = experimentCardObjectPosition();

	/** Brand-matched hand-drawn frames: blue / coral / olive from the experiment cards. */
	const FRAME_CYCLE = EXPERIMENT_CARD_IDS.filter((id) => id !== 'control').map(
		(id) => EXPERIMENT_FRAMES[id]
	);

	let videoOpen = $state(false);
	let activeVideo = $state<{
		id: string;
		src: string;
		poster?: string;
		title: string;
		shareUrl: string;
	} | null>(null);

	const queryVideoId = $derived(browser ? appPage.url.searchParams.get('v') : null);

	function frameFor(i: number): ExperimentFrame {
		return FRAME_CYCLE[i % FRAME_CYCLE.length]!;
	}

	function capitalize(value: string): string {
		if (!value) return '';
		return value.charAt(0).toUpperCase() + value.slice(1);
	}

	/** Display name only — strip trailing “ · Animation/Documentary” if present. */
	function videoName(video: (typeof videos)[number]): string {
		return video.title.replace(/\s*[·•]\s*(Animation|Documentary|Montage)\s*$/i, '').trim();
	}

	function videoMeta(video: (typeof videos)[number]): string {
		const length = capitalize((video.variant ?? '').toLowerCase());
		const format = capitalize((video.format ?? '').toLowerCase());
		if (length && format) return `${length} · ${format}`;
		return length || format;
	}

	function videoHref(id: string): string {
		const url = new URL(appPage.url.href);
		url.searchParams.set('v', id);
		return `${url.pathname}${url.search}${url.hash}`;
	}

	function clearVideoHref(): string {
		const url = new URL(appPage.url.href);
		url.searchParams.delete('v');
		return `${url.pathname}${url.search}${url.hash}`;
	}

	function syncVideoQuery(id: string | null) {
		const next = id ? videoHref(id) : clearVideoHref();
		const current = `${appPage.url.pathname}${appPage.url.search}${appPage.url.hash}`;
		if (next === current) return Promise.resolve();
		return goto(next, { replace: true, shallow: true });
	}

	function openVideo(video: (typeof videos)[number]) {
		activeVideo = {
			id: video.id,
			src: video.src,
			poster: video.poster || undefined,
			title: video.title,
			shareUrl: videoSharePath(video.id)
		};
		videoOpen = true;
		void syncVideoQuery(video.id);
	}

	function closeVideo() {
		videoOpen = false;
		void syncVideoQuery(null);
	}

	/** Open from `?v=` on load / shared links. */
	$effect(() => {
		const id = queryVideoId;
		if (!id) return;
		const match = videos.find((v) => v.id === id);
		if (!match) return;

		const variant = (match.variant ?? '').toLowerCase();
		if (variant === 'short' || variant === 'long') {
			lengthFilter = variant;
		}
		const format = (match.format ?? '').toLowerCase();
		if (format === 'animation' || format === 'documentary') {
			formatFilter = format;
		}

		if (activeVideo?.id === match.id && videoOpen) return;
		activeVideo = {
			id: match.id,
			src: match.src,
			poster: match.poster || undefined,
			title: match.title,
			shareUrl: videoSharePath(match.id)
		};
		videoOpen = true;
	});

	/** Lower flourishes draw when they scroll into view (mount-time draw would finish off-screen). */
	function whenInView(reveal: () => void): Attachment<HTMLElement> {
		return (node) => {
			if (typeof IntersectionObserver === 'undefined') {
				reveal();
				return;
			}
			const io = new IntersectionObserver(
				(entries) => {
					if (entries.some((e) => e.isIntersecting)) {
						reveal();
						io.disconnect();
					}
				},
				{ threshold: 0.2 }
			);
			io.observe(node);
			return () => io.disconnect();
		};
	}

	let footerFlourishSeen = $state(false);
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={siteDescription} />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={siteDescription} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={ogImage} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={siteDescription} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<Nav nav={data.copy.nav} />

<main class="page">
	<div class="page__inner">
		<p><a class="back" href={appPath('/')}>← Back to the home page</a></p>

		<header class="intro">
			<DrawSquiggle
				class="intro__flourish"
				shape="cornerFrame"
				stroke="var(--color-oxblood)"
				drive="instant"
				delay={0.2}
				duration={1.2}
			/>
			<h1>{headline}</h1>
			{#if body1}
				<p class="intro__body">
					<RichText text={body1} />
				</p>
			{/if}
			{#if body2}
				<p class="intro__body">
					<RichText text={body2} />
				</p>
			{/if}
		</header>

		{#if videos.length > 0}
			<div class="filters">
				<div class="filter" role="group" aria-labelledby="filter-length-label">
					<span class="filter__label" id="filter-length-label">Length</span>
					<div class="filter__options">
						<button
							type="button"
							class="filter__option"
							aria-pressed={lengthFilter === 'short'}
							onclick={() => (lengthFilter = 'short')}
						>
							Short
						</button>
						<button
							type="button"
							class="filter__option"
							aria-pressed={lengthFilter === 'long'}
							onclick={() => (lengthFilter = 'long')}
						>
							Long
						</button>
					</div>
				</div>

				<div class="filter" role="group" aria-labelledby="filter-format-label">
					<span class="filter__label" id="filter-format-label">Format</span>
					<div class="filter__options">
						<button
							type="button"
							class="filter__option"
							aria-pressed={formatFilter === 'animation'}
							onclick={() => (formatFilter = 'animation')}
						>
							Animation
						</button>
						<button
							type="button"
							class="filter__option"
							aria-pressed={formatFilter === 'documentary'}
							onclick={() => (formatFilter = 'documentary')}
						>
							Documentary
						</button>
					</div>
				</div>
			</div>

			<div class="filters__results">
				{#key `${lengthFilter}-${formatFilter}`}
					<div class="filters__panel" in:fly={filterTransition} out:fly={filterTransition}>
						{#if filteredVideos.length > 0}
							<ul class="cards">
								{#each filteredVideos as video, i (video.id)}
									{@const frame = frameFor(i)}
									{@const clipId = `video-clip-${video.id}`}
									{@const name = videoName(video)}
									{@const meta = videoMeta(video)}
									<li class="item">
										<button
											type="button"
											class="card"
											aria-label={meta ? `Play ${name}, ${meta}` : `Play ${name}`}
											onclick={() => openVideo(video)}
										>
											<span class="card__frame" style:--frame-aspect="{frame.width} / {frame.height}">
												{#if video.poster}
													<img
														class="card__photo"
														src={assetUrl(video.poster)}
														alt=""
														loading="lazy"
														style:object-position={objectPosition}
														style:clip-path={`url(#${clipId})`}
													/>
												{:else}
													<span
														class="card__photo card__photo--empty"
														style:--tint={frame.stroke}
														style:clip-path={`url(#${clipId})`}
													></span>
												{/if}

												<svg
													class="card__svg"
													viewBox={frame.viewBox}
													preserveAspectRatio="none"
													xmlns="http://www.w3.org/2000/svg"
													aria-hidden="true"
												>
													<defs>
														<clipPath id={clipId} clipPathUnits="objectBoundingBox">
															<path
																d={frame.d}
																transform="scale({1 / frame.width}, {1 / frame.height})"
															/>
														</clipPath>
													</defs>
													<path
														d={frame.d}
														fill="none"
														stroke={frame.stroke}
														stroke-width={frame.strokeWidth}
														stroke-linecap="round"
														stroke-linejoin="round"
														vector-effect="non-scaling-stroke"
													/>
												</svg>

												<span class="card__play" aria-hidden="true">
													<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
														<path
															d="M32 9.99962C45 8.99962 55 18.9996 54 31.9996C53 44.9996 44 54.9996 32 53.9996C19 52.9996 9.00001 43.9996 10 31.9996C11 18.9996 20 10.9996 32 9.99962Z"
															fill="#F5F0E8"
															stroke="#303E48"
															stroke-width="2"
															stroke-linecap="round"
															stroke-linejoin="round"
														/>
														<path
															d="M27 23.0002C27 28.0002 26 36.0002 27 41.0002C27 42.0002 28 42.0002 29 41.0002C34 38.0002 39 35.0002 42 33.0002C43 32.0002 43 31.0002 42 30.0002C38 28.0002 33 25.0002 29 22.0002C28 21.0002 27 22.0002 27 23.0002Z"
															stroke="#303E48"
															stroke-width="2"
															stroke-linecap="round"
															stroke-linejoin="round"
														/>
													</svg>
												</span>
											</span>
											<span class="card__text">
												<span class="card__label">{name}</span>
												{#if meta}
													<span class="card__meta">{meta}</span>
												{/if}
											</span>
										</button>
									</li>
								{/each}
							</ul>
						{:else}
							<p class="filters__empty">
								No {emptyFilterLabel} videos match these filters.
							</p>
						{/if}
					</div>
				{/key}
			</div>
		{:else}
			<p>No videos yet.</p>
		{/if}

		<div class="divider divider--end" {@attach whenInView(() => (footerFlourishSeen = true))}>
			{#if footerFlourishSeen}
				<DrawSquiggle
					shape="singleTeardrop"
					stroke="var(--color-navy)"
					drive="instant"
					width="100%"
					height="2.75rem"
					stretch
					duration={1.4}
				/>
			{/if}
		</div>
	</div>
</main>

{#if activeVideo}
	<VideoModal
		bind:open={videoOpen}
		src={activeVideo.src}
		poster={activeVideo.poster}
		title={activeVideo.title}
		shareUrl={activeVideo.shareUrl}
		onclose={closeVideo}
	/>
{/if}

<Footer />

<style>
	.page {
		position: relative;
		overflow: clip;
		min-height: calc(100svh - var(--nav-height));
		padding: var(--space-8) var(--gutter) var(--space-9);
		background: var(--color-cream);
	}

	.page__inner {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		width: min(100%, var(--wide));
		margin-inline: auto;
	}

	.back {
		display: inline-block;
		font-size: var(--fs-sm);
		font-weight: var(--fw-semibold);
		text-decoration: none;
		border-bottom: 2px solid var(--color-oxblood);
	}

	.back:hover {
		color: var(--color-oxblood);
	}

	.intro {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		max-width: var(--column);
		padding: clamp(1.5rem, 3vw, 2.5rem) 0 0 clamp(1.5rem, 3vw, 2.75rem);
	}

	.intro :global(.intro__flourish) {
		position: absolute;
		top: 0;
		left: 0;
		width: clamp(9rem, 18vw, 15rem);
		height: auto;
		pointer-events: none;
	}

	.intro h1 {
		max-width: 16em;
		font-size: var(--fs-h1);
		line-height: var(--lh-tight);
		color: var(--color-charcoal);
	}

	.intro__body {
		font-size: var(--fs-body);
		line-height: var(--lh-body);
		color: var(--color-charcoal);
	}

	.intro__body :global(strong) {
		font-weight: var(--fw-bold);
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3) var(--space-4);
	}

	.filter {
		display: inline-flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
		width: fit-content;
		max-width: 100%;
	}

	.filter__label {
		flex: 0 0 auto;
		color: var(--color-charcoal);
		font-size: var(--fs-sm);
		font-weight: var(--fw-semibold);
		line-height: 1.25;
		white-space: nowrap;
	}

	.filter__options {
		display: inline-flex;
		width: fit-content;
		max-width: 100%;
		border: 2px solid var(--color-charcoal);
	}

	.filter__option {
		flex: 1 1 auto;
		min-width: 4.75rem;
		margin: 0;
		padding: var(--space-2) var(--space-4);
		border: 0;
		background: transparent;
		color: var(--color-charcoal);
		font: inherit;
		font-size: var(--fs-sm);
		font-weight: var(--fw-semibold);
		line-height: 1.25;
		cursor: pointer;
		white-space: nowrap;
	}

	.filter__option + .filter__option {
		border-left: 2px solid var(--color-charcoal);
	}

	.filter__option[aria-pressed='true'] {
		background: var(--color-charcoal);
		color: var(--color-cream);
	}

	.filter__option:focus-visible {
		outline: 2px solid var(--color-oxblood);
		outline-offset: 2px;
		z-index: 1;
	}

	.filters__results {
		display: grid;
	}

	.filters__panel {
		grid-area: 1 / 1;
		width: 100%;
		min-width: 0;
	}

	.filters__empty {
		margin: 0;
		font-size: var(--fs-body);
		line-height: var(--lh-body);
		color: var(--color-charcoal);
	}

	@media (max-width: 720px) {
		.filter {
			width: 100%;
		}

		.filter__options {
			flex: 1 1 auto;
			width: auto;
		}

		.filter__option {
			flex: 1 1 0;
			min-width: 0;
			padding-inline: var(--space-2);
			text-align: center;
			white-space: normal;
		}
	}

	.divider {
		min-height: 2.75rem;
		pointer-events: none;
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
		gap: var(--space-6) var(--space-5);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.item {
		min-width: 0;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		width: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: center;
		cursor: pointer;
		transition: transform 0.2s ease;
	}

	.card:hover {
		transform: translateY(-2px);
	}

	.card:hover .card__play svg {
		filter: drop-shadow(0 4px 12px rgb(48 62 72 / 0.28));
		transform: scale(1.06);
	}

	.card:focus-visible {
		outline: 2px solid var(--color-charcoal);
		outline-offset: 4px;
	}

	.card__frame {
		position: relative;
		display: block;
		width: 100%;
		max-width: 12rem;
		aspect-ratio: var(--frame-aspect, 234 / 411);
		margin-inline: auto;
	}

	.card__photo {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: cover;
		border: 0;
	}

	.card__photo--empty {
		background: color-mix(in srgb, var(--tint, var(--color-charcoal)) 16%, var(--color-cream));
	}

	.card__svg {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.card__play {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		pointer-events: none;
	}

	.card__play svg {
		width: clamp(2.75rem, 8vw, 3.5rem);
		height: auto;
		filter: drop-shadow(0 2px 8px rgb(48 62 72 / 0.18));
		transform: scale(1);
		transition:
			transform 0.2s ease,
			filter 0.2s ease;
	}

	.card__text {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		width: 100%;
	}

	.card__label {
		font-size: 1.0625rem;
		font-weight: var(--fw-bold);
		line-height: 1.2;
		color: var(--color-charcoal);
	}

	.card__meta {
		font-size: 0.8125rem;
		font-weight: var(--fw-regular);
		line-height: 1.25;
		color: var(--color-ink-muted);
	}

	@media (max-width: 720px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-5) var(--space-4);
		}

		.card__label {
			font-size: 0.9375rem;
		}

		.card__meta {
			font-size: 0.75rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.card__play svg {
			transition: none;
		}

		.card:hover {
			transform: none;
		}

		.card:hover .card__play svg {
			transform: none;
		}
	}
</style>
