import {
	callNativeMethod,
	callNativeMethodSync,
} from '@valenced/modules/native'

export interface EmojiSelection {
	plugin: string
	group: string
	pack: string
	images: string
}

declare module '@valenced/modules/native' {
	interface NativeMethods {
		'valenced.themes.getState': [[], string]
		'valenced.themes.setEmoji': [[json: string | null], null]
	}
}

// emoji selection in effect right now, if any
export function readEmojiSelection(): EmojiSelection | undefined {
	const state = JSON.parse(
		callNativeMethodSync('valenced.themes.getState', []),
	) as { emoji?: EmojiSelection }
	return state.emoji
}

// save it, native applies before js starts, null resets
export function writeEmojiSelection(selection: EmojiSelection | null) {
	return callNativeMethod('valenced.themes.setEmoji', [
		selection && JSON.stringify(selection),
	])
}
