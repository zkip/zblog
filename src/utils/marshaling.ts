// browser only
export function base64ToBytes(base64: string) {
	const binString = atob(base64);
	return Uint8Array.from(binString, (m) => m.codePointAt(0)!);
}

// browser only
export function bytesToBase64(bytes: Uint8Array<ArrayBuffer>) {
	const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('');
	return btoa(binString);
}

// browser only
export function stringToBase64(content: string) {
	const encoder = new TextEncoder();
	return bytesToBase64(encoder.encode(content));
}

// browser only
export function base64ToString(base64: string) {
	const decoder = new TextDecoder();
	return decoder.decode(base64ToBytes(base64));
}
