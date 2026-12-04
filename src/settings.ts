import { App, Notice, PluginSettingTab, requireApiVersion, Setting } from 'obsidian';
import type { SettingDefinitionItem } from 'obsidian';
import type FoldPropertiesPlugin from './main';
import type { FoldMode, FoldPropertiesSettings } from './types';

export const DEFAULT_SETTINGS: FoldPropertiesSettings = {
	foldMode: 'remember',
};

const FOLD_MODE_NAME = 'Fold behavior';
const FOLD_MODE_DESC =
	'Choose whether to remember manually opened properties or always fold properties when opening a note.';
const FOLD_MODE_OPTIONS: Record<FoldMode, string> = {
	remember: 'Remember state (default folded)',
	always: 'Always fold',
};
const RESET_NAME = 'Reset all fold states';
const RESET_DESC =
	'Clear stored fold states for frontmatter properties in Obsidian storage. Use this before uninstalling or to restore Obsidian default behavior.';

export class FoldPropertiesSettingTab extends PluginSettingTab {
	plugin: FoldPropertiesPlugin;

	constructor(app: App, plugin: FoldPropertiesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	/** Declarative settings (Obsidian 1.13+): rendered by Obsidian and indexed for settings search. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: FOLD_MODE_NAME,
				desc: FOLD_MODE_DESC,
				control: {
					type: 'dropdown',
					key: 'foldMode',
					options: FOLD_MODE_OPTIONS,
					defaultValue: DEFAULT_SETTINGS.foldMode,
				},
			},
			{
				name: RESET_NAME,
				desc: RESET_DESC,
				render: (setting) => this.addResetButton(setting),
			},
		];
	}

	/** Fallback for Obsidian versions older than 1.13. */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName(FOLD_MODE_NAME)
			.setDesc(FOLD_MODE_DESC)
			.addDropdown((dropdown) => {
				dropdown
					.addOptions(FOLD_MODE_OPTIONS)
					.setValue(this.plugin.settings.foldMode)
					.onChange(async (value) => {
						this.plugin.settings.foldMode = value as FoldMode;
						await this.plugin.saveSettings();
					});
			});

		this.addResetButton(new Setting(containerEl).setName(RESET_NAME).setDesc(RESET_DESC));
	}

	private addResetButton(setting: Setting): void {
		setting.addButton((button) => {
			button.setButtonText('Reset fold states');
			if (requireApiVersion('1.13.0')) {
				button.setDestructive();
			} else {
				// Same styling as the deprecated setWarning() on Obsidian < 1.13.
				button.buttonEl.addClass('mod-warning');
			}
			button.onClick(() => {
				const count = this.plugin.resetAllPropertyFolds();
				new Notice(`Reset property fold states for ${count} notes.`);
			});
		});
	}
}
