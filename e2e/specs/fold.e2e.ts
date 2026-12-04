/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return --
 * E2E-only file: its types come from e2e/node_modules (WebdriverIO), which linters
 * outside the e2e package cannot resolve. Type-checked with `npx tsc -p e2e`.
 */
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

	it('registers declarative settings for Obsidian settings search', async () => {
		const names = await browser.executeObsidian(({ app }, id) => {
			const tabs = (app as unknown as {
				setting: { pluginTabs: { id: string; getSettingDefinitions(): { name: string }[] }[] };
			}).setting.pluginTabs;
			const tab = tabs.find((t) => t.id === id);
			return tab ? tab.getSettingDefinitions().map((d) => d.name) : null;
		}, PLUGIN_ID);
		expect(names).toEqual(['Fold behavior', 'Reset all fold states']);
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

/* eslint-enable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return -- End of the E2E-only section that relies on WebdriverIO types. */
