import type { Component } from 'svelte';
import type { Section } from '#lib/content/types.ts';
import type { SlideProps } from './shared/slide.ts';

import LearnAcrossDifference from './Section2/LearnAcrossDifference.svelte';
import StoriesLeadIn from './Section2/StoriesLeadIn.svelte';
import WhatWeLearned from './Section2/WhatWeLearned.svelte';
import Typology from './Section3/Typology.svelte';
import FocusGroups from './Section4/FocusGroups.svelte';
import ConnectionParts from './Section5/ConnectionParts.svelte';
import Belonging from './Section6/Belonging.svelte';
import Methods from './Section7/Methods.svelte';
import Audrey from './Section12/Audrey.svelte';
import LargeQuotes from './Section13/LargeQuotes.svelte';
import NextSteps from './Section14/NextSteps.svelte';
import RegionalMarkets from './Section15/RegionalMarkets.svelte';
import RegionalCtr from './Section16/RegionalCtr.svelte';
import Close from './Section17/Close.svelte';

/**
 * Slides keyed by ArchieML slug (report order = Section1…Section20).
 * Hero, ExperimentSetup, and PositiveDifference are rendered directly on the page.
 */
export const SLIDES_BY_SLUG = {
	'stories-contributing': StoriesLeadIn,
	'learn-across-difference': LearnAcrossDifference,
	'what-we-learned': WhatWeLearned,
	typology: Typology,
	'focus-groups': FocusGroups,
	'connection-parts': ConnectionParts,
	belonging: Belonging,
	methods: Methods,
	audrey: Audrey,
	'large-quotes': LargeQuotes,
	'next-steps': NextSteps,
	'regional-markets': RegionalMarkets,
	'regional-ctr': RegionalCtr,
	'putting-into-practice': WhatWeLearned,
	close: Close
} as const satisfies Record<string, Component<SlideProps>>;

export type SlideSlug = keyof typeof SLIDES_BY_SLUG;

export function slideFor(section: Section): Component<SlideProps> | undefined {
	const slug = section.slug;
	if (!slug) return undefined;
	return SLIDES_BY_SLUG[slug as SlideSlug];
}
