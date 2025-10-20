import { get_token } from "../token/token";
import { request } from "../utils/fetch";
import { stringToBase64 } from "../utils/marshaling";
import { getAuthHost } from "./server";

export async function get_contents(path: string) {
	const contents_resp = await request(`https://api.github.com/repos/zkip/zkip.github.io/contents/${path}`);
	return await contents_resp.json();
}

export async function set_contents(path: string, content: { message: string, content: string, sha: string }) {
	const resp = await request(`${getAuthHost()}/github_api/repos/zkip/zkip.github.io/contents/${path}`, {
		method: 'PUT',
		headers: {
			Authorization: `Bearer ${get_token()}`,
			Accept: "application/vnd.github+json",
			"X-GitHub-Api-Version": "2022-11-28",
		},
		body: JSON.stringify({
			...content,
			content: stringToBase64(content.content),
		})
	});
	return await resp.json();
}

export async function get_user_info() {
	const token = get_token();

	const headers = new Headers();
	if (token) {
		headers.set("Authorization", `Bearer ${token}`);
	}
	const resp = await request(`${getAuthHost()}/github_api/user`, {
		method: 'GET',
		headers
	});

	if (resp.status === 401) { 
		return;
	}

	return await resp.json();
}