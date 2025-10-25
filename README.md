# CodePad — Offline Code Editor

> Production-ready **fully offline** iOS-first code editor built with **React Native**, **Reanimated**, and **React Native Skia**.

## Overview

CodePad is a privacy-first, offline-capable code editor designed for iOS. It features gesture-oriented UX with physics-based animations, comprehensive workspace management, syntax highlighting, and git-lite functionality—all without requiring any network connection.

## Features

### Core Functionality
- **Workspace Management**: Create and organize multiple code workspaces
- **Code Editor**: Full-featured editor with syntax highlighting and smart indentation
- **Syntax Highlighting**: Support for 30+ programming languages
- **Git-lite**: Local version control with commit history and diffs
- **Snippet Library**: Save and organize code snippets
- **File Management**: Complete local file system with VFS

### UI/UX
- **Gesture-First Navigation**: Edge swipes, pan-to-expand, pull-to-reveal
- **Physics-Based Animations**: Smooth 60fps animations using Reanimated 3
- **Skia Graphics**: Custom visuals, particles, and effects
- **Dark Mode**: Automatic theme switching
- **Dynamic Type**: Full accessibility support with VoiceOver

### Offline-First
- **Local-Only Data**: SQLite database with WatermelonDB
- **No Cloud Sync**: All data stays on device
- **Deterministic Behavior**: Works identically offline and online

### Monetization
- **IAP Integration**: Pro features via react-native-iap
- **Grammar Packs**: Additional language support
- **Theme Packs**: Premium color schemes
- **Snippet Packs**: Curated code templates

## Tech Stack

- **React Native** 0.75+ with New Architecture (Fabric/TurboModules)
- **TypeScript** for type safety
- **React Navigation** for routing
- **Reanimated 3** for 60fps animations
- **React Native Skia** for custom graphics
- **WatermelonDB** for local database
- **Zustand** for state management
- **React Native FS** for file system access
- **React Native IAP** for in-app purchases

## Project Structure

```
CodePad/
├── src/
│   ├── components/
│   │   ├── ui/              # Reusable UI components
│   │   ├── workspace/       # Workspace-specific components
│   │   ├── editor/          # Editor components
│   │   ├── search/          # Search components
│   │   ├── git/             # Git-lite components
│   │   └── settings/        # Settings components
│   ├── screens/
│   │   ├── WorkspacesScreen.tsx
│   │   ├── EditorScreen.tsx
│   │   ├── SettingsScreen.tsx
│   │   └── SplashScreen.tsx
│   ├── navigation/
│   │   └── AppNavigator.tsx
│   ├── stores/
│   │   ├── workspaceStore.ts
│   │   ├── editorStore.ts
│   │   ├── settingsStore.ts
│   │   └── iapStore.ts
│   ├── database/
│   │   ├── schema.ts
│   │   ├── models/
│   │   └── index.ts
│   ├── utils/
│   │   ├── fileSystem.ts
│   │   ├── diff.ts
│   │   └── languageDetection.ts
│   ├── animations/
│   │   └── springConfigs.ts
│   ├── constants/
│   │   └── theme.ts
│   └── types/
│       └── index.ts
├── ios/                     # iOS native code
├── android/                 # Android native code (future)
├── App.tsx                  # Root component
├── index.js                 # Entry point
├── package.json
├── tsconfig.json
└── babel.config.js
```

## Installation

### Prerequisites
- Node.js 18+
- Xcode 14+ (for iOS)
- CocoaPods
- Yarn or npm

### Setup

1. Clone the repository:
```bash
git clone https://github.com/yourusername/codepad.git
cd codepad
```

2. Install dependencies:
```bash
yarn install
# or
npm install
```

3. Install iOS pods:
```bash
cd ios && pod install && cd ..
```

4. Start Metro bundler:
```bash
yarn start
```

5. Run on iOS:
```bash
yarn ios
```

## Development

### Running the App
```bash
# Start Metro
yarn start

# iOS
yarn ios

# Android (future)
yarn android
```

### Type Checking
```bash
yarn typecheck
```

### Linting
```bash
yarn lint
```

### Testing
```bash
yarn test
```

## Architecture

### Data Layer

The app uses WatermelonDB for local SQLite storage with the following schema:

- **Workspaces**: Top-level containers for projects
- **Files**: Individual code files within workspaces
- **Commits**: Git-lite commit history
- **Snippets**: Saved code snippets

### State Management

Zustand stores manage app state:

- **workspaceStore**: Workspace CRUD operations
- **editorStore**: File management and editing state
- **settingsStore**: User preferences
- **iapStore**: In-app purchase state

### Animation System

Animations use Reanimated 3 worklets for 60fps performance:

- **Spring animations**: Stiffness 180-320, damping 14-22
- **Timing animations**: 220-360ms with cubic easing
- **Gesture handlers**: Pan, pinch, swipe, long-press

### UI Components

Reusable components with:
- Animated interactions
- Accessibility support
- Dynamic Type scaling
- Theme support

## Customization

### Themes

Edit `src/constants/theme.ts` to customize:
- Color palette
- Typography scale
- Spacing grid
- Border radius
- Shadows

### Languages

Add new language support in `src/utils/languageDetection.ts`:
```typescript
export const languageMap = {
  'ext': 'language-name',
  // ...
};
```

## IAP Configuration

Configure products in `src/stores/iapStore.ts`:
```typescript
const PRODUCT_IDS = [
  'codepad.pro.monthly',
  'codepad.pro.yearly',
  // ...
];
```

## Performance Budgets

- **Startup time**: < 2s to interactive
- **Frame rate**: 60fps for all animations
- **Memory**: < 100MB baseline
- **Bundle size**: < 20MB (production)

## Accessibility

- Full VoiceOver support
- Dynamic Type scaling
- High contrast mode
- Reduced motion support
- Keyboard navigation

## Privacy

CodePad is privacy-first:
- No analytics or tracking
- No network requests (except IAP)
- All data stored locally
- No cloud backup
- Export functionality for user control

## Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Acknowledgments

- React Native team for the framework
- Reanimated team for animation library
- Shopify for React Native Skia
- WatermelonDB team for the database
- All open source contributors

## Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Check existing documentation
- Review the SDD (Software Design Document)

## Roadmap

### Phase 1 (Current)
- ✅ Core editor functionality
- ✅ Workspace management
- ✅ Basic syntax highlighting
- ✅ Settings and preferences
- ✅ IAP integration

### Phase 2 (Planned)
- [ ] Advanced syntax highlighting with Tree-sitter
- [ ] Search and replace
- [ ] Git-lite commits and history
- [ ] Command palette
- [ ] Minimap view

### Phase 3 (Future)
- [ ] Multiple cursor support
- [ ] Code folding
- [ ] Autocomplete
- [ ] Snippet templates
- [ ] Export/import workspaces

## Credits

Built with ❤️ by [Your Name]

Powered by:
- React Native 0.75
- TypeScript 5
- Reanimated 3
- React Native Skia
- WatermelonDB
