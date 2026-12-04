import { browser, expect } from '@wdio/globals';

const PLUGIN_ID = 'default-fold-properties';
const WITH_PROPS = 'with-props.md';
const NO_PROPS = 'no-props.md';

async function openNote(path: string): Promise<void> {
	await browser.executeObsidian(async ({ app }, p) => {
		const file = app.vault.getFileByPath(p);
		if (!file) throw new Error(`Missing test note: ${p}`);
		await app.workspace.getLeaf(false).openFile(file);
	}, path);
}

/** Opens another note in the same tab, then the target again ("close and reopen"). */
async function reopenNote(path: string): Promise<void> {
	await openNote(NO_PROPS);
	await openNote(path);
}

function properties() {
	return browser.$('.workspace-leaf.mod-active .metadata-container');
}

async function isCollapsed(): Promise<boolean> {
	const el = properties();
	await el.waitForExist();
	return ((await el.getAttribute('class')) ?? '').split(/\s+/).includes('is-collapsed');
}

async function toggleProperties(): Promise<void> {
	await browser.$('.workspace-leaf.mod-active .metadata-properties-heading').click();
}

async function setFoldMode(mode: 'remember' | 'always'): Promise<void> {
	await browser.executeObsidian(({ app }, id, m) => {
		const registry = (app as unknown as {
			plugins: { plugins: Record<string, { settings: { foldMode: string } }> };
		}).plugins.plugins;
		const plugin = registry[id];
		if (!plugin) throw new Error(`Plugin not loaded: ${id}`);
		plugin.settings.foldMode = m;
	}, PLUGIN_ID, mode);
}

describe('Default Fold Properties', () => {
	beforeEach(async () => {
		// Fresh copy of the vault: a new vault id means no stored fold state.
		await browser.reloadObsidian({ vault: 'vaults/basic' });
	});

	it('folds properties when a note with frontmatter is opened', async () => {
		await openNote(WITH_PROPS);
		expect(await isCollapsed()).toBe(true);
	});

	it('does nothing for notes without frontmatter', async () => {
		await openNote(NO_PROPS);
		await expect(properties()).not.toBeDisplayed();
	});

	it('remember mode: keeps properties open after the user opened them', async () => {
		await openNote(WITH_PROPS);
		await toggleProperties();
		await browser.waitUntil(async () => !(await isCollapsed()));

		await reopenNote(WITH_PROPS);
		expect(await isCollapsed()).toBe(false);

		// Folding again is remembered too.
		await toggleProperties();
		await browser.waitUntil(isCollapsed);
		await reopenNote(WITH_PROPS);
		expect(await isCollapsed()).toBe(true);
	});

	it('always mode: folds properties again even after the user opened them', async () => {
		await setFoldMode('always');
		await openNote(WITH_PROPS);
		await toggleProperties();
		await browser.waitUntil(async () => !(await isCollapsed()));

		await reopenNote(WITH_PROPS);
		expect(await isCollapsed()).toBe(true);
	});
});
