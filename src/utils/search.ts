export interface SearchMatch {
  line: number;
  column: number;
  length: number;
  text: string;
}

export interface SearchOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
  multiline?: boolean;
}

export class CodeSearch {
  static search(
    content: string,
    query: string,
    options: SearchOptions = {}
  ): SearchMatch[] {
    if (!query) return [];

    const {
      caseSensitive = false,
      wholeWord = false,
      regex = false,
      multiline = false,
    } = options;

    const matches: SearchMatch[] = [];
    const lines = content.split('\n');

    try {
      let pattern: RegExp;

      if (regex) {
        const flags = `g${caseSensitive ? '' : 'i'}${multiline ? 'm' : ''}`;
        pattern = new RegExp(query, flags);
      } else {
        // Escape special regex characters
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordBoundary = wholeWord ? '\\b' : '';
        const flags = `g${caseSensitive ? '' : 'i'}`;
        pattern = new RegExp(
          `${wordBoundary}${escapedQuery}${wordBoundary}`,
          flags
        );
      }

      if (multiline) {
        // Search across the entire content
        let match;
        while ((match = pattern.exec(content)) !== null) {
          const position = this.getLineAndColumn(content, match.index);
          matches.push({
            line: position.line,
            column: position.column,
            length: match[0].length,
            text: match[0],
          });
        }
      } else {
        // Search line by line
        lines.forEach((line, lineIndex) => {
          let match;
          while ((match = pattern.exec(line)) !== null) {
            matches.push({
              line: lineIndex,
              column: match.index,
              length: match[0].length,
              text: match[0],
            });
          }
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }

    return matches;
  }

  static replace(
    content: string,
    query: string,
    replacement: string,
    options: SearchOptions = {}
  ): string {
    if (!query) return content;

    const {
      caseSensitive = false,
      wholeWord = false,
      regex = false,
      multiline = false,
    } = options;

    try {
      let pattern: RegExp;

      if (regex) {
        const flags = `g${caseSensitive ? '' : 'i'}${multiline ? 'm' : ''}`;
        pattern = new RegExp(query, flags);
      } else {
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const wordBoundary = wholeWord ? '\\b' : '';
        const flags = `g${caseSensitive ? '' : 'i'}`;
        pattern = new RegExp(
          `${wordBoundary}${escapedQuery}${wordBoundary}`,
          flags
        );
      }

      return content.replace(pattern, replacement);
    } catch (error) {
      console.error('Replace error:', error);
      return content;
    }
  }

  static replaceOne(
    content: string,
    query: string,
    replacement: string,
    matchIndex: number,
    options: SearchOptions = {}
  ): string {
    const matches = this.search(content, query, options);
    if (matchIndex >= matches.length) return content;

    const match = matches[matchIndex];
    const lines = content.split('\n');
    const line = lines[match.line];
    const before = line.substring(0, match.column);
    const after = line.substring(match.column + match.length);
    lines[match.line] = before + replacement + after;

    return lines.join('\n');
  }

  static highlightMatches(
    content: string,
    matches: SearchMatch[]
  ): Array<{ text: string; isMatch: boolean }> {
    if (matches.length === 0) {
      return [{ text: content, isMatch: false }];
    }

    const result: Array<{ text: string; isMatch: boolean }> = [];
    const lines = content.split('\n');

    // Group matches by line
    const matchesByLine = new Map<number, SearchMatch[]>();
    matches.forEach((match) => {
      const lineMatches = matchesByLine.get(match.line) || [];
      lineMatches.push(match);
      matchesByLine.set(match.line, lineMatches);
    });

    lines.forEach((line, lineIndex) => {
      const lineMatches = matchesByLine.get(lineIndex);

      if (!lineMatches || lineMatches.length === 0) {
        result.push({ text: line + '\n', isMatch: false });
        return;
      }

      // Sort matches by column
      lineMatches.sort((a, b) => a.column - b.column);

      let lastEnd = 0;
      lineMatches.forEach((match) => {
        // Add text before match
        if (match.column > lastEnd) {
          result.push({
            text: line.substring(lastEnd, match.column),
            isMatch: false,
          });
        }

        // Add match
        result.push({
          text: line.substring(match.column, match.column + match.length),
          isMatch: true,
        });

        lastEnd = match.column + match.length;
      });

      // Add remaining text after last match
      if (lastEnd < line.length) {
        result.push({
          text: line.substring(lastEnd) + '\n',
          isMatch: false,
        });
      } else {
        result.push({ text: '\n', isMatch: false });
      }
    });

    return result;
  }

  private static getLineAndColumn(
    content: string,
    index: number
  ): { line: number; column: number } {
    let line = 0;
    let column = 0;
    let currentIndex = 0;

    while (currentIndex < index) {
      if (content[currentIndex] === '\n') {
        line++;
        column = 0;
      } else {
        column++;
      }
      currentIndex++;
    }

    return { line, column };
  }
}
