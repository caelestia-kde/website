export const site = {
  name: 'Caelestia',
  port: 'KDE Plasma 6',
  title: 'Caelestia · a fluid, morphing interface for your Linux desktop',
  description:
    'Caelestia is a Quickshell desktop for KDE Plasma 6 on Wayland. The bar, dashboard, launcher and settings take their colors from your wallpaper.',
  version: 'KDE port',
};

// What is actually running upstream, so the dateline on the page is a fact and
// not a flourish. Bump these two when a release lands.
export const release = {
  version: '2.8.0',
  date: '2026-12-08',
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
  whatsnew: 'https://github.com/caelestia-kde/caelestia/blob/main/shell/modules/whatsnew/Entries.qml',
};

// The installer is fetched over TLS only, and the redirect chain cannot drop
// to http: --proto pins every hop, --tlsv1.2 refuses an old floor.
export const installCommand =
  "curl -fsSL --proto '=https' --tlsv1.2 https://raw.githubusercontent.com/caelestia-kde/caelestia/main/install.sh | sh";

export const navItems = [
  { href: '/features', label: 'Features' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/changelog', label: 'Changelog' },
];

// Mirrors shell/modules/whatsnew/Entries.qml, title and description verbatim.
// The site should never describe a release the shell is not announcing.
export const changes = [
  {
    id: 'bar_rearrange',
    icon: 'widgets',
    title: 'A Bar You Can Rearrange',
    body: 'Drag bar components from the library onto the bar, move them between zones, or drop one back to remove it.',
  },
  {
    id: 'clipboard_panel',
    icon: 'content_paste',
    title: 'Clipboard on Meta+V',
    body: 'Meta+V or the status pill opens clipboard history in its own panel, with search, pinned entries, and a clear button.',
  },
  {
    id: 'desktop_visualizers',
    icon: 'album',
    title: 'Music on the Wallpaper',
    body: 'Circular bars, a spinning vinyl record, or snowfall that reacts to music can sit on the wallpaper or a desktop widget.',
  },
  {
    id: 'lockscreen_transitions',
    icon: 'lock',
    title: 'A Lock Screen That Moves',
    body: 'The password pill scales and fades in, then the side cards follow, instead of the screen cutting to black.',
  },
  {
    id: 'session_media_sleep',
    icon: 'power_settings_new',
    title: 'Session Menu You Can Edit',
    body: 'Reorder the session entries, add your own command with a label and icon, or put an image or video in the menu.',
  },
  {
    id: 'launcher_drag_reorder',
    icon: 'drag_indicator',
    title: 'Drag Pinned Apps Into Place',
    body: 'Pick up a pinned app in the launcher grid, drag it where you want, and the new order sticks.',
  },
  {
    id: 'krunner_search',
    icon: 'search',
    title: 'KRunner in the Launcher',
    body: 'Files, places, web shortcuts, and unit conversions from KRunner appear in the launcher list as you type.',
  },
  {
    id: 'wallpaper_modes',
    icon: 'wallpaper',
    title: 'A Wallpaper for Each Screen',
    body: 'Share one wallpaper, span it across monitors, or set each screen separately. Quickshell engine only.',
  },
];

// The bar is assembled from named entries in shell.json. This is the subset the
// builder offers, with the icon each one draws in the shell.
export const barZones = [
  { id: 'left', label: 'Left' },
  { id: 'center', label: 'Center' },
  { id: 'right', label: 'Right' },
];

export const barLibrary = [
  { id: 'logo', label: 'Logo', icon: 'flare', zone: 'left' },
  { id: 'workspaces', label: 'Workspaces', icon: 'space_dashboard', zone: 'left' },
  { id: 'greeter', label: 'Greeter', icon: 'waving_hand', zone: 'left' },
  { id: 'dock', label: 'Dock', icon: 'call_to_action', zone: 'center' },
  { id: 'media', label: 'Media', icon: 'music_note', zone: 'center' },
  { id: 'clock', label: 'Clock', icon: 'schedule', zone: 'center' },
  { id: 'weather', label: 'Weather', icon: 'partly_cloudy_day', zone: 'center' },
  { id: 'notes', label: 'Notes', icon: 'sticky_note_2', zone: 'center' },
  { id: 'shortcuts', label: 'Shortcuts', icon: 'keyboard', zone: 'center' },
  { id: 'performance', label: 'Performance', icon: 'monitoring', zone: 'center' },
  { id: 'tray', label: 'System tray', icon: 'apps', zone: 'right' },
  { id: 'updateIndicator', label: 'Updates', icon: 'system_update', zone: 'right' },
  { id: 'keepawake', label: 'Keep awake', icon: 'local_cafe', zone: 'right' },
  { id: 'screencapture', label: 'Screen capture', icon: 'photo_camera', zone: 'right' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications', zone: 'right' },
  { id: 'showDesktop', label: 'Show desktop', icon: 'desktop_windows', zone: 'right' },
  { id: 'wallpaperDepth', label: 'Wallpaper depth', icon: 'layers', zone: 'right' },
  { id: 'power', label: 'Power', icon: 'power_settings_new', zone: 'right' },
];

export const barDefaults = {
  left: ['logo', 'workspaces', 'greeter'],
  center: ['dock', 'media', 'clock', 'weather'],
  right: ['tray', 'notifications', 'power'],
};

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
