# ORBIT — Design System & Development Specification

> Explore beyond folders.

**Product:** Next-generation macOS File Explorer  
**Release target:** 2027  
**Platform:** macOS — Local Web Application  
**Design version:** 1.0  
**Theme:** Futuristic Dark, Spatial, Glassmorphism  
**Design philosophy:** Minimalist complexity, intelligent visualization and fluid interaction.

---

## 1. Product Vision

ORBIT is a next-generation file management application that transforms traditional hierarchical file navigation into an intelligent, interactive and visually immersive experience.

### Core design principles

- Spatial navigation instead of exclusively hierarchical navigation.
- Data visualization as a first-class feature.
- Developer-friendly filesystem management.
- Fluid and meaningful animations.
- Premium native macOS-inspired experience.
- Information-rich interfaces without unnecessary clutter.
- Local-first architecture.
- Privacy by design.
- High-performance filesystem operations.
- Keyboard-first navigation.
- Progressive disclosure of complex information.
- Consistent and predictable interactions.

---

## 2. Brand Identity

| Property | Value |
|---|---|
| Application name | ORBIT |
| Tagline | Explore beyond folders |
| Brand personality | Intelligent, futuristic, premium |
| Design style | Spatial computing meets macOS |
| Primary theme | Obsidian Dark |
| Logo concept | Glowing planetary orbit |
| Icon style | Rounded outlined icons |
| Visual inspiration | Space, constellations, neural networks |

### Visual identity

- Dark graphite surfaces.
- Subtle purple and blue gradients.
- Luminous selection states.
- Floating contextual panels.
- Translucent glass surfaces.
- Orbital graph connections.
- Soft shadows and depth.
- Minimal use of decorative elements.

---

## 3. Color System

### 3.1 Foundation colors

| Token | Hex | Usage |
|---|---|---|
| `--color-background` | `#0B0E14` | Main application background |
| `--color-sidebar` | `#0E121B` | Sidebar background |
| `--color-surface` | `#111620` | Primary panels |
| `--color-surface-raised` | `#171D29` | Elevated surfaces |
| `--color-surface-hover` | `#1E2635` | Hover states |
| `--color-surface-active` | `#252D42` | Active surfaces |
| `--color-surface-overlay` | `#111827` | Floating overlays |
| `--color-input` | `#0D1119` | Input backgrounds |
| `--color-border` | `#252D3B` | Default borders |
| `--color-border-strong` | `#394358` | Emphasized borders |
| `--color-divider` | `#202735` | Section separators |

### 3.2 Brand and accent colors

| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#8B9AFF` | Primary brand color |
| `--color-primary-hover` | `#A4AFFF` | Primary hover |
| `--color-primary-active` | `#7584ED` | Pressed state |
| `--color-secondary` | `#B18CFF` | Secondary accent |
| `--color-accent` | `#5EEAD4` | Interactive visualizations |
| `--color-blue` | `#60A5FA` | Files and folders |
| `--color-violet` | `#8B5CF6` | Spatial navigation |
| `--color-pink` | `#F472B6` | Media and creative assets |
| `--color-cyan` | `#22D3EE` | Live activity |
| `--color-amber` | `#FFB86B` | Archives and warnings |

### 3.3 Text colors

| Token | Hex | Usage |
|---|---|---|
| `--text-primary` | `#F1F5F9` | Primary content |
| `--text-secondary` | `#CBD5E1` | Secondary content |
| `--text-tertiary` | `#94A3B8` | Metadata |
| `--text-muted` | `#8290A6` | Low-emphasis content |
| `--text-disabled` | `#526078` | Disabled controls |
| `--text-inverse` | `#0B0E14` | Text on bright surfaces |
| `--text-link` | `#A4AFFF` | Links |

### 3.4 Semantic colors

| State | Color | Background |
|---|---|---|
| Success | `#34D399` | `#34D39914` |
| Warning | `#FBBF24` | `#FBBF2414` |
| Error | `#FB7185` | `#FB718514` |
| Information | `#60A5FA` | `#60A5FA14` |
| Processing | `#A78BFA` | `#A78BFA14` |
| Offline | `#94A3B8` | `#94A3B814` |

### 3.5 File-type colors

| File category | Color |
|---|---|
| Folders | `#60A5FA` |
| Documents | `#CBD5E1` |
| Source code | `#2DD4BF` |
| Images | `#C084FC` |
| Videos | `#F472B6` |
| Audio | `#818CF8` |
| Archives | `#FBBF24` |
| Applications | `#38BDF8` |
| Databases | `#F97316` |
| System files | `#94A3B8` |
| Configuration files | `#A3E635` |
| Executables | `#FB7185` |
| Hidden files | `#64748B` |
| Temporary files | `#D97706` |
| Unknown files | `#9CA3AF` |

### 3.6 Graph and chart palette

Use the following categorical color sequence:

- `#60A5FA`
- `#A78BFA`
- `#2DD4BF`
- `#FBBF24`
- `#F472B6`
- `#FB923C`
- `#22D3EE`
- `#A3E635`
- `#94A3B8`

Never communicate critical information using color alone.

---

## 4. Gradient System

### Primary gradient

```css
linear-gradient(
  135deg,
  #6366F1 0%,
  #8B5CF6 50%,
  #A78BFA 100%
);
```

### Selected file gradient

```css
linear-gradient(
  90deg,
  rgba(99, 102, 241, 0.25),
  rgba(139, 92, 246, 0.10)
);
```

### Orbital glow

```css
radial-gradient(
  circle,
  rgba(139, 92, 246, 0.35) 0%,
  rgba(99, 102, 241, 0.10) 45%,
  transparent 75%
);
```

### Glass panel gradient

```css
linear-gradient(
  145deg,
  rgba(255, 255, 255, 0.06),
  rgba(255, 255, 255, 0.01)
);
```

---

## 5. Typography System

### 5.1 Font families

| Purpose | Font |
|---|---|
| Primary interface | Geist |
| Alternative interface | Inter |
| macOS native fallback | SF Pro / system font |
| Code and terminal | JetBrains Mono |
| File paths | JetBrains Mono |
| Numeric data | Geist with tabular numbers |
| Branding | Space Grotesk |

```css
--font-sans:
  "Geist", "Inter", -apple-system,
  BlinkMacSystemFont, "Segoe UI", sans-serif;

--font-mono:
  "JetBrains Mono", "SF Mono",
  Menlo, Consolas, monospace;

--font-display:
  "Space Grotesk", "Geist", sans-serif;
```

### 5.2 Typography scale

| Token | Size | Line height | Weight | Usage |
|---|---:|---:|---:|---|
| Display | 40px | 48px | 700 | Landing dashboard |
| H1 | 28px | 36px | 650 | Page headings |
| H2 | 22px | 30px | 600 | Major sections |
| H3 | 18px | 26px | 600 | Panel headings |
| H4 | 16px | 24px | 600 | Card headings |
| Body large | 15px | 24px | 400 | Descriptions |
| Body | 14px | 20px | 400 | General interface |
| Body small | 13px | 18px | 400 | File table |
| Label | 12px | 16px | 500 | Controls and labels |
| Caption | 11px | 16px | 400 | Metadata |
| Micro | 10px | 14px | 500 | Graph annotations |

### 5.3 Font weights

- Regular: `400`
- Medium: `500`
- Semibold: `600`
- Bold: `700`

### 5.4 Typography rules

- Use sentence case for navigation and buttons.
- Avoid uppercase text except branding and small section labels.
- Use monospace for filesystem paths, extensions, hashes and terminal output.
- Use tabular numbers for file sizes, percentages and storage statistics.
- Truncate long filenames with ellipsis while preserving access to their complete names.
- Use tooltips for truncated content.
- Avoid excessively small text in interactive controls.

```css
.numeric {
  font-variant-numeric: tabular-nums;
}

.file-path {
  font-family: var(--font-mono);
  font-size: 12px;
}

.brand {
  font-family: var(--font-display);
  font-weight: 700;
  letter-spacing: 0.12em;
}
```

---

## 6. Spacing System

Use a 4px base spacing system.

| Token | Value |
|---|---:|
| `space-0` | 0px |
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 20px |
| `space-6` | 24px |
| `space-8` | 32px |
| `space-10` | 40px |
| `space-12` | 48px |
| `space-16` | 64px |
| `space-20` | 80px |

### Component spacing

| Component | Padding |
|---|---|
| Sidebar item | 8px 12px |
| File table row | 8px 12px |
| Button | 8px 16px |
| Icon button | 8px |
| Card | 16px |
| Inspector panel | 16px |
| Modal | 24px |
| Command palette | 12px |
| Tooltip | 6px 10px |
| Application container | 12px |

---

## 7. Border Radius System

| Token | Value | Usage |
|---|---:|---|
| `radius-xs` | 4px | Small indicators |
| `radius-sm` | 6px | Tags and badges |
| `radius-md` | 8px | Inputs and buttons |
| `radius-lg` | 12px | Cards and panels |
| `radius-xl` | 16px | Modals |
| `radius-2xl` | 20px | Floating interfaces |
| `radius-3xl` | 24px | Feature containers |
| `radius-full` | 9999px | Circular nodes |

---

## 8. Elevation, Shadows and Glassmorphism

```css
--shadow-sm:
  0 2px 8px rgba(0, 0, 0, 0.20);

--shadow-md:
  0 8px 24px rgba(0, 0, 0, 0.30);

--shadow-lg:
  0 16px 48px rgba(0, 0, 0, 0.40);

--shadow-glow-primary:
  0 0 20px rgba(139, 154, 255, 0.25);

--shadow-glow-violet:
  0 0 32px rgba(139, 92, 246, 0.30);

--shadow-glow-mint:
  0 0 16px rgba(94, 234, 212, 0.20);
```

### Glass panel

```css
.glass-panel {
  background: rgba(17, 22, 32, 0.82);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  box-shadow: var(--shadow-md);
}
```

Reserve expensive blur and glow effects for a limited number of visible surfaces.

---

## 9. Application Layout

### 9.1 Main application shell

```text
┌──────────────────────────────────────────────────────────────┐
│  Logo       Workspace Tabs         Global Search    Settings │
├────────────┬───────────────────────────────┬─────────────────┤
│            │ Navigation / Breadcrumb       │                 │
│ Sidebar    ├───────────────────────────────┤ Inspector       │
│            │                               │                 │
│ Favorites  │ Spatial Graph / File Canvas   │ File Details    │
│            │                               │                 │
│ Workspaces │                               │ Storage Chart   │
│            ├───────────────────────────────┤                 │
│ Devices    │ Filters / View Controls       │ Activity Graph  │
│            ├───────────────────────────────┤                 │
│ Storage    │ File Table / File Grid        │ Quick Actions   │
│            │                               │                 │
├────────────┴───────────────────────────────┴─────────────────┤
│ Scan Status       Selected Items       Disk Storage          │
└──────────────────────────────────────────────────────────────┘
```

### 9.2 Layout dimensions

| Component | Default | Minimum | Maximum |
|---|---:|---:|---:|
| Sidebar | 248px | 64px | 340px |
| Inspector | 360px | 280px | 480px |
| Top tab bar | 48px | 48px | 48px |
| Navigation toolbar | 48px | 44px | 56px |
| Status bar | 32px | 28px | 36px |
| File table row | 36px | 28px | 48px |
| Graph canvas | Flexible | 260px | Flexible |

### 9.3 Layout behavior

- Resizable sidebar.
- Resizable inspector.
- Resizable graph and file table.
- Collapsible panels.
- Full-screen graph mode.
- Full-screen file preview.
- Persistent workspace layouts.
- Multiple independent tabs.
- Split-view browsing.
- Drag-and-drop panel arrangement where useful.

### 9.4 Responsive breakpoints

| Viewport | Behavior |
|---|---|
| 1920px and above | Expanded three-panel workspace |
| 1440–1919px | Standard three-panel workspace |
| 1280–1439px | Compact inspector |
| 1024–1279px | Inspector becomes an overlay |
| 768–1023px | Collapsible sidebar |
| Below 768px | Simplified file browsing |

Primary optimization target: desktop displays and MacBooks.

---

## 10. Iconography

### Recommended icon libraries

- Lucide Icons — primary interface.
- Material Symbols — optional supplementary icons.
- Custom SVG icons — branded folders and spatial nodes.
- File-specific icons — programming languages and extensions.

### Icon specifications

| Context | Size |
|---|---:|
| Navigation icon | 20px |
| Toolbar icon | 18px |
| Table file icon | 20px |
| Inline icon | 14px |
| Graph node icon | 32–48px |
| Empty-state icon | 64px |
| Grid file icon | 48–80px |

```css
--icon-stroke-width: 1.75;
```

### Icon rules

- Rounded line caps.
- Consistent stroke widths.
- Filled icons primarily for file representations.
- Use semantic colors for file types.
- Avoid unnecessary icon animations.

---

## 11. Component Design System

### 11.1 Buttons

#### Variants

- Primary.
- Secondary.
- Ghost.
- Outline.
- Destructive.
- Icon-only.
- Split button.

#### States

- Default.
- Hover.
- Focus-visible.
- Pressed.
- Loading.
- Disabled.

| Property | Value |
|---|---|
| Default height | 36px |
| Large height | 44px |
| Small height | 28px |
| Border radius | 8px |
| Font size | 13px |
| Font weight | 500 |
| Transition | 150ms |

### 11.2 Sidebar navigation

Navigation structure:

```text
ORBIT

WORKSPACE
├── Home
├── Explorer
├── Constellation
├── Storage Intelligence
├── Timeline
├── Smart Collections
└── Workspaces

FAVORITES
├── Desktop
├── Documents
├── Downloads
├── Projects
└── Development

DEVICES
├── Macintosh HD
├── External SSD
├── Network Locations
└── Mounted Volumes

SYSTEM
├── Trash
├── Background Operations
└── Settings
```

Active navigation items use:

- Subtle violet gradient.
- Primary-colored border or indicator.
- Bright foreground.
- Shared animated selection indicator.

### 11.3 File table

Columns:

- Selection checkbox.
- File icon.
- Filename.
- File extension.
- Size.
- Date created.
- Date modified.
- Last accessed, where available.
- Tags.
- Permissions.
- Git status.
- Activity.
- Actions.

Required interactions:

- Column sorting.
- Column resizing.
- Column reordering.
- Multi-selection.
- Keyboard selection.
- Virtualized rows.
- Context menus.
- Inline renaming.
- Drag-and-drop.
- Sticky headers.
- Adjustable information density.

### 11.4 File cards

Each card may contain:

- File icon or thumbnail.
- Filename.
- Size.
- File type.
- Modified date.
- Quick actions.
- Selection indicator.

Grid sizes:

- Compact: 96px.
- Standard: 144px.
- Large: 200px.
- Gallery: 280px.

### 11.5 Inspector panel

Tabs:

```text
Overview | Content | Activity | Permissions
```

Overview includes:

- File preview.
- File name.
- Absolute path.
- Logical size.
- Allocated disk size.
- MIME type.
- Created date.
- Modified date.
- File permissions.
- Owner and group.
- Tags.
- Extended attributes.
- Storage breakdown.
- Quick actions.

### 11.6 Context menu

Actions:

- Open.
- Open with.
- Quick look.
- Reveal in Finder.
- Copy.
- Cut.
- Paste.
- Duplicate.
- Rename.
- Copy absolute path.
- Copy relative path.
- Open in terminal.
- Open in VS Code.
- Calculate checksum.
- Analyze storage.
- Add to collection.
- Compress.
- Move to Trash.
- Delete permanently.

Hide actions that are unavailable for the current selection.

### 11.7 Command palette

Shortcut: `⌘ K`

Capabilities:

- Search files and folders.
- Execute application commands.
- Navigate to a directory.
- Switch workspace.
- Find large files.
- Search file contents.
- Apply filters.
- Access recent files.
- Open developer tools.
- Run storage analysis.

Suggested command prefixes:

| Prefix | Purpose |
|---|---|
| `>` | Execute command |
| `/` | Navigate to path |
| `@` | Search tags |
| `#` | Search collections |
| `?` | Search application help |

---

## 12. File Constellation — Signature Feature

The File Constellation is ORBIT's primary visual differentiator.

Instead of relying entirely on nested directories, users can explore the filesystem through interactive spatial graphs.

### 12.1 Graph modes

- Orbital layout.
- Radial tree.
- Force-directed graph.
- Hierarchical graph.
- Relationship graph.
- Storage-weighted graph.
- Activity-weighted graph.
- Project dependency graph.

### 12.2 Node anatomy

Each node contains:

- File or folder icon.
- Name.
- File size.
- Selection state.
- Expand/collapse indicator.
- Optional child count.
- Optional activity indicator.

### 12.3 Visual mapping

| Property | Meaning |
|---|---|
| Node size | File or directory size |
| Node color | File category |
| Connection | Verified relationship |
| Border glow | Selected node |
| Pulse | Recent filesystem activity |
| Opacity | Filter relevance |
| Ring | Expandable folder |
| Dashed connection | Optional inferred relationship |

Use logarithmic scaling for file sizes to prevent large directories from making smaller nodes invisible.

### 12.4 Graph interactions

- Pan canvas.
- Zoom in and out.
- Fit graph to viewport.
- Expand folders.
- Collapse branches.
- Drag and reposition nodes.
- Pin nodes.
- Multi-select nodes.
- Open nodes using double-click.
- Navigate into folders.
- Filter by file type.
- Filter by file size.
- Focus on selected branches.
- Show path from root to selected file.
- Synchronize selection with file table.
- Display minimap.
- Save graph arrangement.

### 12.5 Graph appearance

```css
--graph-background: #0B1019;
--graph-grid-color: #263247;
--graph-grid-size: 24px;

--graph-edge-default: #526078;
--graph-edge-active: #8B9AFF;
--graph-edge-width: 1.5px;

--graph-node-background: #171D29;
--graph-node-border: #394358;
--graph-node-radius: 12px;
--graph-node-selected: #8B9AFF;
```

### 12.6 Graph performance

- Lazy-load directory children.
- Use semantic zoom.
- Cluster large directory structures.
- Render only relevant nodes.
- Run expensive layout calculations in workers.
- Prefer Canvas or WebGL for extremely large graphs.
- Avoid rendering the complete filesystem simultaneously.

---

## 13. Storage Intelligence Dashboard

### Dashboard metrics

- Total disk capacity.
- Used space.
- Available space.
- Logical file size.
- Allocated disk space.
- Potentially reclaimable space.
- Number of files.
- Number of directories.
- Largest directories.
- Duplicate file candidates.
- Storage growth.
- Hidden file usage.
- Developer cache usage.

### Visualization types

| Visualization | Purpose |
|---|---|
| Donut chart | Storage distribution |
| Sunburst chart | Nested directory hierarchy |
| Treemap | Relative file and folder size |
| Area chart | Historical storage growth |
| Bar chart | Largest directories |
| Heatmap | Filesystem activity |
| Sankey diagram | Recorded file movement |
| Network graph | File relationships |
| Calendar heatmap | Daily modifications |
| Scatter plot | File age versus size |

### Chart design rules

- Rounded chart edges where appropriate.
- Minimal axis lines.
- Subtle grid lines.
- Animated initial reveal.
- Interactive tooltips.
- Click-to-filter functionality.
- Drill-down navigation.
- Synchronized chart and explorer selections.
- Accessible tabular alternatives.

Historical charts must use previously collected snapshots or recorded events. Do not fabricate historical filesystem activity.

---

## 14. Animation and Motion System

### 14.1 Motion tokens

| Token | Duration |
|---|---:|
| Instant | 0ms |
| Micro | 80ms |
| Fast | 150ms |
| Normal | 220ms |
| Moderate | 300ms |
| Slow | 450ms |
| Dramatic | 600ms |
| Graph transition | 800ms |

### 14.2 Easing curves

```css
--ease-standard:
  cubic-bezier(0.2, 0, 0, 1);

--ease-enter:
  cubic-bezier(0, 0, 0.2, 1);

--ease-exit:
  cubic-bezier(0.4, 0, 1, 1);

--ease-emphasized:
  cubic-bezier(0.16, 1, 0.3, 1);

--ease-spring:
  cubic-bezier(0.34, 1.56, 0.64, 1);
```

### 14.3 Animation catalogue

| Interaction | Animation | Duration |
|---|---|---:|
| Button hover | Background and glow | 150ms |
| Button press | Scale to 0.97 | 80ms |
| File selection | Gradient fade | 150ms |
| Folder opening | Shared layout transition | 300ms |
| Sidebar collapse | Width transition | 220ms |
| Inspector opening | Slide and fade | 250ms |
| Command palette | Scale and fade | 180ms |
| Graph node expansion | Radial spring | 450ms |
| Graph connection | Stroke reveal | 350ms |
| Graph drill-down | Camera zoom | 500ms |
| Chart update | Value interpolation | 350ms |
| File preview | Shared element transition | 300ms |
| Toast notification | Slide and fade | 220ms |
| Modal opening | Scale 0.96 to 1 | 220ms |
| Drag-and-drop | Spring movement | 250ms |
| Storage scan | Progress visualization | Progress-driven |
| File transfer | Progress indicator | Progress-driven |
| File modification | Brief node pulse | 600ms |
| Theme switching | Color interpolation | 250ms |

### 14.4 Motion principles

- Every animation must have a purpose.
- Avoid blocking filesystem interactions during animations.
- Prefer transform and opacity animations.
- Avoid continuous animations across all graph nodes.
- Suspend animations when the application is hidden.
- Respect `prefers-reduced-motion`.
- Do not impose artificial delays on file operations.

---

## 15. Unique Feature Concepts

### 15.1 File Galaxy

A zoomable spatial overview where:

- Disks become galaxies.
- Major directories become solar systems.
- Subdirectories become planets.
- Files become smaller orbital nodes.

This is an optional exploratory visualization, not a replacement for conventional browsing.

### 15.2 Storage X-Ray

Reveal storage consumption across:

- Hidden files.
- Application caches.
- Build artifacts.
- Package dependencies.
- Docker data.
- Virtual machines.
- Development environments.
- Temporary files.
- Large forgotten downloads.

Display estimated reclaimable storage with confidence levels and deletion safety information.

### 15.3 Time Machine View

A visual filesystem history based on collected events and snapshots.

Users can:

- Browse previous directory states.
- View newly created files.
- View modified files.
- Compare filesystem snapshots.
- Identify storage growth.
- Locate recorded deletion events.
- Restore files when backup content actually exists.

Metadata history alone cannot restore deleted file contents.

### 15.4 Semantic File Search

Natural language queries:

```text
Find PDFs larger than 50 MB.

Show React projects I modified this week.

Find videos I haven't opened recently.

Find duplicate images in Downloads.

Show folders containing package.json.

Find old node_modules directories.

Show screenshots from last month.
```

### 15.5 Smart Collections

Dynamic virtual folders based on rules.

Examples:

- Recently modified.
- Large files.
- Duplicate candidates.
- Unused downloads.
- React projects.
- Python projects.
- Git repositories.
- Screenshots.
- Temporary files.
- Documents without tags.

### 15.6 Developer Mode

Developer-focused filesystem insights:

- Git repository detection.
- Branch and working-tree status.
- `package.json` detection.
- Dependency size analysis.
- `node_modules` visualization.
- Python virtual environments.
- Docker-related storage.
- Build artifacts.
- Project language distribution.
- Open in IDE.
- Open terminal at path.
- Environment file detection.
- File checksum generation.

Never expose environment-variable secrets in previews or external AI requests.

### 15.7 Focus Mode

Temporarily hide unrelated folders and graph branches while working inside a project.

### 15.8 Workspace Profiles

Saved combinations of:

- Open tabs.
- Selected directories.
- Filters.
- Graph arrangement.
- Panel visibility.
- Sidebar width.
- Inspector width.
- View preferences.

Example profiles:

- Development.
- Personal.
- Research.
- Documents.
- Storage cleanup.

---

## 16. Screen Catalogue

The application should provide the following independently designed screens.

| Screen | Purpose |
|---|---|
| Onboarding | Configure filesystem access |
| Home dashboard | Overview and recent activity |
| File Explorer | Traditional file management |
| File Constellation | Spatial navigation |
| File Galaxy | Exploratory filesystem visualization |
| Storage Intelligence | Disk analysis |
| Storage X-Ray | Cleanup recommendations |
| Timeline | Historical activity |
| Smart Collections | Rule-based virtual directories |
| Search | Advanced file discovery |
| Duplicate Finder | Duplicate analysis |
| Developer Workspace | Project management |
| File Preview | Content inspection |
| Transfer Center | Background file operations |
| Trash | Deleted file management |
| Settings | Application configuration |
| Keyboard Shortcuts | Shortcut reference |
| Permission Manager | Filesystem access information |

---

## 17. Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `⌘ K` | Command palette |
| `⌘ F` | Search |
| `⌘ T` | New tab |
| `⌘ W` | Close tab |
| `⌘ N` | New workspace window |
| `⌘ ⇧ N` | New folder |
| `⌘ L` | Focus location path |
| `⌘ C` | Copy |
| `⌘ V` | Paste |
| `⌘ ⌥ V` | Move copied files |
| `⌘ A` | Select all |
| `⌘ D` | Duplicate |
| `⌘ Delete` | Move to Trash |
| `⌘ Z` | Undo supported operation |
| `⌘ 1` | File list |
| `⌘ 2` | Grid view |
| `⌘ 3` | Constellation |
| `⌘ 4` | Storage view |
| `⌘ I` | File information |
| `⌘ ⇧ .` | Toggle hidden files |
| `Space` | Quick preview |
| `Escape` | Close overlay |
| `Return` | Rename selected file |
| `⌘ O` | Open selected file |
| `⌘ ↑` | Parent directory |
| `⌘ ↓` | Open selected item |

Shortcuts intercepted by the browser may require alternatives or a desktop application shell.

---

## 18. Accessibility

Target WCAG 2.2 AA.

### Requirements

- Minimum 4.5:1 contrast for normal text.
- Minimum 3:1 contrast for large text and applicable UI boundaries.
- Full keyboard navigation.
- Visible keyboard focus.
- Screen-reader-compatible components.
- Semantic HTML.
- Accessible modal focus management.
- Reduced-motion support.
- High-contrast theme.
- Color-independent status indicators.
- Accessible alternatives to canvas visualizations.
- Adjustable font size.
- Minimum 24px interactive target size where applicable.
- Non-drag alternatives for drag-and-drop actions.

```css
:focus-visible {
  outline: 2px solid #A4AFFF;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 19. Complete CSS Design Tokens

```css
:root {
  color-scheme: dark;

  /* Fonts */
  --font-sans: "Geist", "Inter", -apple-system,
    BlinkMacSystemFont, sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono",
    Menlo, monospace;
  --font-display: "Space Grotesk", "Geist", sans-serif;

  /* Foundation */
  --background: #0B0E14;
  --sidebar: #0E121B;
  --surface: #111620;
  --surface-raised: #171D29;
  --surface-hover: #1E2635;
  --surface-active: #252D42;
  --surface-overlay: #111827;
  --input: #0D1119;

  /* Borders */
  --border: #252D3B;
  --border-strong: #394358;
  --divider: #202735;

  /* Brand */
  --primary: #8B9AFF;
  --primary-hover: #A4AFFF;
  --primary-active: #7584ED;
  --secondary: #B18CFF;
  --accent: #5EEAD4;
  --primary-foreground: #0B0E14;

  /* Text */
  --foreground: #F1F5F9;
  --text-secondary: #CBD5E1;
  --text-tertiary: #94A3B8;
  --muted-foreground: #8290A6;
  --disabled-foreground: #526078;

  /* Semantic */
  --success: #34D399;
  --warning: #FBBF24;
  --destructive: #FB7185;
  --info: #60A5FA;
  --processing: #A78BFA;

  /* File types */
  --file-folder: #60A5FA;
  --file-document: #CBD5E1;
  --file-code: #2DD4BF;
  --file-image: #C084FC;
  --file-video: #F472B6;
  --file-audio: #818CF8;
  --file-archive: #FBBF24;
  --file-database: #F97316;
  --file-system: #94A3B8;
  --file-config: #A3E635;
  --file-executable: #FB7185;

  /* Charts */
  --chart-1: #60A5FA;
  --chart-2: #A78BFA;
  --chart-3: #2DD4BF;
  --chart-4: #FBBF24;
  --chart-5: #F472B6;
  --chart-6: #FB923C;
  --chart-7: #22D3EE;
  --chart-8: #A3E635;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;

  /* Radius */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 20px;
  --radius-full: 9999px;

  /* Layout */
  --sidebar-width: 248px;
  --sidebar-collapsed-width: 64px;
  --inspector-width: 360px;
  --titlebar-height: 48px;
  --toolbar-height: 48px;
  --statusbar-height: 32px;
  --table-row-height: 36px;

  /* Motion */
  --duration-fast: 150ms;
  --duration-normal: 220ms;
  --duration-slow: 450ms;

  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasized: cubic-bezier(0.16, 1, 0.3, 1);

  /* Elevation */
  --shadow-sm: 0 2px 8px #00000033;
  --shadow-md: 0 8px 24px #0000004D;
  --shadow-lg: 0 16px 48px #00000066;

  --glow-primary: 0 0 20px #8B9AFF40;
  --glow-violet: 0 0 32px #8B5CF64D;

  /* Stacking */
  --z-base: 0;
  --z-sticky: 10;
  --z-toolbar: 20;
  --z-dropdown: 40;
  --z-overlay: 50;
  --z-modal: 60;
  --z-command-palette: 70;
  --z-toast: 80;
  --z-tooltip: 90;
}
```

---

## 20. Recommended Technology Stack

### Frontend

| Technology | Responsibility |
|---|---|
| React | Component architecture |
| TypeScript | Type safety |
| Vite | Frontend build tooling |
| Tailwind CSS | Utility styling |
| shadcn/ui | Component foundations |
| Radix UI | Accessible primitives |
| Zustand | UI and workspace state |
| TanStack Query | Server-state management |
| TanStack Table | File table |
| TanStack Virtual | Large-list virtualization |
| React Hook Form | Forms |
| Zod | Runtime validation |
| Motion | UI animations |
| Lucide React | Iconography |

### Visualization

| Technology | Responsibility |
|---|---|
| React Flow / XYFlow | Interactive file graph |
| D3.js | Graph layouts and custom visualizations |
| Apache ECharts | Storage charts and heatmaps |
| ELK.js | Hierarchical graph layouts |
| Sigma.js | Large network visualizations, if required |

Start with React Flow and ECharts. Introduce additional visualization engines only when their capabilities are necessary.

### Local backend

| Technology | Responsibility |
|---|---|
| Node.js | Local filesystem service |
| Fastify | Local REST API |
| Node.js `fs/promises` | Filesystem operations |
| WebSocket | Live operation updates |
| Chokidar | Filesystem monitoring |
| SQLite | Local metadata database |
| SQLite FTS5 | Indexed full-text search |
| Worker Threads | Expensive processing |
| Rust or Swift helper | Optional native macOS functionality |

### Testing

| Technology | Responsibility |
|---|---|
| Vitest | Unit testing |
| React Testing Library | Component testing |
| Playwright | End-to-end testing |
| Storybook | Component documentation |
| axe-core | Accessibility testing |

---

## 21. Application Architecture

```text
┌───────────────────────────────────────┐
│           ORBIT FRONTEND              │
│                                       │
│ React + TypeScript + Tailwind CSS     │
│                                       │
│ Explorer | Graph | Storage | Search  │
└───────────────────┬───────────────────┘
                    │
              REST / WebSocket
                    │
┌───────────────────▼───────────────────┐
│          LOCAL FILESYSTEM API         │
│                                       │
│ Authentication & Permission Layer    │
│                                       │
│ File Operations | Search | Scanning  │
│ Metadata | Events | Storage Analysis │
└──────────┬─────────────────┬──────────┘
           │                 │
┌──────────▼─────────┐ ┌─────▼──────────┐
│ macOS Filesystem   │ │ SQLite Index  │
│                    │ │                │
│ APFS / Volumes     │ │ Metadata       │
│ Files / Folders    │ │ Snapshots      │
│ Permissions        │ │ Search Index   │
└────────────────────┘ └────────────────┘
```

### Architecture constraints

A normal browser application cannot freely read and manage the entire macOS filesystem.

ORBIT requires either:

- A locally running backend service.
- A native desktop shell with filesystem APIs.
- A combination of both.

Native operations must respect macOS privacy controls, filesystem permissions and System Integrity Protection.

---

## 22. Recommended Project Structure

```text
orbit/
├── apps/
│   ├── web/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   ├── layout/
│   │   │   │   ├── charts/
│   │   │   │   └── graph/
│   │   │   ├── features/
│   │   │   │   ├── explorer/
│   │   │   │   ├── constellation/
│   │   │   │   ├── storage/
│   │   │   │   ├── timeline/
│   │   │   │   ├── search/
│   │   │   │   ├── collections/
│   │   │   │   ├── preview/
│   │   │   │   ├── operations/
│   │   │   │   └── settings/
│   │   │   ├── hooks/
│   │   │   ├── stores/
│   │   │   ├── services/
│   │   │   ├── workers/
│   │   │   ├── styles/
│   │   │   │   ├── tokens.css
│   │   │   │   ├── themes.css
│   │   │   │   ├── typography.css
│   │   │   │   └── animations.css
│   │   │   ├── types/
│   │   │   └── utils/
│   │   └── tests/
│   └── local-server/
│       ├── src/
│       │   ├── api/
│       │   ├── filesystem/
│       │   ├── scanner/
│       │   ├── watcher/
│       │   ├── indexer/
│       │   ├── storage/
│       │   ├── security/
│       │   ├── database/
│       │   └── workers/
│       └── tests/
├── packages/
│   ├── design-system/
│   ├── shared-types/
│   ├── graph-engine/
│   ├── file-utilities/
│   └── configuration/
├── docs/
│   ├── DESIGN_SYSTEM.md
│   ├── ARCHITECTURE.md
│   ├── SECURITY.md
│   └── CONTRIBUTING.md
└── package.json
```

---

## 23. Performance Requirements

| Metric | Target |
|---|---|
| UI animation | Up to 60 FPS |
| File selection response | Under 100ms |
| Indexed search response | Under 200ms for typical queries |
| Tab switching | Under 150ms |
| Cached folder navigation | Under 100ms |
| File table | Support 100,000+ entries through virtualization |
| Graph | Progressive rendering and clustering |
| Scanning | Background, cancellable |
| Filesystem index | Incremental updates |
| Memory management | Bounded caches |

These are engineering targets, not benchmarked performance results.

### Optimization strategies

- Virtualize file tables and grids.
- Lazy-load folder contents.
- Use workers for expensive graph calculations.
- Stream scan results incrementally.
- Cache thumbnails with size limits.
- Debounce search queries.
- Batch filesystem events.
- Avoid unnecessary component re-renders.
- Implement cancellation using AbortController.
- Use backpressure during large scans.
- Use incremental indexing rather than repeated full-disk scans.

---

## 24. Security and Privacy Requirements

- Bind the local server to loopback interfaces by default.
- Authenticate local API requests.
- Validate browser origins and protect against CSRF and DNS rebinding.
- Do not expose unrestricted filesystem APIs to arbitrary web pages.
- Enforce explicitly authorized filesystem roots.
- Validate and canonicalize filesystem paths.
- Prevent path traversal and symlink-based permission bypasses.
- Do not run the local server as root.
- Respect macOS TCC permissions and Full Disk Access restrictions.
- Never request elevated access silently.
- Keep filesystem metadata local by default.
- Do not transmit file contents without explicit authorization.
- Use read-only mode during onboarding.
- Prefer moving files to Trash over permanent deletion.
- Require confirmation for irreversible operations.
- Provide dry-run previews before bulk cleanup.
- Verify file identity before destructive operations.
- Calculate hashes before identifying exact duplicates.
- Never automatically delete system files.
- Account for APFS snapshots, clones, hard links and allocated size.
- Maintain a local operation history.
- Support undo where technically possible.

---

## 25. Development Roadmap

### Phase 1 — Foundation

- Design tokens.
- Typography.
- Component library.
- Application shell.
- Sidebar.
- Workspace tabs.
- Theme system.
- Local filesystem API.
- Permission management.

### Phase 2 — Core File Explorer

- List view.
- Grid view.
- Breadcrumb navigation.
- File operations.
- File preview.
- Context menus.
- Inspector.
- Keyboard shortcuts.
- Search and sorting.

### Phase 3 — Spatial Navigation

- File Constellation.
- Radial layout.
- Graph zoom and pan.
- Folder expansion.
- Minimap.
- Graph and table synchronization.
- Graph animations.

### Phase 4 — Storage Intelligence

- Filesystem scanner.
- Storage dashboard.
- Treemap.
- Sunburst visualization.
- Large file detection.
- Duplicate candidates.
- Storage X-Ray.

### Phase 5 — Intelligent Workspace

- Smart Collections.
- Natural language search.
- Developer Mode.
- File relationship detection.
- Saved workspaces.
- Historical activity tracking.

### Phase 6 — Premium Experience

- File Galaxy.
- Advanced motion design.
- Additional themes.
- Native macOS integration.
- Accessibility audit.
- Performance optimization.
- Security audit.
- End-to-end testing.

---

## 26. Design Acceptance Criteria

The application is ready for release when:

- It does not look like a traditional Finder clone.
- File Constellation offers useful spatial navigation.
- All core file operations are reliable.
- Graph and table selections remain synchronized.
- Large directories do not freeze the interface.
- All panels can be resized or collapsed.
- Animations enhance interaction rather than delay it.
- File and storage information is accurate.
- Destructive operations are explicitly confirmed.
- The application operates locally by default.
- Keyboard navigation is comprehensive.
- The interface remains visually consistent across screens.
- Accessibility and security requirements have been tested.
- The application delivers a premium experience without excessive CPU or memory consumption.

---

**ORBIT — Files are no longer just folders. They are an interconnected digital universe.**