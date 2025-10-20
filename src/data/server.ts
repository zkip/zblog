
import { dev } from '$app/environment';

export function getAuthHost() {
	if (dev) { return `http://127.0.0.1:8787` }
	return `https://auth.zkip.cc`;
}
export function getPageHost() {
	if (dev) { return `http://localhost:5173` }
	return `https://zkip.github.io`;
}