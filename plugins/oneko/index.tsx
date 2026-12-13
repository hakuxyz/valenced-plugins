import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before, instead } from '@valenced/patcher'
import { createElement } from 'react'
import OnekoOverlay from './overlay'
import SettingsComponent from './settings'
import { DefaultSettings } from './shared'
import { setSettingsGetter, trackTouch } from './state'
import type { AnyFunction } from '@valenced/utils/types'
import type { Settings } from './shared'

type Cleanup = (...fns: Array<() => unknown>) => void

type LooseBefore = (
	parent: Record<string, AnyFunction>,
	key: string,
	hook: (args: any[]) => any,
) => () => void

type LooseInstead = (
	parent: Record<string, AnyFunction>,
	key: string,
	hook: (this: any, args: any[], original: AnyFunction) => any,
) => () => void

const beforeLoose = before as unknown as LooseBefore
const insteadLoose = instead as unknown as LooseInstead

const OVERLAY_KEY = 'hakuxyz-oneko-overlay'

// props we already injected into, no dupes
let mounted = new WeakSet<object>()
// patched parent/key pairs
let patched = new WeakMap<object, Set<string>>()

// getter-only export, make it writable so patching works
function ensureWritable(parent: any, key: string): void {
	try {
		const desc = Object.getOwnPropertyDescriptor(parent, key)
		if (!desc || desc.configurable === false) return
		if ('value' in desc && desc.writable) return
		const value = parent[key]
		if (typeof value !== 'function') return
		Object.defineProperty(parent, key, {
			value,
			writable: true,
			enumerable: desc.enumerable,
			configurable: true,
		})
	} catch {}
}

// flatten nested styles, like StyleSheet.flatten
function flattenStyle(style: unknown, out: unknown[] = []): unknown[] {
	if (Array.isArray(style)) {
		for (const entry of style) flattenStyle(entry, out)
	} else if (style != null) {
		out.push(style)
	}
	return out
}

// minified builds drop type.name, match the nav state instead
function isNavStack(node: any): boolean {
	if (!node || typeof node !== 'object') return false

	const type = node.type
	const name = type?.name ?? type?.displayName ?? ''
	// root/nav markers
	if (
		name === 'NativeStackViewInner' ||
		name === 'App' ||
		name === 'NavigationContainer' ||
		name === 'NativeStackNavigator' ||
		name === 'StackNavigator' ||
		name === 'ScreenStack' ||
		name === 'RNSScreenStack'
	)
		return true

	if (typeof name === 'string') {
		if (
			name.includes('NavigationContainer') ||
			name.includes('Navigator') ||
			name.includes('ScreenStack')
		)
			return true
	}

	const state = node.props?.state
	if (state && typeof state === 'object') {
		const names = state.routeNames
		if (Array.isArray(names)) {
			if (names.includes('main') && names.includes('modal')) return true
			if (names.includes('main') && names.length >= 2) return true
		}
		if (Array.isArray(state.routes) && typeof state.index === 'number')
			return true
	}

	return false
}

// the app root holding the nav stack?
function isRootProps(props: any): boolean {
	if (!props || typeof props !== 'object') return false
	// styles can nest, flatten deep
	if (
		!flattenStyle(props.style).some(
			(s: any) =>
				s && typeof s === 'object' && (s.flex === 1 || s.flexGrow === 1),
		)
	) {
		return false
	}

	const children = props.children
	const list = Array.isArray(children)
		? children
		: children != null
			? [children]
			: []
	return list.some(isNavStack) || isNavStack(props)
}

// inject cat overlay and touch tracking here
function mountInto(props: any) {
	if (!props || typeof props !== 'object' || mounted.has(props)) return
	mounted.add(props)

	const children = props.children
	const list = Array.isArray(children)
		? children
		: children != null
			? [children]
			: []
	props.children = [...list, createElement(OnekoOverlay, { key: OVERLAY_KEY })]

	// root view rarely responds, capture events see every touch
	const prevStartCapture = props.onStartShouldSetResponderCapture
	const prevMoveCapture = props.onMoveShouldSetResponderCapture
	const prevGrant = props.onResponderGrant
	const prevMove = props.onResponderMove

	const wrapCapture = (previous: unknown) => (event: any) => {
		let result: any
		try {
			if (typeof previous === 'function') result = previous(event)
		} catch {}
		try {
			trackTouch(event)
		} catch {}
		return result
	}

	props.onStartShouldSetResponderCapture = wrapCapture(prevStartCapture)
	props.onMoveShouldSetResponderCapture = wrapCapture(prevMoveCapture)
	props.onResponderGrant = (event: any) => {
		try {
			trackTouch(event)
		} catch {}
		if (typeof prevGrant === 'function') prevGrant(event)
	}
	props.onResponderMove = (event: any) => {
		try {
			trackTouch(event)
		} catch {}
		if (typeof prevMove === 'function') prevMove(event)
	}
}

// inject when this View turns out to be the root
function mountProps(props: any) {
	try {
		if (isRootProps(props)) mountInto(props)
	} catch {}
}

function markPatched(parent: object, key: string): boolean {
	let keys = patched.get(parent)
	if (!keys) {
		keys = new Set()
		patched.set(parent, keys)
	}
	if (keys.has(key)) return false
	keys.add(key)
	return true
}

function unmarkPatched(parent: object, key: string) {
	patched.get(parent)?.delete(key)
}

// patch once, clear the mark on cleanup
function register(
	cleanup: Cleanup,
	parent: object,
	key: string,
	patch: () => () => void,
) {
	if (!markPatched(parent, key)) return
	let unpatch: () => void
	try {
		unpatch = patch()
	} catch (error) {
		unmarkPatched(parent, key)
		throw error
	}
	cleanup(() => {
		unmarkPatched(parent, key)
		try {
			unpatch()
		} catch {}
	})
}

// props go through mountProps first
function patchComponent(
	target: any,
	parent: Record<string, AnyFunction>,
	key: string,
	cleanup: Cleanup,
	depth: number,
) {
	if (!target || depth > 3) return

	if (typeof target === 'function') {
		// class: render() has no props arg, use the instance
		if (typeof target.prototype?.render === 'function') {
			const proto = target.prototype as unknown as Record<string, AnyFunction>
			register(cleanup, proto, 'render', () =>
				insteadLoose(
					proto,
					'render',
					function (this: any, args: any[], original: AnyFunction) {
						mountProps(this?.props)
						return original.apply(this, args)
					},
				),
			)
			return
		}
		// plain fn: props are the first arg
		ensureWritable(parent, key)
		register(cleanup, parent, key, () =>
			beforeLoose(parent, key, (args: any[]) => {
				mountProps(args?.[0])
				// valenced swaps args for the return value
				return args
			}),
		)
		return
	}

	if (typeof target === 'object') {
		// forwardRef: render(props, ref)
		if (typeof target.render === 'function') {
			const ref = target as unknown as Record<string, AnyFunction>
			register(cleanup, ref, 'render', () =>
				beforeLoose(ref, 'render', (args: any[]) => {
					mountProps(args?.[0])
					return args
				}),
			)
			return
		}
		// memo: hook the inner thing
		if (target.type) {
			patchComponent(
				target.type,
				target as Record<string, AnyFunction>,
				'type',
				cleanup,
				depth + 1,
			)
		}
	}
}

function install(cleanup: Cleanup) {
	mounted = new WeakSet<object>()
	patched = new WeakMap<object, Set<string>>()
	const scan = (namespace: unknown) => {
		try {
			const ns = namespace as Record<string, unknown> | null
			if (!ns || typeof ns !== 'object') return
			const view = ns.View
			if (!view) return
			patchComponent(
				view,
				ns as unknown as Record<string, AnyFunction>,
				'View',
				cleanup,
				0,
			)
		} catch {}
	}

	// discord's General view renders the app root
	cleanup(getModules(withProps('Button', 'Text', 'View'), scan))
	// rn View export as fallback
	cleanup(getModules(withProps('View', 'Text', 'Image'), scan))
	cleanup(getModules(withProps('View', 'Text', 'Image', 'ScrollView'), scan))
}

export default plugin<{ jsonStorage: Settings }>({
	jsonStorage: {
		load: true,
		default: DefaultSettings,
	},
	// runs before first render, cat's there from the start
	init({ cleanup, jsonStorage }) {
		setSettingsGetter(() => ({
			...DefaultSettings,
			...(jsonStorage.cache ?? {}),
		}))
		install(cleanup)
	},
	start({ cleanup, jsonStorage }) {
		setSettingsGetter(() => ({
			...DefaultSettings,
			...(jsonStorage.cache ?? {}),
		}))
		install(cleanup)
	},
	SettingsComponent,
})
