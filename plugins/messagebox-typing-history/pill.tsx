import { Design } from '@valenced/discord/design'
import { lookupGeneratedIconComponent } from '@valenced/utils/discord'
import { Fragment, useSyncExternalStore } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { pillTop } from './shared'
import {
	canRedo,
	canUndo,
	channelFor,
	currentSettings,
	getChatInputButton,
	lastApplied,
	redo,
	report,
	subscribe,
	undo,
} from './state'
import type { ViewStyle } from 'react-native'
import type { ButtonPosition, ButtonSize } from './shared'

const { Text } = Design

// lookup throws for names discord does not have, so never call it bare
function iconComponent(...names: [string, ...string[]]) {
	try {
		return lookupGeneratedIconComponent(...names)
	} catch {
		return undefined
	}
}

const UndoIcon = iconComponent('UndoIcon')
const RedoIcon = iconComponent('RedoIcon') ?? iconComponent('Redo')

// glyph fallback in case discord has no undo/redo icon component
function glyphIcon(label: string) {
	return function GlyphIcon({ style }: any) {
		const color = style?.tintColor ?? style?.color
		return (
			<Text
				variant="text-md/semibold"
				style={[
					{ fontSize: 20, lineHeight: 24, textAlign: 'center' },
					color ? { color } : null,
				]}
			>
				{label}
			</Text>
		)
	}
}

const UndoGlyphIcon = glyphIcon('↶')
const RedoGlyphIcon = glyphIcon('↷')

interface Props {
	channelId: string
}

// pill geometry for this button size
interface Metrics {
	// button width
	width: number
	// button height
	height: number
	fontSize: number
	lineHeight: number
	// padding around the buttons
	padH: number
	padV: number
	// pill radius
	radius: number
	// divider height
	divider: number
}

const METRICS: Record<ButtonSize, Metrics> = {
	small: {
		width: 22,
		height: 18,
		fontSize: 12,
		lineHeight: 14,
		padH: 2,
		padV: 1,
		radius: 11,
		divider: 10,
	},
	normal: {
		width: 28,
		height: 24,
		fontSize: 15,
		lineHeight: 18,
		padH: 2,
		padV: 2,
		radius: 14,
		divider: 14,
	},
	large: {
		width: 34,
		height: 29,
		fontSize: 18,
		lineHeight: 22,
		padH: 3,
		padV: 3,
		radius: 17,
		divider: 18,
	},
	extraLarge: {
		width: 42,
		height: 36,
		fontSize: 22,
		lineHeight: 26,
		padH: 4,
		padV: 4,
		radius: 22,
		divider: 24,
	},
}

// gap to the message box, same for all sizes
const GAP = 6
// inset matches message box padding
const INSET = 16

// horizontal spot above the message box
function positionStyle(position: ButtonPosition, metrics: Metrics): ViewStyle {
	switch (position) {
		case 'left':
			return { left: INSET }
		case 'center': {
			const halfWidth = metrics.width + metrics.padH + 0.5
			return { left: '50%', transform: [{ translateX: -halfWidth }] }
		}
		default:
			return { right: INSET }
	}
}

// string snapshot, react can compare by value
function snapshot(channelId: string) {
	const settings = currentSettings()
	return `${settings.buttons ? 1 : 0}${settings.gestures ? 1 : 0}${settings.size}${settings.pillVisibility}${settings.position}${settings.placement}${settings.raiseBy}${getChatInputButton() ? 1 : 0}${canUndo(channelId) ? 1 : 0}${canRedo(channelId) ? 1 : 0}`
}

function Button({
	label,
	accessibilityLabel,
	available,
	onPress,
	metrics,
}: {
	label: string
	accessibilityLabel: string
	// stay pressable even with no history, taps report back
	available: boolean
	onPress: () => void
	metrics: Metrics
}) {
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={onPress}
			style={({ pressed }) => [
				styles.button,
				{
					width: metrics.width,
					height: metrics.height,
					borderRadius: metrics.height / 2,
				},
				pressed && styles.pressed,
				!available && styles.disabled,
			]}
		>
			<Text
				variant="text-sm/semibold"
				style={[
					styles.glyph,
					{ fontSize: metrics.fontSize, lineHeight: metrics.lineHeight },
				]}
			>
				{label}
			</Text>
		</Pressable>
	)
}

// undo/redo pill floating above the message box
export default function TypingHistoryPill({ channelId }: Props) {
	const settings = currentSettings()
	const metrics = METRICS[settings.size] ?? METRICS.normal
	const state = useSyncExternalStore(
		subscribe,
		() => snapshot(channelFor(channelId)),
		() => snapshot(channelFor(channelId)),
	)

	const canGoBack = state[state.length - 2] === '1'
	const canGoForward = state[state.length - 1] === '1'

	if (
		settings.pillVisibility === 'whenAvailable' &&
		!canGoBack &&
		!canGoForward
	)
		return null

	const run = (action: 'undo' | 'redo') => {
		const channel = channelFor(channelId)
		const ok = action === 'undo' ? undo(channel) : redo(channel)
		report(action, channel, ok, ok ? lastApplied() : undefined)
	}

	const inline = settings.placement === 'inline'

	// native action buttons, so button-menu plugins can gather them
	// like any other chat bar button. no dependency: without such a
	// plugin they simply sit in the message box row. no active prop:
	// undo/redo are momentary actions, and button menus would
	// otherwise render them as on/off switches.
	const ActionButton = inline ? getChatInputButton() : undefined
	if (ActionButton) {
		return (
			<Fragment>
				<ActionButton
					accessibilityLabel="Undo typing"
					IconComponent={UndoIcon ?? UndoGlyphIcon}
					onPress={() => run('undo')}
				/>
				<ActionButton
					accessibilityLabel="Redo typing"
					IconComponent={RedoIcon ?? RedoGlyphIcon}
					onPress={() => run('redo')}
				/>
			</Fragment>
		)
	}

	return (
		<View
			style={[
				styles.pill,
				// inline sits in the message box row like a regular button
				inline
					? styles.inline
					: [
							positionStyle(settings.position, metrics),
							{
								top: pillTop(
									metrics.height,
									metrics.padV,
									GAP,
									settings.raiseBy,
								),
							},
						],
				{
					borderRadius: metrics.radius,
					paddingHorizontal: metrics.padH,
					paddingVertical: metrics.padV,
				},
			]}
			pointerEvents={inline ? 'auto' : 'box-none'}
		>
			<Button
				label="↶"
				accessibilityLabel="Undo typing"
				available={settings.buttons && canGoBack}
				onPress={() => run('undo')}
				metrics={metrics}
			/>
			<View style={[styles.divider, { height: metrics.divider }]} />
			<Button
				label="↷"
				accessibilityLabel="Redo typing"
				available={settings.buttons && canGoForward}
				onPress={() => run('redo')}
				metrics={metrics}
			/>
		</View>
	)
}

const styles = StyleSheet.create({
	pill: {
		position: 'absolute',
		// position comes from positionStyle()
		zIndex: 5,
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: '#2b2d31',
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: '#1e1f22',
	},
	inline: {
		position: 'relative',
		alignSelf: 'center',
	},
	button: {
		alignItems: 'center',
		justifyContent: 'center',
	},
	pressed: {
		backgroundColor: '#3f4147',
	},
	disabled: {
		opacity: 0.35,
	},
	glyph: {
		color: '#dbdee1',
	},
	divider: {
		width: StyleSheet.hairlineWidth,
		backgroundColor: '#3f4147',
	},
})
