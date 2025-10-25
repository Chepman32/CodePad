/**
 * Simple diff utility for git-lite functionality
 */

export interface DiffLine {
  type: 'add' | 'remove' | 'context';
  content: string;
  lineNumber: number;
}

/**
 * Generate a simple diff between two strings
 */
export function generateDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  const diff: DiffLine[] = [];

  let oldIndex = 0;
  let newIndex = 0;

  while (oldIndex < oldLines.length || newIndex < newLines.length) {
    const oldLine = oldLines[oldIndex];
    const newLine = newLines[newIndex];

    if (oldLine === newLine) {
      diff.push({
        type: 'context',
        content: oldLine,
        lineNumber: newIndex + 1,
      });
      oldIndex++;
      newIndex++;
    } else if (!oldLine) {
      diff.push({
        type: 'add',
        content: newLine,
        lineNumber: newIndex + 1,
      });
      newIndex++;
    } else if (!newLine) {
      diff.push({
        type: 'remove',
        content: oldLine,
        lineNumber: oldIndex + 1,
      });
      oldIndex++;
    } else {
      // Lines differ - mark as removed and added
      diff.push({
        type: 'remove',
        content: oldLine,
        lineNumber: oldIndex + 1,
      });
      diff.push({
        type: 'add',
        content: newLine,
        lineNumber: newIndex + 1,
      });
      oldIndex++;
      newIndex++;
    }
  }

  return diff;
}

/**
 * Format diff for display
 */
export function formatDiff(diff: DiffLine[]): string {
  return diff
    .map((line) => {
      const prefix = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
      return `${prefix} ${line.content}`;
    })
    .join('\n');
}

/**
 * Get diff stats (additions, deletions)
 */
export function getDiffStats(diff: DiffLine[]): { additions: number; deletions: number } {
  return diff.reduce(
    (stats, line) => {
      if (line.type === 'add') stats.additions++;
      if (line.type === 'remove') stats.deletions++;
      return stats;
    },
    { additions: 0, deletions: 0 }
  );
}
