export const site = {
  name: 'Caelestia',
  port: 'KDE Plasma 6',
  title: 'Caelestia · a fluid, morphing interface for your Linux desktop',
  description:
    'Caelestia is a Quickshell desktop for KDE Plasma 6 on Wayland. The bar, dashboard, launcher and settings take their colors from your wallpaper.',
  version: 'KDE port',
};

// What is running upstream, rendered as a plain dateline under the hero lede.
// A fact, not a claim, so it carries no link and no decoration.
export const release = {
  version: '2.8.0',
  label: '8 December 2026',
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
  { href: '/features', label: 'Features' },
  { href: '/gallery', label: 'Gallery' },
];

export const keybinds = [
  { group: 'Launch', keys: ['Meta'], action: 'Launcher' },
  { group: 'Launch', keys: ['Meta', 'Space'], action: 'Launcher, without releasing' },
  { group: 'Launch', keys: ['Meta', 'Enter'], action: 'Terminal' },
  { group: 'Launch', keys: ['Meta', 'B'], action: 'Sidebar' },
  { group: 'Launch', keys: ['Meta', 'V'], action: 'Clipboard' },
  { group: 'Windows', keys: ['Meta', 'Tab'], action: 'Overview' },
  { group: 'Windows', keys: ['Alt', 'Tab'], action: 'Switch windows' },
  { group: 'Windows', keys: ['Meta', 'L'], action: 'Lock' },
  { group: 'Windows', keys: ['Ctrl', 'Alt', 'Delete'], action: 'Session menu' },
  { group: 'Shell', keys: ['Meta', 'U'], action: 'Nexus settings' },
  { group: 'Shell', keys: ['Meta', '/'], action: 'Keybind cheatsheet' },
  { group: 'Desktop', keys: ['Meta', 'Ctrl', 'T'], action: 'Wallpaper changer' },
  { group: 'Desktop', keys: ['Meta', 'X'], action: 'skwd-wall' },
  { group: 'Desktop', keys: ['Meta', 'Shift', 'C'], action: 'Color picker' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'S'], action: 'Screenshot' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'D'], action: 'Text recognition' },
  { group: 'Capture', keys: ['Meta', 'Ctrl', 'S'], action: 'Screen recorder' },
  { group: 'Capture', keys: ['Meta', 'Shift', 'A'], action: 'Google Lens' },
  { group: 'Tiling', keys: ['Meta', 'Arrow'], action: 'Focus a window' },
  { group: 'Tiling', keys: ['Meta', 'Shift', 'Arrow'], action: 'Move a window' },
  { group: 'Tiling', keys: ['Meta', 'Q'], action: 'Close a window' },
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
    body: 'Apps, pinned favourites, KRunner results for files and conversions, and commands from one search field. Pinned apps drag into any order.',
    span: 'normal',
  },
  {
    id: 'sidebar',
    icon: 'notifications',
    title: 'Notifications, AI, news',
    body: 'The edge panel carries three tabs. Clipboard, emoji and the quick toggles open in their own surfaces instead of queueing behind notifications.',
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
