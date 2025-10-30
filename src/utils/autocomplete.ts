export interface CompletionItem {
  label: string;
  kind: CompletionKind;
  detail?: string;
  documentation?: string;
  insertText?: string;
  sortText?: string;
}

export enum CompletionKind {
  Text = 1,
  Method = 2,
  Function = 3,
  Constructor = 4,
  Field = 5,
  Variable = 6,
  Class = 7,
  Interface = 8,
  Module = 9,
  Property = 10,
  Unit = 11,
  Value = 12,
  Enum = 13,
  Keyword = 14,
  Snippet = 15,
  Color = 16,
  File = 17,
  Reference = 18,
}

export interface AutocompleteContext {
  code: string;
  line: number;
  column: number;
  currentWord: string;
  previousWord: string;
}

export class AutocompleteEngine {
  private languageKeywords: Map<string, string[]> = new Map();
  private customCompletions: CompletionItem[] = [];

  constructor() {
    this.initializeKeywords();
  }

  private initializeKeywords(): void {
    // JavaScript/TypeScript keywords
    this.languageKeywords.set('javascript', [
      'async',
      'await',
      'break',
      'case',
      'catch',
      'class',
      'const',
      'continue',
      'debugger',
      'default',
      'delete',
      'do',
      'else',
      'enum',
      'export',
      'extends',
      'false',
      'finally',
      'for',
      'function',
      'if',
      'import',
      'in',
      'instanceof',
      'let',
      'new',
      'null',
      'return',
      'static',
      'super',
      'switch',
      'this',
      'throw',
      'true',
      'try',
      'typeof',
      'var',
      'void',
      'while',
      'with',
      'yield',
    ]);

    // Python keywords
    this.languageKeywords.set('python', [
      'and',
      'as',
      'assert',
      'async',
      'await',
      'break',
      'class',
      'continue',
      'def',
      'del',
      'elif',
      'else',
      'except',
      'False',
      'finally',
      'for',
      'from',
      'global',
      'if',
      'import',
      'in',
      'is',
      'lambda',
      'None',
      'nonlocal',
      'not',
      'or',
      'pass',
      'raise',
      'return',
      'True',
      'try',
      'while',
      'with',
      'yield',
    ]);

    // Add more languages as needed
  }

  getCompletions(
    context: AutocompleteContext,
    language: string
  ): CompletionItem[] {
    const completions: CompletionItem[] = [];

    // Keyword completions
    const keywords = this.languageKeywords.get(language) || [];
    keywords
      .filter((keyword) =>
        keyword.toLowerCase().startsWith(context.currentWord.toLowerCase())
      )
      .forEach((keyword) => {
        completions.push({
          label: keyword,
          kind: CompletionKind.Keyword,
          detail: 'keyword',
          insertText: keyword,
        });
      });

    // Extract identifiers from code
    const identifiers = this.extractIdentifiers(context.code);
    identifiers
      .filter(
        (id) =>
          id !== context.currentWord &&
          id.toLowerCase().startsWith(context.currentWord.toLowerCase())
      )
      .forEach((identifier) => {
        completions.push({
          label: identifier,
          kind: CompletionKind.Variable,
          detail: 'identifier',
          insertText: identifier,
        });
      });

    // Common snippets
    if (language === 'javascript' || language === 'typescript') {
      const snippets = this.getJavaScriptSnippets(context);
      completions.push(...snippets);
    }

    // Custom completions
    this.customCompletions
      .filter((item) =>
        item.label.toLowerCase().startsWith(context.currentWord.toLowerCase())
      )
      .forEach((item) => {
        completions.push(item);
      });

    // Sort by relevance
    return completions.sort((a, b) => {
      // Exact match first
      if (a.label === context.currentWord) return -1;
      if (b.label === context.currentWord) return 1;

      // Then by prefix match length
      const aMatch = this.getMatchScore(a.label, context.currentWord);
      const bMatch = this.getMatchScore(b.label, context.currentWord);
      if (aMatch !== bMatch) return bMatch - aMatch;

      // Then alphabetically
      return a.label.localeCompare(b.label);
    });
  }

  private extractIdentifiers(code: string): string[] {
    const identifierRegex = /\b[a-zA-Z_$][a-zA-Z0-9_$]*\b/g;
    const matches = code.match(identifierRegex) || [];
    return Array.from(new Set(matches));
  }

  private getJavaScriptSnippets(
    context: AutocompleteContext
  ): CompletionItem[] {
    const snippets: CompletionItem[] = [];

    if (context.currentWord === 'fun' || context.currentWord === 'func') {
      snippets.push({
        label: 'function',
        kind: CompletionKind.Snippet,
        detail: 'function declaration',
        insertText: 'function ${1:name}(${2:params}) {\n  ${3}\n}',
        documentation: 'Create a new function',
      });
    }

    if (context.currentWord === 'if') {
      snippets.push({
        label: 'if',
        kind: CompletionKind.Snippet,
        detail: 'if statement',
        insertText: 'if (${1:condition}) {\n  ${2}\n}',
        documentation: 'If statement',
      });
    }

    if (context.currentWord === 'for') {
      snippets.push({
        label: 'for',
        kind: CompletionKind.Snippet,
        detail: 'for loop',
        insertText: 'for (let ${1:i} = 0; ${1:i} < ${2:array}.length; ${1:i}++) {\n  ${3}\n}',
        documentation: 'For loop',
      });

      snippets.push({
        label: 'forEach',
        kind: CompletionKind.Snippet,
        detail: 'forEach loop',
        insertText: '${1:array}.forEach((${2:item}) => {\n  ${3}\n});',
        documentation: 'ForEach loop',
      });
    }

    if (context.currentWord === 'class') {
      snippets.push({
        label: 'class',
        kind: CompletionKind.Snippet,
        detail: 'class declaration',
        insertText:
          'class ${1:ClassName} {\n  constructor(${2:params}) {\n    ${3}\n  }\n}',
        documentation: 'Create a new class',
      });
    }

    if (context.currentWord === 'try') {
      snippets.push({
        label: 'try-catch',
        kind: CompletionKind.Snippet,
        detail: 'try-catch block',
        insertText:
          'try {\n  ${1}\n} catch (${2:error}) {\n  ${3:console.error(error);}\n}',
        documentation: 'Try-catch error handling',
      });
    }

    return snippets;
  }

  private getMatchScore(label: string, query: string): number {
    if (label === query) return 100;
    if (label.startsWith(query)) return 50;
    if (label.toLowerCase().startsWith(query.toLowerCase())) return 25;
    if (label.includes(query)) return 10;
    return 0;
  }

  addCustomCompletion(item: CompletionItem): void {
    this.customCompletions.push(item);
  }

  addCustomCompletions(items: CompletionItem[]): void {
    this.customCompletions.push(...items);
  }

  clearCustomCompletions(): void {
    this.customCompletions = [];
  }
}

// Singleton instance
export const autocompleteEngine = new AutocompleteEngine();
