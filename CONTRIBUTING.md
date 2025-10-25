# Contributing to CodePad

Thank you for your interest in contributing to CodePad! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful, inclusive, and professional in all interactions.

## Getting Started

### Prerequisites
- Node.js 18+
- Xcode 14+ (for iOS development)
- Git
- Familiarity with React Native and TypeScript

### Setup Development Environment

1. Fork and clone the repository:
```bash
git clone https://github.com/yourusername/codepad.git
cd codepad
```

2. Install dependencies:
```bash
yarn install
cd ios && pod install && cd ..
```

3. Create a feature branch:
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### 1. Make Changes

- Follow the existing code style
- Use TypeScript for type safety
- Write meaningful commit messages
- Keep commits focused and atomic

### 2. Code Style

We use ESLint and Prettier for code formatting:

```bash
# Check linting
yarn lint

# Format code
yarn format

# Type check
yarn typecheck
```

### 3. Testing

Write tests for new features:

```bash
# Run tests
yarn test

# Watch mode
yarn test:watch
```

### 4. Commit Guidelines

Follow conventional commits:

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

Example:
```bash
git commit -m "feat: Add syntax highlighting for Python"
```

### 5. Push and Create PR

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Pull Request Process

1. **Description**: Provide clear description of changes
2. **Screenshots**: Include for UI changes
3. **Tests**: Ensure all tests pass
4. **Documentation**: Update docs if needed
5. **Review**: Address review comments
6. **Merge**: Maintainer will merge when approved

## Project Structure

```
src/
├── components/     # UI components
├── screens/        # Screen components
├── stores/         # State management
├── database/       # Database layer
├── utils/          # Utilities
├── navigation/     # Navigation
└── types/          # TypeScript types
```

## Component Guidelines

### Component Template

```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface MyComponentProps {
  title: string;
  onPress?: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({
  title,
  onPress,
}) => {
  return (
    <View style={styles.container}>
      <Text>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // styles
  },
});
```

### Best Practices

1. **TypeScript**: Always use proper types
2. **Props**: Define clear interfaces
3. **Accessibility**: Add accessibility props
4. **Performance**: Use React.memo when needed
5. **Animation**: Use Reanimated for animations

## Store Guidelines

### Store Template

```typescript
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

interface MyState {
  data: any[];
  loading: boolean;
  fetchData: () => Promise<void>;
}

export const useMyStore = create<MyState>()(
  immer((set, get) => ({
    data: [],
    loading: false,

    fetchData: async () => {
      set({ loading: true });
      try {
        // fetch data
        set({ data: result, loading: false });
      } catch (error) {
        set({ loading: false });
      }
    },
  }))
);
```

## Animation Guidelines

### Using Reanimated

```typescript
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const scale = useSharedValue(1);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

const handlePress = () => {
  scale.value = withSpring(0.95);
};
```

## Database Guidelines

### Creating Models

```typescript
import { Model } from '@nozbe/watermelondb';
import { field, date } from '@nozbe/watermelondb/decorators';

export class MyModel extends Model {
  static table = 'my_table';

  @field('name') name!: string;
  @date('created_at') createdAt!: Date;
}
```

## Documentation

- Update README.md for feature changes
- Add JSDoc comments for complex functions
- Update ARCHITECTURE.md for structural changes

## Testing Guidelines

### Unit Tests

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    const { getByText } = render(<MyComponent title="Test" />);
    expect(getByText('Test')).toBeTruthy();
  });

  it('handles press', () => {
    const onPress = jest.fn();
    const { getByRole } = render(
      <MyComponent title="Test" onPress={onPress} />
    );
    fireEvent.press(getByRole('button'));
    expect(onPress).toHaveBeenCalled();
  });
});
```

## Common Issues

### Metro Bundler Issues
```bash
yarn start --reset-cache
```

### iOS Build Issues
```bash
cd ios && pod install && cd ..
```

### Type Errors
```bash
yarn typecheck
```

## Need Help?

- Check existing issues
- Read the documentation
- Ask in discussions
- Contact maintainers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Thank You!

Your contributions make CodePad better for everyone!
