import Bundler from "$components/Repl/Bundler";
import { is_browser } from "$components/Repl/env";
import Compiler from "$components/Repl/Output/Compiler";
import type { SvelteComponent } from "svelte";
import { writable } from "svelte/store";

export const ReplState = $state({
	components: [],
	selected: null,
	bundle: null,
	bundler_status: "",
	editor: null as SvelteComponent | null,
	compiled: {},
	rebundle_task: Promise.resolve(),
	compile_task: Promise.resolve(),
	compile_options: {
		generate: 'dom',
		dev: false,
		css: false,
		hydratable: false,
		customElement: false,
		immutable: false,
		legacy: false
	}
})

const workersUrl = "/workers";
const packagesUrl = "https://unpkg.com";
const svelteUrl = `${packagesUrl}/svelte@3.59.2`;

const bundler =
	is_browser &&
	new Bundler({
		workersUrl,
		packagesUrl,
		svelteUrl,
		onstatus(message: string) {
			ReplState.bundler_status = message;
		}
	}) || undefined;

const compiler = is_browser && new Compiler(workersUrl, svelteUrl) || undefined;

export async function rebundle() {
	const result = await bundler?.bundle($state.snapshot(ReplState.components));

	if (result) ReplState.bundle = result;
}

export async function compile() {
	const compiled = await compiler?.compile(ReplState.selected, ReplState.compile_options);
	return compiled;
}


export async function rebundle_and_compile() {
	await rebundle();
	await compile();
}

export function request_focus_editor() {
	if (ReplState.editor) {
		ReplState.editor.focus();
	}
}

export function navigate(item) {
	const match = /^(.+)\.(\w+)$/.exec(item.filename);
	if (!match) return; // ???

	const [, name, type] = match;
	const component = ReplState.components.find((c) => c.name === name && c.type === type);
	ReplState.selected = component;
}