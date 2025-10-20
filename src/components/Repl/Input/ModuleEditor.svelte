<script lang="ts">
	import { onMount, type SvelteComponent } from 'svelte';
	import CodeMirror from '../CodeMirror.svelte';
	import Message from '../Message.svelte';
	import { rebundle, rebundle_and_compile, ReplState } from '../../../state/state.svelte';

	// const {
	//   bundle,
	//   selected,
	//   handle_change,
	//   register_module_editor
	// } = getContext("REPL");

	export let errorLoc;

	let editor: SvelteComponent;
	onMount(() => {
		ReplState.editor = editor;
	});

	export function focus() {
		editor.focus();
	}

	function handle_change() {
		rebundle_and_compile();
	}
</script>

<div class="editor-wrapper">
	<div class="editor">
		<CodeMirror bind:this={editor} {errorLoc} lineNumbers={false} on:change={handle_change} />
	</div>

	<div class="info">
		{#if ReplState.bundle}
			{#if ReplState.bundle.error}
				<Message
					kind="error"
					details={ReplState.bundle.error}
					filename="{ReplState.selected.name}.{ReplState.selected.type}"
				/>
			{:else if ReplState.bundle.warnings.length > 0}
				{#each ReplState.bundle.warnings as warning}
					<Message
						kind="warning"
						details={warning}
						filename="{ReplState.selected.name}.{ReplState.selected.type}"
					/>
				{/each}
			{/if}
		{/if}
	</div>
</div>

<style>
	.editor-wrapper {
		z-index: 5;
		display: flex;
		flex-direction: column;
	}

	.editor {
		height: 0;
		flex: 1 1 auto;
	}

	.info {
		background-color: var(--second);
		max-height: 50%;
		overflow: auto;
	}

	:global(.columns) .editor-wrapper {
		/* make it easier to interact with scrollbar */
		padding-right: 8px;
		height: auto;
		/* height: 100%; */
	}
</style>
