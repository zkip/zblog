<script lang="ts">
	import { is_browser } from '$components/Repl/env';
	import { get_contents, get_user_info, set_contents } from '$data/github';
	import { onMount } from 'svelte';
	import type { AUTH_CODE } from '../../../enums';
	import { getPageHost } from '$data/server';

	function generateState() {
		return window.crypto.randomUUID(); // 或使用 UUID
	}

	function auth() {
		if (!is_browser) return;

		const features = [
			'width=640',
			'height=800',
			'left=100',
			'top=100',
			'popup=yes' // 明确指示为弹出窗口
		].join(',');

		const redirect_uri = `${getPageHost()}/auth/github_authorization`;
		const state = generateState();
		const client_id = `Iv23li5ddAgUBsPLMdVi`;

		addEventListener('message', on_authenticated);
		window.open(
			`https://github.com/login/oauth/authorize?client_id=${client_id}&redirect_uri=${redirect_uri}&state=${state}`,
			'_blank',
			features
		);
	}

	function on_authenticated(
		event: MessageEvent<{ type: string; error_code: AUTH_CODE; error: Error }>
	) {
		if (event.data.type === 'authenticated') {
			console.log('认证成功');
		} else {
			console.log('认证失败：', event.data.error_code, event.data.error);
		}

		removeEventListener('message', on_authenticated);
	}

	let user_info = null;
	let content: string = "";

	async function fetch_user_info() {
		user_info = await get_user_info();

		console.log(user_info, ';;;;;;;;;;;;;');
		const contents = await get_contents("articles/312.html");
		console.log(contents,":::");
		
	}

	async function setContent() {
		
		const contents = await get_contents("articles/1.ss");
		const resp = await set_contents("articles/1.ss", {
			message: "test",
			content,
			sha: contents.sha,
		})
		
		console.log(resp, ">>>");
		
	}

	onMount(() => {
		fetch_user_info();
	});
</script>

<div>
	<button on:click={auth}>登录</button>
	
	<textarea bind:value={content}></textarea>
	<button on:click={setContent}>提交更改</button>
</div>
