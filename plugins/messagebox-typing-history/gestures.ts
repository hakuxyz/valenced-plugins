import { currentSettings, redo, undo } from './state'

// longest touch that still counts as a tap (undo)
const TAP_MAX_MS = 400
// len where a two-finger touch becomes a hold (redo)
const HOLD_MS = 550
// gap between taps that counts as double tap (redo)
const DOUBLE_TAP_MS = 300
// how far a touch can move and still be a tap
const MOVE_TOLERANCE = 24
// after a rejected claim, next tap undoes for a bit
const REJECT_GRACE_MS = 400

let channelGetter: () => string = () => ''

// channel the gesture layer currently sees
export function setGestureChannelGetter(fn: () => string) {
	channelGetter = fn
}

const attached = new WeakSet<object>()

function touchCount(event: any): number {
	const touches = event?.nativeEvent?.touches
	return Array.isArray(touches) ? touches.length : 0
}

function firstTouch(event: any): any {
	const touches = event?.nativeEvent?.touches
	return Array.isArray(touches) ? touches[0] : undefined
}

function run(channelId: string, action: 'undo' | 'redo') {
	try {
		if (action === 'undo') undo(channelId)
		else redo(channelId)
	} catch {}
}

// two-finger tap/hold and double tap, without stealing typing
export function attachGestures(props: any) {
	if (!props || typeof props !== 'object' || attached.has(props)) return
	attached.add(props)

	const enabled = () => {
		try {
			return currentSettings().gestures
		} catch {
			return true
		}
	}

	const prevCaptureStart = props.onStartShouldSetResponderCapture
	const prevCaptureMove = props.onMoveShouldSetResponderCapture
	const prevGrant = props.onResponderGrant
	const prevMove = props.onResponderMove
	const prevEnd = props.onResponderEnd
	const prevRelease = props.onResponderRelease
	const prevReject = props.onResponderReject
	const prevTerminate = props.onResponderTerminate

	// we own the responder (two-finger)
	let active = false
	let startAt = 0
	let startX = 0
	let startY = 0
	// two-finger start seen, claim rejected
	let rejectedAt = 0
	// last single touch start, for double tap
	let lastSingleStart = 0
	// two-finger start seen, but we're not responder
	let pendingTwoFinger = 0
	// only our own capture claim sets this, single taps stay inert
	let claimed = false

	const resolvePending = (now: number) => {
		if (pendingTwoFinger === 0) return false
		if (now - pendingTwoFinger > REJECT_GRACE_MS) {
			pendingTwoFinger = 0
			return false
		}
		pendingTwoFinger = 0
		run(channelGetter(), 'undo')
		return true
	}

	props.onStartShouldSetResponderCapture = (event: any) => {
		let result: any
		try {
			if (typeof prevCaptureStart === 'function') {
				result = prevCaptureStart(event)
			}
		} catch {}

		try {
			if (!enabled()) {
				claimed = false
				return result
			}

			const count = touchCount(event)
			const now = Date.now()

			if (count >= 2) {
				claimed = true
				active = true
				startAt = now
				lastSingleStart = 0
				pendingTwoFinger = 0
				const touch = firstTouch(event)
				startX = touch?.pageX ?? 0
				startY = touch?.pageY ?? 0
				// claiming makes us responder, direct events fire from here
				return true
			}

			// only two-finger touches can leave a pending claim
			claimed = false

			if (count === 1) {
				// rejected two-finger claim: next tap undoes
				if (rejectedAt !== 0 && now - rejectedAt < REJECT_GRACE_MS) {
					rejectedAt = 0
					run(channelGetter(), 'undo')
					lastSingleStart = 0
					return result
				}

				if (lastSingleStart !== 0 && now - lastSingleStart < DOUBLE_TAP_MS) {
					lastSingleStart = 0
					run(channelGetter(), 'redo')
					return result
				}

				lastSingleStart = now
			}
		} catch {}

		return result
	}

	props.onMoveShouldSetResponderCapture = (event: any) => {
		let result: any
		try {
			if (typeof prevCaptureMove === 'function') {
				result = prevCaptureMove(event)
			}
		} catch {}

		try {
			if (!enabled()) {
				claimed = false
				return result
			}

			const count = touchCount(event)
			const now = Date.now()

			if (count >= 2 && !active) {
				// never became responder, remember it for next tap/move
				claimed = true
				if (pendingTwoFinger === 0) pendingTwoFinger = now
				return true
			}

			if (count < 2 && pendingTwoFinger !== 0) resolvePending(now)
		} catch {}

		return result
	}

	props.onResponderGrant = (event: any) => {
		try {
			if (typeof prevGrant === 'function') prevGrant(event)
		} catch {}

		try {
			if (!enabled()) {
				claimed = false
				return
			}
			// only our own two-finger claim counts, normal taps stay out
			if (claimed) {
				active = true
				startAt = Date.now()
				const touch = firstTouch(event)
				startX = touch?.pageX ?? 0
				startY = touch?.pageY ?? 0
			} else {
				active = false
			}
			claimed = false
		} catch {}
	}

	props.onResponderMove = (event: any) => {
		try {
			if (typeof prevMove === 'function') prevMove(event)
		} catch {}
		// movement only matters at the end (tap vs drag)
	}

	props.onResponderEnd = (event: any) => {
		try {
			if (typeof prevEnd === 'function') prevEnd(event)
		} catch {}

		try {
			if (!enabled() || !active) return
			// finger still down, keep waiting
			if (touchCount(event) > 0) return
			finish(event)
		} catch {}
	}

	props.onResponderRelease = (event: any) => {
		try {
			if (typeof prevRelease === 'function') prevRelease(event)
		} catch {}

		try {
			if (!enabled() || !active) return
			finish(event)
		} catch {}
	}

	props.onResponderReject = (event: any) => {
		try {
			if (typeof prevReject === 'function') prevReject(event)
		} catch {}

		try {
			active = false
			// grace undo is only for our rejected two-finger claim
			if (claimed) rejectedAt = Date.now()
			claimed = false
		} catch {}
	}

	props.onResponderTerminate = (event: any) => {
		try {
			if (typeof prevTerminate === 'function') prevTerminate(event)
		} catch {}

		try {
			active = false
			claimed = false
		} catch {}
	}

	function finish(event: any) {
		active = false
		claimed = false
		const now = Date.now()
		const duration = now - startAt

		const touch = firstTouch(event) ?? event?.nativeEvent?.changedTouches?.[0]
		const dx = (touch?.pageX ?? startX) - startX
		const dy = (touch?.pageY ?? startY) - startY
		if (Math.hypot(dx, dy) > MOVE_TOLERANCE) return

		const channel = channelGetter()
		if (duration >= HOLD_MS) run(channel, 'redo')
		else if (duration <= TAP_MAX_MS) run(channel, 'undo')
	}
}
