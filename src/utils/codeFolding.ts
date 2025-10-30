export interface FoldRegion {
  startLine: number;
  endLine: number;
  type: 'function' | 'class' | 'block' | 'comment' | 'array' | 'object';
}

export interface FoldState {
  line: number;
  isFolded: boolean;
}

export class CodeFoldingEngine {
  /**
   * Detect foldable regions in code
   */
  static detectFoldRegions(code: string, language: string): FoldRegion[] {
    const lines = code.split('\n');
    const regions: FoldRegion[] = [];

    // Stack to track open braces
    const stack: Array<{ line: number; type: string; char: string }> = [];

    lines.forEach((line, lineIndex) => {
      const trimmed = line.trim();

      // Detect function declarations
      if (this.isFunctionDeclaration(trimmed, language)) {
        stack.push({ line: lineIndex, type: 'function', char: '{' });
      }

      // Detect class declarations
      if (this.isClassDeclaration(trimmed, language)) {
        stack.push({ line: lineIndex, type: 'class', char: '{' });
      }

      // Detect multi-line comments
      if (trimmed.startsWith('/*') || trimmed.startsWith('/**')) {
        stack.push({ line: lineIndex, type: 'comment', char: '/*' });
      }

      if (trimmed.endsWith('*/') && stack.length > 0) {
        const last = stack[stack.length - 1];
        if (last.type === 'comment') {
          regions.push({
            startLine: last.line,
            endLine: lineIndex,
            type: 'comment',
          });
          stack.pop();
        }
      }

      // Count braces
      let braceCount = 0;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '{') {
          braceCount++;
          if (stack.length === 0 || stack[stack.length - 1].char !== '{') {
            stack.push({ line: lineIndex, type: 'block', char: '{' });
          }
        } else if (char === '}') {
          braceCount--;
          if (stack.length > 0 && stack[stack.length - 1].char === '{') {
            const last = stack.pop()!;
            if (lineIndex > last.line) {
              regions.push({
                startLine: last.line,
                endLine: lineIndex,
                type: last.type as any,
              });
            }
          }
        }

        // Array folding
        if (char === '[') {
          stack.push({ line: lineIndex, type: 'array', char: '[' });
        } else if (char === ']') {
          if (stack.length > 0 && stack[stack.length - 1].char === '[') {
            const last = stack.pop()!;
            if (lineIndex > last.line) {
              regions.push({
                startLine: last.line,
                endLine: lineIndex,
                type: 'array',
              });
            }
          }
        }
      }
    });

    // Sort by start line
    return regions.sort((a, b) => a.startLine - b.startLine);
  }

  /**
   * Check if line is a function declaration
   */
  private static isFunctionDeclaration(line: string, language: string): boolean {
    const patterns: Record<string, RegExp[]> = {
      javascript: [
        /function\s+\w+\s*\(/,
        /\w+\s*=\s*function\s*\(/,
        /\w+\s*=\s*\([^)]*\)\s*=>/,
        /\w+\s*\([^)]*\)\s*{/,
      ],
      typescript: [
        /function\s+\w+\s*\(/,
        /\w+\s*=\s*function\s*\(/,
        /\w+\s*=\s*\([^)]*\)\s*=>/,
        /\w+\s*\([^)]*\)\s*:\s*\w+\s*{/,
      ],
      python: [/def\s+\w+\s*\(/],
      java: [/\w+\s+\w+\s*\([^)]*\)\s*{/],
      go: [/func\s+\w+\s*\(/],
      rust: [/fn\s+\w+\s*\(/],
    };

    const langPatterns = patterns[language] || patterns.javascript;
    return langPatterns.some((pattern) => pattern.test(line));
  }

  /**
   * Check if line is a class declaration
   */
  private static isClassDeclaration(line: string, language: string): boolean {
    const patterns: Record<string, RegExp[]> = {
      javascript: [/class\s+\w+/],
      typescript: [/class\s+\w+/],
      python: [/class\s+\w+/],
      java: [/class\s+\w+/],
      rust: [/struct\s+\w+/, /impl\s+\w+/],
    };

    const langPatterns = patterns[language] || patterns.javascript;
    return langPatterns.some((pattern) => pattern.test(line));
  }

  /**
   * Fold code based on fold regions and states
   */
  static foldCode(
    code: string,
    foldStates: Map<number, boolean>
  ): { displayCode: string; foldedLines: Set<number> } {
    const lines = code.split('\n');
    const foldedLines = new Set<number>();
    const displayLines: string[] = [];

    let skipUntilLine = -1;

    lines.forEach((line, index) => {
      if (index < skipUntilLine) {
        foldedLines.add(index);
        return;
      }

      if (foldStates.has(index) && foldStates.get(index) === true) {
        // Find the end line for this fold
        const regions = this.detectFoldRegions(code, 'javascript'); // Default to JS
        const region = regions.find((r) => r.startLine === index);

        if (region) {
          displayLines.push(line + ' ⋯');
          skipUntilLine = region.endLine;
          for (let i = index + 1; i <= region.endLine; i++) {
            foldedLines.add(i);
          }
        } else {
          displayLines.push(line);
        }
      } else {
        displayLines.push(line);
      }

      skipUntilLine = -1;
    });

    return {
      displayCode: displayLines.join('\n'),
      foldedLines,
    };
  }

  /**
   * Toggle fold state for a line
   */
  static toggleFold(
    line: number,
    foldStates: Map<number, boolean>
  ): Map<number, boolean> {
    const newStates = new Map(foldStates);
    const currentState = newStates.get(line) || false;
    newStates.set(line, !currentState);
    return newStates;
  }

  /**
   * Get fold icon for a line
   */
  static getFoldIcon(
    line: number,
    regions: FoldRegion[],
    foldStates: Map<number, boolean>
  ): string | null {
    const region = regions.find((r) => r.startLine === line);
    if (!region) return null;

    const isFolded = foldStates.get(line) || false;
    return isFolded ? '▸' : '▾';
  }
}
