import { Dispatcher } from '@valenced/discord/common/flux'

// poke discord to refresh, else picker changes never show
export function refreshProfilePreview() {
	void Dispatcher.dispatch({ type: 'USER_SETTINGS_ACCOUNT_SUBMIT_SUCCESS' })
}
