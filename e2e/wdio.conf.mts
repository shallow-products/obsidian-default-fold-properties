import * as path from 'path';

// Runs the built plugin (../main.js, ../manifest.json, ../styles.css) in a real
// Obsidian app, once as desktop and once with Obsidian's mobile emulation.
const obsidianOptions = {
	installerVersion: 'earliest',
	plugins: ['..'],
	vault: 'vaults/basic',
};

export const config: WebdriverIO.Config = {
	runner: 'local',
	framework: 'mocha',
	specs: ['./specs/**/*.e2e.ts'],
	maxInstances: 2,

	capabilities: [
		{
			browserName: 'obsidian',
			browserVersion: 'latest',
			'wdio:obsidianOptions': obsidianOptions,
		},
		{
			browserName: 'obsidian',
			browserVersion: 'latest',
			'wdio:obsidianOptions': { ...obsidianOptions, emulateMobile: true },
			'goog:chromeOptions': {
				mobileEmulation: { deviceMetrics: { width: 390, height: 844 } },
			},
		},
	],

	services: ['obsidian'],
	reporters: ['obsidian'],
	cacheDir: path.resolve('.obsidian-cache'),
	mochaOpts: { ui: 'bdd', timeout: 60000 },
	logLevel: 'warn',
};
