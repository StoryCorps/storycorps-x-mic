import { loadCopy } from '../lib/content/loadCopy.server.ts';
import { loadLayout } from '../lib/content/loadLayout.server.ts';
import { catalogVideos, withVideoCount } from '../lib/content/videos.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [copy, layout] = await Promise.all([loadCopy(), loadLayout()]);
	return { copy: withVideoCount(copy, catalogVideos(copy).length), layout };
};
