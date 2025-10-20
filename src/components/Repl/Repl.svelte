<script>
	import { setContext, createEventDispatcher } from 'svelte';
	import { writable } from 'svelte/store';
	import SplitPane from './SplitPane.svelte';
	import ComponentSelector from './Input/ComponentSelector.svelte';
	import ModuleEditor from './Input/ModuleEditor.svelte';
	import Output from './Output/index.svelte';
	import Bundler from './Bundler.js';
	import { is_browser } from './env.js';
	import { rebundle, ReplState } from '../../state/state.svelte';

	let {
		workersUrl,
		packagesUrl = 'https://unpkg.com',
		svelteUrl = `${packagesUrl}/svelte@3.59.2`,
		orientation = 'columns',
		relaxed = false,
		fixed = false,
		fixedPos = 50,
		injectedJS = '',
		injectedCSS = '',
		funky = false
	} = $props();

	export function toJSON() {
		return {
			imports: ReplState.bundle.imports,
			components: ReplState.components
		};
	}

	// export async function set(data) {
	// 	ReplState.components = data.components;
	// 	selected.set(data.components[0]);

	// 	rebundle();

	// 	await module_editor_ready;
	// 	await output_ready;

	// 	injectedCSS = data.css || '';

	// 	// module_editor.set($selected.source, $selected.type);
	// 	// output.set($selected, $compile_options);
	// }

	// export function update(data) {
	// 	const { name, type } = $selected || {};

	// 	ReplState.components = data.components;
	// 	const matched_component = data.components.find(
	// 		(file) => file.name === name && file.type === type
	// 	);
	// 	selected.set(matched_component || data.components[0]);

	// 	injectedCSS = data.css || '';

	// 	if (matched_component) {
	// 		module_editor.update(matched_component.source);
	// 		output.update(matched_component, $compile_options);
	// 	} else {
	// 		module_editor.set(matched_component.source, matched_component.type);
	// 		output.set(matched_component, $compile_options);
	// 	}
	// }

	if (!workersUrl) {
		throw new Error(`You must supply workersUrl prop to <Repl>`);
	}

	const dispatch = createEventDispatcher();

	const selected = writable(null);
	const bundle = writable(null);

	// const compile_options = writable({
	// 	generate: 'dom',
	// 	dev: false,
	// 	css: false,
	// 	hydratable: false,
	// 	customElement: false,
	// 	immutable: false,
	// 	legacy: false
	// });

	let module_editor;
	let output;

	// TODO this is a horrible kludge, written in a panic. fix it
	let fulfil_module_editor_ready;
	let module_editor_ready = new Promise((f) => (fulfil_module_editor_ready = f));

	let fulfil_output_ready;
	let output_ready = new Promise((f) => (fulfil_output_ready = f));

	// setContext('REPL', {
	// 	selected,
	// 	bundle,
	// 	compile_options,

	// 	navigate: (item) => {
	// 		const match = /^(.+)\.(\w+)$/.exec(item.filename);
	// 		if (!match) return; // ???

	// 		const [, name, type] = match;
	// 		const component = ReplState.components.find((c) => c.name === name && c.type === type);
	// 		handle_select(component);

	// 		// TODO select the line/column in question
	// 	},

	// 	handle_change: (event) => {
	// 		selected.update((component) => {
	// 			// TODO this is a bit hacky — we're relying on mutability
	// 			// so that updating components works... might be better
	// 			// if a) components had unique IDs, b) we tracked selected
	// 			// *index* rather than component, and c) `selected` was
	// 			// derived from `components` and `index`
	// 			component.source = event.detail.value;
	// 			return component;
	// 		});
      
	// 		output.update($selected, $compile_options);

	// 		rebundle();

	// 		dispatch('change', {
	// 			components: ReplState.components
	// 		});
	// 	},

	// 	register_module_editor(editor) {
	// 		module_editor = editor;
	// 		fulfil_module_editor_ready();
	// 	},

	// 	register_output(handlers) {
	// 		output = handlers;
	// 		fulfil_output_ready();
	// 	},

	// 	request_focus() {
	// 		module_editor.focus();
	// 	}
	// });

	// function handle_select(component) {
	// 	selected.set(component);
	// 	// module_editor.set(component.source, component.type);
	// 	output.set(ReplState.selected, ReplState.compile_options);
	// }

	let input;
	let sourceErrorLoc;
	let runtimeErrorLoc; // TODO refactor this stuff — runtimeErrorLoc is unused
	let status = null;

	// const bundler =
	// 	is_browser &&
	// 	new Bundler({
	// 		workersUrl,
	// 		packagesUrl,
	// 		svelteUrl,
	// 		onstatus: (message) => {
	// 			status = message;
	// 		}
	// 	});

	// $effect(() => {
	// 	if (output && $selected) {
	// 		output.update($selected, $compile_options);
	// 	}
	// });
</script>

<div class="repl_top" class:orientation>
	<SplitPane
		type={orientation === 'rows' ? 'vertical' : 'horizontal'}
		pos={fixed ? fixedPos : orientation === 'rows' ? 50 : 50}
		{fixed}
	>
		<section slot="a" class:funky>
			<ComponentSelector {funky} />
			<!-- <ModuleEditor bind:this={input} errorLoc={sourceErrorLoc || runtimeErrorLoc} /> -->
		</section>

		<section slot="b">
			<!-- <Output
				walk={true}
				{funky}
				{svelteUrl}
				{workersUrl}
				{status}
				{relaxed}
				{injectedJS}
				{injectedCSS}
			/> -->
		</section>
	</SplitPane>
</div>

<style>
	.repl_top {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.repl_top :global(section) {
		position: relative;
		padding: 63px 0 0 0;
		height: 100%;
		box-sizing: border-box;
	}

	.repl_top :global(section) > :global(*):first-child {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 63px;
		box-sizing: border-box;
		border-bottom: 1px solid #eee;
	}

	.repl_top :global(section) > :global(*):last-child {
		width: 100%;
		height: 100%;
	}

	.funky {
		border-radius: 3px;
		box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.02);
		overflow: hidden;
		border: 1px solid #ddd;
	}

	.repl_top section {
		position: absolute;
		top: 0;
		height: 100%;
		width: 100%;
		overflow: hidden;
	}
</style>
