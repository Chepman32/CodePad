import Parser from 'web-tree-sitter';

interface HighlightedToken {
  start: number;
  end: number;
  type: string;
  color: string;
}

interface HighlightResult {
  tokens: HighlightedToken[];
  rawText: string;
}

// Token type to color mapping
const TOKEN_COLORS: Record<string, string> = {
  // Keywords
  keyword: '#AF00DB',
  'keyword.control': '#AF00DB',
  'keyword.function': '#AF00DB',
  'keyword.return': '#AF00DB',

  // Strings and literals
  string: '#C41A16',
  'string.special': '#C41A16',
  number: '#1C00CF',
  boolean: '#1C00CF',

  // Comments
  comment: '#5D6C79',
  'comment.documentation': '#5D6C79',

  // Functions and methods
  function: '#326693',
  'function.method': '#326693',
  'function.call': '#326693',

  // Variables and properties
  variable: '#000000',
  'variable.parameter': '#000000',
  property: '#000000',
  'property.definition': '#000000',

  // Types and classes
  type: '#0B4F79',
  'type.builtin': '#AF00DB',
  class: '#3F6E75',

  // Operators
  operator: '#000000',
  punctuation: '#000000',
  'punctuation.bracket': '#000000',
  'punctuation.delimiter': '#000000',

  // Other
  constant: '#836C28',
  'constant.builtin': '#AF00DB',
  constructor: '#3F6E75',
  tag: '#AF00DB',
  attribute: '#836C28',
};

class SyntaxHighlighter {
  private parser: Parser | null = null;
  private languages: Map<string, Parser.Language> = new Map();
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await Parser.init();
      this.parser = new Parser();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize tree-sitter:', error);
      throw error;
    }
  }

  async loadLanguage(languageId: string): Promise<void> {
    if (!this.parser) {
      throw new Error('Parser not initialized. Call initialize() first.');
    }

    if (this.languages.has(languageId)) {
      return;
    }

    try {
      // Load language grammar
      const Language = await Parser.Language.load(
        `https://tree-sitter.github.io/tree-sitter-${languageId}/tree-sitter-${languageId}.wasm`
      );
      this.languages.set(languageId, Language);
    } catch (error) {
      console.error(`Failed to load language ${languageId}:`, error);
      throw error;
    }
  }

  async highlight(code: string, languageId: string): Promise<HighlightResult> {
    if (!this.parser) {
      throw new Error('Parser not initialized. Call initialize() first.');
    }

    // Load language if not already loaded
    if (!this.languages.has(languageId)) {
      await this.loadLanguage(languageId);
    }

    const language = this.languages.get(languageId);
    if (!language) {
      // Fallback: no highlighting
      return { tokens: [], rawText: code };
    }

    this.parser.setLanguage(language);
    const tree = this.parser.parse(code);
    const tokens: HighlightedToken[] = [];

    // Traverse the syntax tree
    const traverse = (node: Parser.SyntaxNode) => {
      if (node.childCount === 0) {
        // Leaf node - this is a token
        const type = node.type;
        const color = this.getColorForType(type);

        if (color) {
          tokens.push({
            start: node.startIndex,
            end: node.endIndex,
            type,
            color,
          });
        }
      } else {
        // Internal node - traverse children
        for (let i = 0; i < node.childCount; i++) {
          traverse(node.child(i)!);
        }
      }
    };

    traverse(tree.rootNode);

    // Sort tokens by start position
    tokens.sort((a, b) => a.start - b.start);

    return { tokens, rawText: code };
  }

  private getColorForType(type: string): string | null {
    // Direct match
    if (TOKEN_COLORS[type]) {
      return TOKEN_COLORS[type];
    }

    // Check for partial matches
    if (type.includes('keyword')) return TOKEN_COLORS.keyword;
    if (type.includes('string')) return TOKEN_COLORS.string;
    if (type.includes('comment')) return TOKEN_COLORS.comment;
    if (type.includes('function')) return TOKEN_COLORS.function;
    if (type.includes('type')) return TOKEN_COLORS.type;
    if (type.includes('number')) return TOKEN_COLORS.number;
    if (type.includes('operator')) return TOKEN_COLORS.operator;
    if (type.includes('constant')) return TOKEN_COLORS.constant;

    return null;
  }

  destroy(): void {
    if (this.parser) {
      this.parser.delete();
      this.parser = null;
    }
    this.languages.clear();
    this.initialized = false;
  }
}

// Singleton instance
export const syntaxHighlighter = new SyntaxHighlighter();

// Helper function for easy use
export async function highlightCode(
  code: string,
  language: string
): Promise<HighlightResult> {
  if (!syntaxHighlighter['initialized']) {
    await syntaxHighlighter.initialize();
  }
  return syntaxHighlighter.highlight(code, language);
}

export type { HighlightedToken, HighlightResult };
