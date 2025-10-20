export function get_token() {
	return localStorage.getItem('token');
}

export function set_token(token: string) {
	return localStorage.setItem('token', token);
}