<script lang="ts">
	import { page } from '$app/state';
	import { assetUrl } from '#lib/paths.ts';
	import { SITE_NAME, siteUrl } from '#lib/site.ts';

	let {
		title,
		description
	}: {
		title: string;
		description: string;
	} = $props();

	const OG_IMAGE = '/media/og/share.jpg';
	const OG_IMAGE_ALT =
		'Shared Purpose: Inspiring Service and Connection Through Storytelling — StoryCorps and More in Common';

	const url = $derived(siteUrl(page.url.pathname));
	const image = $derived(siteUrl(assetUrl(OG_IMAGE)));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/jpeg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={OG_IMAGE_ALT} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={OG_IMAGE_ALT} />
</svelte:head>
