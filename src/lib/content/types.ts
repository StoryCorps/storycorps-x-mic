/** Shapes expected from ArchieML (Google Doc → parse). Loose on purpose for scaffold. */

export type Quote = {
	id?: string;
	text?: string;
	attribution?: string;
	side?: 'left' | 'right' | 'center' | string;
	featured?: boolean | string;
};

export type Bar = {
	id?: string;
	label?: string;
	value?: number | string;
	unit?: string;
	tone?: 'olive' | 'control' | 'oxblood' | string;
	highlight?: boolean | string;
};

export type Card = {
	id?: string;
	label?: string;
	color?: string;
	icon?: string;
	summary?: string;
	href?: string;
	media?: string;
	video_src?: string;
	video_caption?: string;
};

export type Column = {
	id?: string;
	title?: string;
	body?: string;
};

export type Market = {
	id?: string;
	label?: string;
	silhouette?: string;
	story?: string;
	cta_label?: string;
	cta_href?: string;
	video_src?: string;
	video_caption?: string;
};

export type Section = {
	id?: number | string;
	slug?: string;
	role?: string;
	headline?: string;
	dek?: string;
	body?: string;
	source?: string;
	background?: boolean | string;
	media_kind?: string;
	media_note?: string;
	stat_value?: string;
	stat_label?: string;
	stat_value_secondary?: string;
	stat_label_secondary?: string;
	chart_title?: string;
	/** Caption under the bars (e.g. scale / response option). */
	chart_label?: string;
	cta_label?: string;
	cta_href?: string;
	ctas?: { id?: string; label?: string; href?: string; icon?: string }[];
	cta_note?: string;
	quotes?: Quote[];
	bars?: Bar[];
	cards?: Card[];
	columns?: Column[];
	markets?: Market[];
};

export type VideoLength = 'short' | 'long';
export type VideoFormat = 'animation' | 'documentary';

export type VideoItem = {
	id?: string;
	title?: string;
	description?: string;
	/** Story grouping (shared poster / person). */
	cluster?: string;
	/** Cut length — used by the videos page short/long filter. */
	variant?: VideoLength | string;
	/** Storytelling style — animation vs documentary (montage counts as documentary). */
	format?: VideoFormat | string;
	src?: string;
	poster?: string;
};

export type SiteCopy = {
	site_title?: string;
	site_description?: string;
	nav?: {
		report_label?: string;
		report_href?: string;
		checklist_label?: string;
		checklist_href?: string;
		watch_label?: string;
		watch_href?: string;
		home_label?: string;
		/** @deprecated Prefer report_label / checklist_label. */
		download_label?: string;
		download_href?: string;
	};
	videos_page?: {
		headline?: string;
		body_1?: string;
		body_2?: string;
	};
	sections?: Section[];
	videos?: VideoItem[];
};
