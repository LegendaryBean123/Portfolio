// Shared by the header toggle and the hero terminal, so both change the theme the same way.
export type Theme = 'light' | 'dark';

const root = document.documentElement;

export function currentTheme(): Theme {
  return root.dataset.theme === 'light' ? 'light' : 'dark';
}

export function otherTheme(): Theme {
  return currentTheme() === 'light' ? 'dark' : 'light';
}

export function setTheme(theme: Theme) {
  root.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage blocked: the change still applies to this page view.
  }
  // Lets the header button update its label when something else changed the theme.
  document.dispatchEvent(new CustomEvent('themechange'));
}
