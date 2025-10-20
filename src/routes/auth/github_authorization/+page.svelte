<script lang="ts">
	import { page } from '$app/state';
	import { is_browser } from '$components/Repl/env';
	import { login_with_code } from '$data/auth';
	import { AUTH_CODE } from '../../../enums';
	import { set_token } from '../../../token/token';

	if (is_browser) {
		const code = page.url.searchParams.get('code');
		const opener: Window = window.opener;

		if (code) {
			(async () => {
				try {
					const resp = await login_with_code(code);
					const authorization = resp.headers.get('Authorization');

					if (!authorization) {
						opener.postMessage({
							type: 'authenticate_error',
							error_code: AUTH_CODE.NO_TOKEN,
							error: new Error('NO_TOKEN')
						});
						return;
					}

					const token = authorization.replace('Bearer ', '');
					set_token(token);
					opener.postMessage({ type: 'authenticated' });
				} catch (error) {
					opener.postMessage({
						type: 'authenticate_error',
						error_code: AUTH_CODE.SERVER_ERR,
						error
					});
				} finally {
					window.close();
				}
			})();
		} else {
			opener.postMessage({ type: 'authenticate_error', error_code: AUTH_CODE.NO_CODE });
		}
	}
</script>

<div>
	<span>登录中...</span>
</div>
