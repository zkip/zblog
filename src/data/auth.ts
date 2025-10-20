import { getAuthHost } from "./server";

export async function login_with_code(code: string) {
	return await fetch(`${getAuthHost()}/auth/token`, {
		method: "POST",
		body: JSON.stringify({ code }),
	});
	// return await fetch("https://auth.zkip.cc/auth/token", {
	// 	method: "POST",
	// 	body: JSON.stringify({ code }),
	// });
}