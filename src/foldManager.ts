import { App, TFile } from 'obsidian';
import type {
	Fold,
	FoldedProperties,
	FoldManager,
	FoldMode,
	FoldPropertiesSettings,
	InternalApp,
} from './types';

const NOTE_FOLD_KEY_MARKER = '-note-fold-';

/** Obsidian represents the folded Properties block as a fold at { from: 0, to: 0 }. */
export function isFrontmatterFold(fold: Fold): boolean {
	return fold.from === 0 && fold.to === 0;
}

function otherFolds(folds: FoldedProperties | null | undefined): Fold[] {
	const list = Array.isArray(folds?.folds) ? folds.folds : [];
	return list.filter((f) => !isFrontmatterFold(f));
}

function hasFrontmatterFold(folds: FoldedProperties | null | undefined): boolean {
	return Array.isArray(folds?.folds) && folds.folds.some(isFrontmatterFold);
}

function folded(others: Fold[], lines: number): FoldedProperties {
	return { folds: [{ from: 0, to: 0 }, ...others], lines };
}

/**
 * Translates the state Obsidian has stored into the state the editor should show.
 *
 * In 'remember' mode the stored frontmatter marker is inverted: a stored marker
 * means "the user opened Properties", its absence means "folded" (the default).
 */
export function transformLoaded(
	saved: FoldedProperties | null,
	mode: FoldMode
): FoldedProperties | null {
	const lines = saved?.lines ?? 0;
	const others = otherFolds(saved);

	if (mode === 'always') {
		return hasFrontmatterFold(saved) ? saved : folded(others, lines);
	}

	if (hasFrontmatterFold(saved)) {
		// User opened Properties on this note: show unfolded.
		return others.length === 0 ? null : { folds: others, lines };
	}
	return folded(others, lines);
}

/**
 * Translates the editor's current state into the state to store.
 * Inverse of {@link transformLoaded} in 'remember' mode; passthrough in 'always' mode.
 */
export function transformSaved(folds: FoldedProperties, mode: FoldMode): FoldedProperties {
	if (mode === 'always') {
		return folds;
	}
	const lines = folds?.lines ?? 0;
	const others = otherFolds(folds);
	return hasFrontmatterFold(folds) ? { folds: others, lines } : folded(others, lines);
}

export class FoldManagerService {
	private app: App;
	private settingsProvider: () => FoldPropertiesSettings;
	private patched: { manager: FoldManager; load: FoldManager['loadPath']; save: FoldManager['savePath'] } | null = null;

	constructor(app: App, settingsProvider: () => FoldPropertiesSettings) {
		this.app = app;
		this.settingsProvider = settingsProvider;
	}

	private getFoldManager(): FoldManager | null {
		const foldManager = (this.app as unknown as InternalApp).foldManager;
		if (
			foldManager &&
			typeof foldManager.loadPath === 'function' &&
			typeof foldManager.savePath === 'function'
		) {
			return foldManager;
		}
		return null;
	}

	private hasFrontmatter(path: string): boolean {
		const file = this.app.vault.getAbstractFileByPath(path);
		return (
			file instanceof TFile &&
			Boolean(this.app.metadataCache.getFileCache(file)?.frontmatter)
		);
	}

	patch(): void {
		const manager = this.getFoldManager();
		if (!manager || this.patched) {
			return;
		}

		const load = manager.loadPath;
		const save = manager.savePath;
		this.patched = { manager, load, save };

		manager.savePath = (path: string, folds: FoldedProperties) => {
			const next = this.hasFrontmatter(path)
				? transformSaved(folds, this.settingsProvider().foldMode)
				: folds;
			return save.call(manager, path, next);
		};

		manager.loadPath = (path: string): FoldedProperties | null => {
			const saved = load.call(manager, path);
			return this.hasFrontmatter(path)
				? transformLoaded(saved, this.settingsProvider().foldMode)
				: saved;
		};
	}

	unpatch(): void {
		if (!this.patched) {
			return;
		}
		const { manager, load, save } = this.patched;
		manager.loadPath = load;
		manager.savePath = save;
		this.patched = null;
	}

	/**
	 * Removes the frontmatter fold marker ({ from: 0, to: 0 }) from this vault's
	 * note-fold entries in localStorage. Entries left with no folds are deleted.
	 * Returns the number of notes that were changed.
	 */
	resetAllPropertyFolds(): number {
		if (typeof window === 'undefined' || !window.localStorage) {
			return 0;
		}
		const storage = window.localStorage;

		// Scope to this vault when its id is known, so other vaults are left untouched.
		const appId = (this.app as unknown as InternalApp).appId;
		const matches = appId
			? (key: string) => key.startsWith(`${appId}${NOTE_FOLD_KEY_MARKER}`)
			: (key: string) => key.includes(NOTE_FOLD_KEY_MARKER);

		const keys: string[] = [];
		for (let i = 0; i < storage.length; i++) {
			const key = storage.key(i);
			if (key && matches(key)) {
				keys.push(key);
			}
		}

		let resetCount = 0;
		for (const key of keys) {
			let data: FoldedProperties;
			try {
				data = JSON.parse(storage.getItem(key) ?? '') as FoldedProperties;
			} catch {
				continue; // Not a fold entry
			}
			if (!hasFrontmatterFold(data)) {
				continue;
			}

			const remaining = otherFolds(data);
			if (remaining.length === 0) {
				storage.removeItem(key);
			} else {
				storage.setItem(key, JSON.stringify({ ...data, folds: remaining }));
			}
			resetCount++;
		}
		return resetCount;
	}
}
