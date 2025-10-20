export function mergeHeaders(...headersList: Headers[]) {
	let headersObject = {}
	for (const headers of headersList) {
		headers.entries
		headersObject = { ...headersObject, ...Object.fromEntries(headers) };
	}
	return new Headers(headersObject);
}