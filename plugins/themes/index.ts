import { pluginStorageDirFor } from '@valenced/plugins/constants'
import { readEmojiSelection, writeEmojiSelection } from './native'
import SettingsComponent from './settings'
import { DefaultSettings, GroupId, PACKS } from './shared'
import type { Settings } from './shared'

export default plugin<{ jsonStorage: Settings }>({
	jsonStorage: {
		load: true,
		default: DefaultSettings,
	},
	start(api) {
		const { jsonStorage, plugin } = api
		try {
			const themes = (api as any).themes
			if (!themes) return

			themes.registerGroup(GroupId, {
				name: 'Packs',
				description: 'Emoji packs, downloaded on demand from settings.',
			})

			const settings = { ...DefaultSettings, ...jsonStorage.cache }
			const pack = PACKS.find(p => p.id === settings.selected)
			// only downloaded packs have images stored, skip the rest
			if (!pack || !settings.downloaded.includes(pack.id)) return

			const images = `${pluginStorageDirFor(plugin.manifest.id)}/packs/${pack.id}`
			themes.registerEmojiPack(GroupId, pack.id, {
				name: pack.name,
				images,
			})

			// old installs miss the native selection, don't take others'
			const current = readEmojiSelection()
			if (!current || current.plugin === plugin.manifest.id)
				void writeEmojiSelection({
					plugin: plugin.manifest.id,
					group: GroupId,
					pack: pack.id,
					images,
				}).catch(e => plugin.reportError(e))
		} catch (e) {
			// reportError just logs, a bad pack can't kill the plugin
			plugin.reportError(e)
		}
	},
	SettingsComponent,
})
