export const site = {
  name: 'Caelestia',
  port: 'KDE Plasma 6',
  title: 'Caelestia · a fluid, morphing interface for your Linux desktop',
  description:
    'Caelestia is a Quickshell desktop for KDE Plasma 6 on Wayland. Its bar, dock, dashboard, launcher, overview and lock screen take their colors from your wallpaper.',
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
  troubleshooting:
    'https://github.com/caelestia-kde/caelestia/blob/dev/docs/TROUBLESHOOTING.md',
  contributing: 'https://github.com/caelestia-kde/caelestia/blob/dev/.github/CONTRIBUTING.md',
};


// The installer is fetched over TLS only, and the redirect chain cannot drop
// to http: --proto pins every hop, --tlsv1.2 refuses an old floor.
export const installCommand =
  "curl -fsSL https://raw.githubusercontent.com/caelestia-kde/caelestia/main/install.sh | sh";

export const navItems = [
  { href: '/features', label: 'Features', icon: 'auto_awesome' },
  { href: '/gallery', label: 'Gallery', icon: 'photo_library' },
  { href: '/faq', label: 'FAQ', icon: 'help' },
];

// The defaults Caelestia ships, per keybindsdefaults.hpp upstream. Groups stay
// consecutive so the board can slice them without a second sort.
export const keybinds = [
  { group: 'Launch', keys: ['Meta'], action: 'App launcher' },
  { group: 'Launch', keys: ['Meta', 'Enter'], action: 'Terminal' },
  { group: 'Launch', keys: ['Meta', 'U'], action: 'Nexus settings' },
  { group: 'Launch', keys: ['Meta', 'W'], action: 'Firefox' },
  { group: 'Launch', keys: ['Meta', 'C'], action: 'Code' },
  { group: 'Windows', keys: ['Meta', 'Tab'], action: 'Overview' },
  { group: 'Windows', keys: ['Alt', 'Tab'], action: 'Window switcher' },
  { group: 'Windows', keys: ['Meta', 'Q'], action: 'Close window' },
  { group: 'Windows', keys: ['Meta', '↑↓←→'], action: 'Focus a window' },
  { group: 'Windows', keys: ['Meta', 'Shift', '↑↓←→'], action: 'Move a window' },
  { group: 'Windows', keys: ['Meta', '1-0'], action: 'Switch workspace' },
  { group: 'Panels', keys: ['Meta', 'B'], action: 'Notification sidebar' },
  { group: 'Panels', keys: ['Meta', 'V'], action: 'Clipboard history' },
  { group: 'Panels', keys: ['Meta', 'Shift', 'V'], action: 'Emoji selector' },
  { group: 'Desktop', keys: ['Meta', 'L'], action: 'Lock screen' },
  { group: 'Desktop', keys: ['Ctrl', 'Alt', 'Delete'], action: 'Session menu' },
  { group: 'Desktop', keys: ['Meta', 'Ctrl', 'T'], action: 'Wallpaper switcher' },
  { group: 'Desktop', keys: ['Meta', 'X'], action: 'Next wallpaper' },
  { group: 'Desktop', keys: ['Meta', 'Shift', 'X'], action: 'Random wallpaper' },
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
    body: 'One settings app for appearance, panels, displays, network, updates and plugins. Changes apply while you type.',
    span: 'wide',
  },
  {
    id: 'dashboard',
    icon: 'dashboard',
    title: 'Dashboard',
    body: 'Calendar, weather, media, system and notes as tabs on one glass surface that reflows around your wallpaper.',
    span: 'normal',
  },
  {
    id: 'schemes',
    icon: 'palette',
    title: 'Adaptive schemes',
    body: 'Every window on the desktop takes its colors from the same wallpaper.',
    span: 'wide',
  },
  {
    id: 'launcher',
    icon: 'apps',
    title: 'Launcher',
    body: 'App search, file results and a bare > command mode, all in one morphing surface.',
    span: 'normal',
  },
  {
    id: 'overview',
    icon: 'grid_view',
    title: 'Overview',
    body: 'A workspace switcher with live window thumbnails, plus timers and desktop widgets you edit in place.',
    span: 'wide',
  },
  {
    id: 'lock-screen',
    icon: 'lock',
    title: 'Lock screen',
    body: 'A Plasma 6 shell of its own, with fingerprint unlock and the same scheme as the desktop.',
    span: 'normal',
  },
  {
    id: 'bar',
    icon: 'view_week',
    title: 'Bar and dock',
    body: 'Workspaces, tray, media controls, weather, clock and power menu, with a dock that magnifies on hover.',
    span: 'normal',
  },
  {
    id: 'sidebar',
    icon: 'notifications',
    title: 'Sidebar',
    body: 'Notification center, on-screen display and clipboard history in one edge panel.',
    span: 'normal',
  },
  {
    id: 'plugins',
    icon: 'extension',
    title: 'Plugins',
    body: 'Browse the store or load one you built yourself. Widgets, panels and behaviors drop in without a restart.',
    span: 'normal',
  },
  {
    id: 'tiling',
    icon: 'view_quilt',
    title: 'Krohnkite',
    body: 'Dynamic tiling from a KWin script bundled with the desktop, configured in Nexus instead of a separate settings module.',
    span: 'normal',
  },
  {
    id: 'kwin',
    icon: 'window',
    title: 'KWin integration',
    body: 'Blur behind panels, global shortcuts, window rules and special workspaces, all wired through KWin.',
    span: 'wide',
  },
];
