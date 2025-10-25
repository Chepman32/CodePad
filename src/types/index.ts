// Core data types
export interface Workspace {
  id: string;
  title: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  offline: boolean;
}

export interface File {
  id: string;
  workspaceId: string;
  name: string;
  path: string;
  content: string;
  language: string;
  size: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Commit {
  id: string;
  workspaceId: string;
  message: string;
  author: string;
  timestamp: Date;
  changes: FileChange[];
}

export interface FileChange {
  fileId: string;
  fileName: string;
  type: 'added' | 'modified' | 'deleted';
  diff: string;
}

export interface Snippet {
  id: string;
  title: string;
  code: string;
  language: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Theme {
  id: string;
  name: string;
  colors: ThemeColors;
  syntax: SyntaxColors;
}

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  info: string;
}

export interface SyntaxColors {
  keyword: string;
  string: string;
  number: string;
  comment: string;
  function: string;
  variable: string;
  type: string;
  operator: string;
}

// Component prop types
export type PropType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'color'
  | 'icon'
  | 'imageUri'
  | 'length'
  | 'angle'
  | 'opacity'
  | 'enum';

export type GestureType =
  | 'tap'
  | 'doubleTap'
  | 'longPress'
  | 'pressAndHold'
  | 'pan'
  | 'drag'
  | 'scroll'
  | 'pinch'
  | 'fling'
  | 'edgeSwipe'
  | 'hover';

export interface ComponentProps {
  [key: string]: any;
}

// Animation types
export interface MotionSpec {
  trigger: 'user gesture' | 'mount' | 'unmount' | 'state change';
  duration: number;
  spring?: {
    stiffness: number;
    damping: number;
  };
  easing?: any;
}

// IAP types
export interface IAPProduct {
  productId: string;
  title: string;
  description: string;
  price: string;
  type: 'consumable' | 'non-consumable' | 'subscription';
}

export interface IAPPurchase {
  transactionId: string;
  productId: string;
  purchaseDate: Date;
  isActive: boolean;
}

// Settings types
export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  fontSize: number;
  tabSize: number;
  autoSave: boolean;
  lineNumbers: boolean;
  minimap: boolean;
  wordWrap: boolean;
  syntaxHighlighting: boolean;
}

// Navigation types
export type RootStackParamList = {
  Splash: undefined;
  Main: undefined;
  Workspaces: undefined;
  Editor: { workspaceId: string; fileId?: string };
  Search: { workspaceId: string };
  Git: { workspaceId: string };
  Settings: undefined;
};

export type TabParamList = {
  Workspaces: undefined;
  Editor: undefined;
  Search: undefined;
  Git: undefined;
  Settings: undefined;
};
