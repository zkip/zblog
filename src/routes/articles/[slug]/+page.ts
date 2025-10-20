import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad<{ id: string }> = ({ params }) => {
	if (params.slug) {
		return {
			id: params.slug,
		};
	}

	error(404, 'Not found');
};