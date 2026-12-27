const STORAGE_KEY = 'theme'

export const THEME_OPTIONS = [
  { value: 'dark', label: 'Oscuro', icon: '🌙' },
  { value: 'light', label: 'Claro', icon: '☀️' },
  { value: 'system', label: 'Sistema', icon: '📱' },
]

export function getThemePreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'dark'
  } catch {
    return 'dark'
  }
}

function resolveTheme(preference) {
  if (preference === 'system') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }
  return preference === 'light' ? 'light' : 'dark'
}

export function applyTheme(preference = getThemePreference()) {
  const theme = resolveTheme(preference)
  document.documentElement.dataset.theme = theme
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#f8fafc' : '#020617')
}

export function setThemePreference(preference) {
  try {
    localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // sin almacenamiento: el cambio vale solo para esta sesión
  }
  applyTheme(preference)
}

// En modo "Sistema", sigue los cambios del tema del dispositivo en vivo.
export function watchSystemTheme() {
  window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
    if (getThemePreference() === 'system') applyTheme('system')
  })
}
