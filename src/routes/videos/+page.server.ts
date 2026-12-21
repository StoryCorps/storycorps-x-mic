import { loadCopy } from '../../lib/content/loadCopy.server.ts';
import { catalogVideos, withVideoCount } from '../../lib/content/videos.server.ts';
import type { PageServerLoad } from './$types';

export type { PageVideo } from '../../lib/content/videos.server.ts';

export const load: PageServerLoad = async () => {
	const copy = await loadCopy();
	const videos = catalogVideos(copy);

	return {
		copy: withVideoCount(copy, videos.length),
		videos
	};
};
