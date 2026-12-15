export type ButtonSize = 'small' | 'normal' | 'large' | 'extraLarge'
export type PillVisibility = 'always' | 'whenAvailable'
// where the pill sits
export type ButtonPosition = 'right' | 'center' | 'left'

// valid spots, also drops stale stored values
export const ButtonPositions: ButtonPosition[] = ['right', 'center', 'left']

// above the box, or inside its row
export type ButtonPlacement = 'above' | 'inline'

// valid placements, also drops stale stored values
export const ButtonPlacements: ButtonPlacement[] = ['above', 'inline']

export interface Settings {
	// show the pill at all
	buttons: boolean
	// two-finger tap undo, hold or double tap redo
	gestures: boolean
	// button size
	size: ButtonSize
	// always show, or only with history
	pillVisibility: PillVisibility
	// horizontal pill position
	position: ButtonPosition
	// above the box, or inside its row
	placement: ButtonPlacement
	// extra px to lift the pill
	raiseBy: number
}

// cap, so a junk stored value can't push it off-screen
export const RAISE_LIMIT = 240

export function clampRaise(value: number): number {
	if (!Number.isFinite(value)) return 0
	return Math.max(0, Math.min(RAISE_LIMIT, Math.round(value)))
}

// pill offset from the message box row
export function pillTop(
	height: number,
	padV: number,
	gap: number,
	raiseBy: number,
): number {
	return -(height + padV * 2 + gap + clampRaise(raiseBy))
}

export const DefaultSettings: Settings = {
	buttons: true,
	gestures: true,
	size: 'normal',
	pillVisibility: 'whenAvailable',
	position: 'right',
	placement: 'above',
	raiseBy: 0,
}
