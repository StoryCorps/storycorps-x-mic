<script lang="ts">
	import { page } from '$app/state';
	import { Home, Menu, X } from '@lucide/svelte';
	import { appPath, assetUrl, fileLinkAttrs, resolveAppHref } from '#lib/paths.ts';
	import type { SiteCopy } from '#lib/content/types.ts';

	let { nav }: { nav?: SiteCopy['nav'] } = $props();

	const isVideosRoute = $derived(page.route.id === '/videos');
	const reportLabel = $derived(nav?.report_label ?? 'Download the|report');
	const checklistLabel = $derived(
		nav?.checklist_label ?? nav?.download_label ?? 'Download the|Storytelling Checklist'
	);
	const watchLabel = $derived(nav?.watch_label ?? 'Watch the|videos');
	const homeLabel = $derived(nav?.home_label ?? 'Back to the|home page');

	const STORYCORPS_URL = 'https://storycorps.org/';
	const MIC_URL = 'https://www.moreincommon.com/';

	/** In-page hashes must still work from /videos/. */
	function navHref(href: string | undefined, fallback: string): string {
		const resolved = resolveAppHref(href?.trim() || fallback);
		return resolved.startsWith('#') ? `${appPath('/')}${resolved}` : resolved;
	}

	const reportHref = $derived(navHref(nav?.report_href, '#download-report'));
	const checklistHref = $derived(
		navHref(nav?.checklist_href ?? nav?.download_href, '#download-checklist')
	);

	/** Full spoken/accessible label (strips `|` line breaks). */
	function flatLabel(label: string): string {
		return label.replaceAll('|', ' ').replace(/\s+/g, ' ').trim();
	}

	/** Two display lines — prefer explicit `|`, else break after “Download the” / “… the”. */
	function labelLines(label: string): [string, string] {
		const pipe = label.split('|').map((s) => s.trim());
		if (pipe.length >= 2 && pipe[0] && pipe[1]) {
			return [pipe[0], pipe.slice(1).join(' ')];
		}
		const download = label.trim().match(/^(Download the)\s+(.+)$/i);
		if (download?.[1] && download[2]) return [download[1], download[2]];
		const match = label.trim().match(/^(.*? the)\s+(.+)$/i);
		if (match?.[1] && match[2]) return [match[1], match[2]];
		return [label, ''];
	}

	const reportAria = $derived(flatLabel(reportLabel));
	const checklistAria = $derived(flatLabel(checklistLabel));
	const watchAria = $derived(flatLabel(watchLabel));
	const homeAria = $derived(flatLabel(homeLabel));

	const reportLines = $derived(labelLines(reportLabel));
	const checklistLines = $derived(labelLines(checklistLabel));
	const watchLines = $derived(labelLines(watchLabel));
	const homeLines = $derived(labelLines(homeLabel));

	const BTN_DOWNLOAD = '/media/figma/nav/btn-download.svg';
	const BTN_WATCH = '/media/figma/nav/btn-watch.svg';
	const ICON_DOWNLOAD = '/media/figma/nav/icon-download.svg';
	const ICON_CHECKLIST = '/media/figma/nav/icon-checklist.svg';
	const ICON_PLAY = '/media/figma/nav/icon-play.svg';

	/** Compact (≤1100px) dropdown menu. */
	let menuOpen = $state(false);
	let headerEl: HTMLElement | undefined = $state();

	function closeMenu() {
		menuOpen = false;
	}

	/* composedPath, not target.contains — the toggle swaps its icon on click, detaching the target. */
	function onWindowClick(event: MouseEvent) {
		if (menuOpen && headerEl && !event.composedPath().includes(headerEl)) closeMenu();
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (menuOpen && event.key === 'Escape') {
			closeMenu();
			headerEl?.querySelector<HTMLButtonElement>('.nav__toggle')?.focus();
		}
	}
</script>

<svelte:window onclick={onWindowClick} onkeydown={onWindowKeydown} />

<div class="nav-slot">
	<header class="nav" bind:this={headerEl}>
		<div class="nav__inner">
			<div class="nav__brand">
				<a class="nav__logo-link" href={STORYCORPS_URL} target="_blank" rel="noreferrer">
					<img
						class="nav__logo nav__logo--sc"
						src={assetUrl('/media/figma/nav/logo-storycorps.svg')}
						width="115"
						height="73"
						alt="StoryCorps"
					/>
				</a>
				<span class="nav__divider" aria-hidden="true">
					<img src={assetUrl('/media/figma/nav/nav-divider.svg')} alt="" width="52" height="1" />
				</span>
				<a class="nav__logo-link" href={MIC_URL} target="_blank" rel="noreferrer">
					<img
						class="nav__logo nav__logo--mic"
						src={assetUrl('/media/figma/nav/logo-mic.svg')}
						width="173"
						height="53"
						alt="More in Common"
					/>
				</a>
			</div>

			<nav class="nav__actions" aria-label="Primary">
				<a
					class="nav__btn nav__btn--download"
					href={reportHref}
					{...fileLinkAttrs(reportHref)}
					aria-label={reportAria}
					style:--btn-bg="url({assetUrl(BTN_DOWNLOAD)})"
				>
					<img src={assetUrl(ICON_DOWNLOAD)} width="24" height="24" alt="" />
					<span class="nav__label" aria-hidden="true">
						<span>{reportLines[0]}</span>
						{#if reportLines[1]}<span>{reportLines[1]}</span>{/if}
					</span>
				</a>
				<a
					class="nav__btn nav__btn--download"
					href={checklistHref}
					{...fileLinkAttrs(checklistHref)}
					aria-label={checklistAria}
					style:--btn-bg="url({assetUrl(BTN_DOWNLOAD)})"
				>
					<img src={assetUrl(ICON_CHECKLIST)} width="24" height="24" alt="" />
					<span class="nav__label" aria-hidden="true">
						<span>{checklistLines[0]}</span>
						{#if checklistLines[1]}<span>{checklistLines[1]}</span>{/if}
					</span>
				</a>
				{#if isVideosRoute}
					<a
						class="nav__btn nav__btn--watch"
						href={appPath('/')}
						aria-label={homeAria}
						style:--btn-bg="url({assetUrl(BTN_WATCH)})"
					>
						<Home class="nav__icon" size={24} aria-hidden="true" />
						<span class="nav__label" aria-hidden="true">
							<span>{homeLines[0]}</span>
							{#if homeLines[1]}<span>{homeLines[1]}</span>{/if}
						</span>
					</a>
				{:else}
					<a
						class="nav__btn nav__btn--watch"
						href={appPath('/videos')}
						aria-label={watchAria}
						style:--btn-bg="url({assetUrl(BTN_WATCH)})"
					>
						<img src={assetUrl(ICON_PLAY)} width="24" height="24" alt="" />
						<span class="nav__label" aria-hidden="true">
							<span>{watchLines[0]}</span>
							{#if watchLines[1]}<span>{watchLines[1]}</span>{/if}
						</span>
					</a>
				{/if}
			</nav>

			<div class="nav__compact">
				<button
					type="button"
					class="nav__btn nav__toggle"
					aria-expanded={menuOpen}
					aria-controls="nav-menu"
					aria-label={menuOpen ? 'Close menu' : 'Open menu'}
					style:--btn-bg="url({assetUrl(BTN_WATCH)})"
					onclick={() => (menuOpen = !menuOpen)}
				>
					{#if menuOpen}
						<X class="nav__icon" size={24} aria-hidden="true" />
					{:else}
						<Menu class="nav__icon" size={24} aria-hidden="true" />
					{/if}
				</button>

				{#if menuOpen}
					<nav id="nav-menu" class="nav__menu" aria-label="Primary">
						<a class="nav__menu-item" href={reportHref} {...fileLinkAttrs(reportHref)} onclick={closeMenu}>
							<img src={assetUrl(ICON_DOWNLOAD)} width="24" height="24" alt="" />
							<span>{reportAria}</span>
						</a>
						<a class="nav__menu-item" href={checklistHref} {...fileLinkAttrs(checklistHref)} onclick={closeMenu}>
							<img src={assetUrl(ICON_CHECKLIST)} width="24" height="24" alt="" />
							<span>{checklistAria}</span>
						</a>
						{#if isVideosRoute}
							<a class="nav__menu-item" href={appPath('/')} onclick={closeMenu}>
								<Home class="nav__icon" size={24} aria-hidden="true" />
								<span>{homeAria}</span>
							</a>
						{:else}
							<a class="nav__menu-item" href={appPath('/videos')} onclick={closeMenu}>
								<img src={assetUrl(ICON_PLAY)} width="24" height="24" alt="" />
								<span>{watchAria}</span>
							</a>
						{/if}
					</nav>
				{/if}
			</div>
		</div>
	</header>
</div>

<style>
	/* Flow spacer — keeps document offset while the bar is fixed to the viewport. */
	.nav-slot {
		height: var(--nav-height);
	}

	.nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 200;
		width: 100%;
		height: var(--nav-height);
		overflow: visible;
		background: var(--color-charcoal);
		color: var(--color-cream);
		box-shadow: 0 1px 0 rgba(245, 240, 232, 0.08);
		/* Own layer — reduces iOS rubber-band / visual-viewport jitter. */
		transform: translateZ(0);
	}

	.nav__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		height: 100%;
		max-width: var(--frame-max);
		margin-inline: auto;
		/* Tight on wide screens (room for 3 CTAs); a little inset on smaller viewports. */
		padding-inline: clamp(0.5rem, 2vw, 1.25rem);
	}

	.nav__brand {
		display: flex;
		align-items: center;
		gap: var(--space-5);
		flex-shrink: 0;
		min-width: 0;
	}

	.nav__logo-link {
		display: block;
		line-height: 0;
		flex-shrink: 0;
	}

	.nav__logo-link:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: 3px;
	}

	.nav__logo--sc {
		height: 3rem;
		width: auto;
		flex-shrink: 0;
	}

	.nav__logo--mic {
		height: 2.25rem;
		width: auto;
		flex-shrink: 0;
	}

	/* Figma divider is a horizontal hairline; rotate it into a vertical rule. */
	.nav__divider {
		position: relative;
		flex: none;
		width: 1px;
		height: 3.25rem;
		overflow: visible;
	}

	.nav__divider img {
		position: absolute;
		top: 0;
		left: 1px;
		width: 3.25rem;
		height: 1px;
		max-width: none;
		transform-origin: 0 0;
		transform: rotate(90deg);
	}

	.nav__actions {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0;
		flex-shrink: 1;
	}

	.nav__btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		box-sizing: border-box;
		min-height: 3.5rem;
		padding: 0.35rem 0.7rem;
		border: none;
		background-color: transparent;
		background-image: var(--btn-bg);
		background-position: center;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		color: var(--color-cream);
		font-size: 0.8125rem;
		font-weight: var(--fw-bold);
		line-height: 1.15;
		text-decoration: none;
		text-align: center;
		transition:
			transform 0.15s ease,
			filter 0.15s ease;
	}

	.nav__btn--watch {
		min-width: 8.75rem;
	}

	.nav__btn--download {
		min-width: 9.75rem;
	}

	.nav__label {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.05em;
		line-height: 1.15;
		text-align: left;
	}

	.nav__label > span {
		white-space: nowrap;
	}

	.nav__btn:hover {
		filter: brightness(1.12);
		transform: translateY(-1px);
	}

	.nav__btn img,
	.nav__btn :global(.nav__icon) {
		width: 1.35rem;
		height: 1.35rem;
		flex: none;
	}

	/* Compact menu: hamburger + dropdown, shown ≤1100px in place of the inline CTAs. */
	.nav__compact {
		display: none;
	}

	.nav__toggle {
		min-width: 3.1875rem;
		padding: 0 0.875rem;
		cursor: pointer;
	}

	.nav__toggle:focus-visible,
	.nav__menu-item:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: 2px;
	}

	/* Anchored to the fixed header (its containing block), right-aligned under the bar. */
	.nav__menu {
		position: absolute;
		top: 100%;
		right: clamp(0.5rem, 2vw, 1.25rem);
		display: flex;
		flex-direction: column;
		min-width: min(18rem, calc(100vw - 1rem));
		padding: var(--space-2) 0;
		background: var(--color-charcoal);
		border-radius: 0 0 var(--radius-card) var(--radius-card);
		box-shadow: var(--shadow-card-active);
	}

	.nav__menu-item {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-3) var(--space-5);
		color: var(--color-cream);
		font-size: 0.9375rem;
		font-weight: var(--fw-bold);
		line-height: 1.25;
		text-decoration: none;
	}

	.nav__menu-item + .nav__menu-item {
		border-top: 1px solid rgba(245, 240, 232, 0.12);
	}

	.nav__menu-item:hover {
		background: rgba(245, 240, 232, 0.08);
	}

	.nav__menu-item img,
	.nav__menu-item :global(.nav__icon) {
		width: 1.35rem;
		height: 1.35rem;
		flex: none;
	}

	@media (max-width: 1100px) {
		.nav__actions {
			display: none;
		}

		.nav__compact {
			display: block;
		}
	}

	@media (max-width: 960px) {
		:root {
			--nav-height: 4.25rem;
		}

		.nav__logo--mic {
			height: 1.75rem;
		}

		.nav__logo--sc {
			height: 2.5rem;
		}
	}

	@media (max-width: 720px) {
		.nav__brand {
			gap: var(--space-3);
		}

		.nav__logo--sc {
			height: 2.25rem;
		}

		.nav__logo--mic {
			height: 1.5rem;
		}

		.nav__divider {
			height: 2.25rem;
		}

		.nav__divider img {
			width: 2.25rem;
		}
	}
</style>
