export const site = {
  name: 'Caelestia',
  port: 'KDE Plasma 6',
  title: 'Caelestia · a fluid, morphing interface for your Linux desktop',
  description:
    'Caelestia is a Quickshell desktop for KDE Plasma 6 on Wayland. The bar, dashboard, launcher and settings take their colors from your wallpaper.',
  version: 'KDE port',
};

export const links = {
  repo: 'https://github.com/caelestia-kde/caelestia',
  issues: 'https://github.com/caelestia-kde/caelestia/issues',
  upstream: 'https://github.com/caelestia-dots/caelestia',
  shell: 'https://github.com/caelestia-dots/shell',
  cli: 'https://github.com/caelestia-dots/cli',
  wallpapers: 'https://github.com/dharmx/walls',
  discord: 'https://discord.gg/qTkpHrHp5H',
  license: 'https://github.com/caelestia-kde/caelestia/blob/main/LICENSE',
};

// The installer is fetched over TLS only, and the redirect chain cannot drop
// to http: --proto pins every hop, --tlsv1.2 refuses an old floor.
export const installCommand =
  "curl -fsSL --proto '=https' --tlsv1.2 https://raw.githubusercontent.com/caelestia-kde/caelestia/main/install.sh | sh";

export const navItems = [
  { href: '/features', label: 'Features', icon: 'auto_awesome' },
  { href: '/gallery', label: 'Gallery', icon: 'photo_library' },
];

export const keybinds = [
  { group: 'Launch', keys: ['Meta'], action: 'App launcher' },
  { group: 'Launch', keys: ['Meta', 'Enter'], action: 'Terminal' },
  { group: 'Windows', keys: ['Meta', 'Tab'], action: 'Overview' },
  { group: 'Windows', keys: ['Meta', '1-5'], action: 'Switch workspace' },
  { group: 'Panels', keys: ['Meta', 'B'], action: 'Notification sidebar' },
  { group: 'Panels', keys: ['Meta', 'V'], action: 'Clipboard history' },
  { group: 'Panels', keys: ['Meta', 'Shift', 'V'], action: 'Emoji selector' },
  { group: 'Desktop', keys: ['Meta', 'X'], action: 'Wallpaper switcher' },
  { group: 'Desktop', keys: ['Meta', 'Shift', 'C'], action: 'Color picker' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'S'], action: 'Screenshot' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'D'], action: 'Text recognition' },
  { group: 'Capture', keys: ['Meta', 'Ctrl', 'S'], action: 'Screen recorder' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'A'], action: 'Google Lens' },
  { group: 'Help', keys: ['Meta', '/'], action: 'Keybind cheatsheet' },
];

export const features = [
  {
    id: 'nexus',
    icon: 'tune',
    title: 'Nexus',
    body: 'Appearance, panels, desktop, shortcuts and plugins each get a page of their own. Changes apply while you type.',
    span: 'wide',
  },
  {
    id: 'schemes',
    icon: 'palette',
    title: 'Adaptive schemes',
    body: 'Every window on the desktop takes its colors from the same wallpaper.',
    span: 'wide',
  },
  {
    id: 'dashboard',
    icon: 'dashboard',
    title: 'Dashboard',
    body: 'Now playing, weather, system vitals and an audio visualizer, laid out in glass cards that reflow around your wallpaper.',
    span: 'normal',
  },
  {
    id: 'launcher',
    icon: 'apps',
    title: 'Launcher',
    body: 'Fuzzy app search, file results, calculator answers and quick actions in one morphing surface.',
    span: 'normal',
  },
  {
    id: 'sidebar',
    icon: 'notifications',
    title: 'Sidebar',
    body: 'One edge panel for everything transient: notification history, clipboard, emoji and quick toggles.',
    span: 'normal',
  },
  {
    id: 'plugins',
    icon: 'extension',
    title: 'Plugins',
    body: 'Browse the store or load one you built yourself. Bar widgets, panels and behaviors drop in without a restart.',
    span: 'normal',
  },
  {
    id: 'tiling',
    icon: 'grid_view',
    title: 'Krohnkite',
    body: 'Dynamic tiling comes from Krohnkite, a KWin script bundled with the desktop and configured from the shell instead of a separate settings module.',
    span: 'normal',
  },
];
