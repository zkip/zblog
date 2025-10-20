import { set_token } from "../token/token";

export async function request(input: string | URL | RequestInfo | Request, init?: RequestInit) {
	const resp = await fetch(input, init);
	const authorizationHeader = resp.headers.get("Authorization");
	if (authorizationHeader) {
		const token = authorizationHeader.replace('Bearer ', '');
		set_token(token);
	}
	return resp;
}