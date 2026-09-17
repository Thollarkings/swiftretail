export const DEFAULT_SETTINGS_CODE = 'swift26';
export const SETTINGS_ACCESS_CODE = 'akin54';
const STORED_SETTINGS_CODE_KEY = 'settingsCode';

export function validateSettingsCode(code: string): boolean {
  return code.length >= 4 && /^[a-zA-Z0-9]+$/.test(code);
}

export function getSettingsCode(): string {
  return localStorage.getItem(STORED_SETTINGS_CODE_KEY) || DEFAULT_SETTINGS_CODE;
}

export function setSettingsCode(code: string): void {
  localStorage.setItem(STORED_SETTINGS_CODE_KEY, code);
}
