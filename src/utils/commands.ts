export interface Command {
  id: string;
  label: string;
  description: string;
  category: 'file' | 'edit' | 'view' | 'git' | 'navigate' | 'settings';
  icon?: string;
  shortcut?: string;
  action: () => void | Promise<void>;
}

export interface CommandCategory {
  id: string;
  label: string;
  icon: string;
}

export const COMMAND_CATEGORIES: CommandCategory[] = [
  { id: 'file', label: 'File', icon: '📄' },
  { id: 'edit', label: 'Edit', icon: '✏️' },
  { id: 'view', label: 'View', icon: '👁️' },
  { id: 'git', label: 'Git', icon: '🔀' },
  { id: 'navigate', label: 'Navigate', icon: '🧭' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export class CommandPalette {
  private commands: Command[] = [];
  private listeners: Set<(commands: Command[]) => void> = new Set();

  registerCommand(command: Command): void {
    // Remove existing command with same id
    this.commands = this.commands.filter((c) => c.id !== command.id);
    this.commands.push(command);
    this.notifyListeners();
  }

  registerCommands(commands: Command[]): void {
    commands.forEach((command) => {
      this.registerCommand(command);
    });
  }

  unregisterCommand(commandId: string): void {
    this.commands = this.commands.filter((c) => c.id !== commandId);
    this.notifyListeners();
  }

  getCommands(): Command[] {
    return [...this.commands];
  }

  getCommandsByCategory(category: string): Command[] {
    return this.commands.filter((c) => c.category === category);
  }

  searchCommands(query: string): Command[] {
    if (!query) return this.commands;

    const lowerQuery = query.toLowerCase();
    return this.commands.filter(
      (command) =>
        command.label.toLowerCase().includes(lowerQuery) ||
        command.description.toLowerCase().includes(lowerQuery) ||
        command.category.toLowerCase().includes(lowerQuery)
    );
  }

  executeCommand(commandId: string): void {
    const command = this.commands.find((c) => c.id === commandId);
    if (command) {
      command.action();
    }
  }

  subscribe(listener: (commands: Command[]) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => {
      listener(this.commands);
    });
  }
}

// Singleton instance
export const commandPalette = new CommandPalette();

// Helper function to register default commands
export function registerDefaultCommands(
  navigation: any,
  workspaceId?: string
): void {
  const commands: Command[] = [
    // File commands
    {
      id: 'file.new',
      label: 'New File',
      description: 'Create a new file',
      category: 'file',
      icon: '📄',
      shortcut: 'Cmd+N',
      action: () => {
        // Navigate to file creation
        console.log('Create new file');
      },
    },
    {
      id: 'file.save',
      label: 'Save File',
      description: 'Save the current file',
      category: 'file',
      icon: '💾',
      shortcut: 'Cmd+S',
      action: () => {
        console.log('Save file');
      },
    },

    // Edit commands
    {
      id: 'edit.find',
      label: 'Find',
      description: 'Search in current file',
      category: 'edit',
      icon: '🔍',
      shortcut: 'Cmd+F',
      action: () => {
        if (workspaceId) {
          navigation.navigate('Search', { workspaceId });
        }
      },
    },
    {
      id: 'edit.replace',
      label: 'Find and Replace',
      description: 'Find and replace text',
      category: 'edit',
      icon: '🔄',
      shortcut: 'Cmd+H',
      action: () => {
        if (workspaceId) {
          navigation.navigate('Search', { workspaceId });
        }
      },
    },

    // View commands
    {
      id: 'view.toggleLineNumbers',
      label: 'Toggle Line Numbers',
      description: 'Show or hide line numbers',
      category: 'view',
      icon: '🔢',
      action: () => {
        console.log('Toggle line numbers');
      },
    },
    {
      id: 'view.toggleMinimap',
      label: 'Toggle Minimap',
      description: 'Show or hide code minimap',
      category: 'view',
      icon: '🗺️',
      action: () => {
        console.log('Toggle minimap');
      },
    },

    // Git commands
    {
      id: 'git.commit',
      label: 'Commit Changes',
      description: 'Create a new commit',
      category: 'git',
      icon: '✅',
      shortcut: 'Cmd+K',
      action: () => {
        if (workspaceId) {
          navigation.navigate('Git', { workspaceId });
        }
      },
    },
    {
      id: 'git.history',
      label: 'View History',
      description: 'View commit history',
      category: 'git',
      icon: '📜',
      action: () => {
        if (workspaceId) {
          navigation.navigate('Git', { workspaceId });
        }
      },
    },

    // Navigate commands
    {
      id: 'navigate.goToLine',
      label: 'Go to Line',
      description: 'Jump to a specific line number',
      category: 'navigate',
      icon: '➡️',
      shortcut: 'Cmd+G',
      action: () => {
        console.log('Go to line');
      },
    },
    {
      id: 'navigate.goToFile',
      label: 'Go to File',
      description: 'Quick open file by name',
      category: 'navigate',
      icon: '📁',
      shortcut: 'Cmd+P',
      action: () => {
        console.log('Go to file');
      },
    },

    // Settings commands
    {
      id: 'settings.preferences',
      label: 'Preferences',
      description: 'Open settings',
      category: 'settings',
      icon: '⚙️',
      shortcut: 'Cmd+,',
      action: () => {
        navigation.navigate('Settings');
      },
    },
  ];

  commandPalette.registerCommands(commands);
}
