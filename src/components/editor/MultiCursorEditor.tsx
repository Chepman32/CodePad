import React, { useState, useRef, useCallback } from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { spacing, typography } from '@constants/theme';

export interface Cursor {
  line: number;
  column: number;
}

export interface Selection {
  start: Cursor;
  end: Cursor;
}

interface MultiCursorEditorProps {
  code: string;
  onCodeChange: (code: string) => void;
  fontSize?: number;
  lineHeight?: number;
}

export const MultiCursorEditor: React.FC<MultiCursorEditorProps> = ({
  code,
  onCodeChange,
  fontSize = 14,
  lineHeight = 20,
}) => {
  const [cursors, setCursors] = useState<Cursor[]>([{ line: 0, column: 0 }]);
  const [selections, setSelections] = useState<Selection[]>([]);
  const inputRef = useRef<TextInput>(null);

  const addCursor = useCallback((line: number, column: number) => {
    setCursors((prev) => {
      // Check if cursor already exists at this position
      const exists = prev.some((c) => c.line === line && c.column === column);
      if (exists) return prev;

      return [...prev, { line, column }].sort((a, b) => {
        if (a.line !== b.line) return a.line - b.line;
        return a.column - b.column;
      });
    });
  }, []);

  const removeCursor = useCallback((index: number) => {
    setCursors((prev) => {
      if (prev.length <= 1) return prev; // Keep at least one cursor
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const clearAdditionalCursors = useCallback(() => {
    setCursors((prev) => (prev.length > 0 ? [prev[0]] : prev));
  }, []);

  const insertTextAtCursors = useCallback(
    (text: string) => {
      const lines = code.split('\n');
      let offset = 0;

      // Sort cursors by position (line, then column)
      const sortedCursors = [...cursors].sort((a, b) => {
        if (a.line !== b.line) return a.line - b.line;
        return a.column - b.column;
      });

      sortedCursors.forEach((cursor) => {
        const lineIndex = cursor.line + Math.floor(offset / 1000);
        const colIndex = cursor.column + (offset % 1000);

        if (lineIndex >= 0 && lineIndex < lines.length) {
          const line = lines[lineIndex];
          const before = line.substring(0, colIndex);
          const after = line.substring(colIndex);
          lines[lineIndex] = before + text + after;
          offset += text.length;
        }
      });

      onCodeChange(lines.join('\n'));

      // Update cursor positions
      setCursors((prev) =>
        prev.map((cursor) => ({
          ...cursor,
          column: cursor.column + text.length,
        }))
      );
    },
    [code, cursors, onCodeChange]
  );

  const deleteAtCursors = useCallback(() => {
    const lines = code.split('\n');

    // Sort cursors in reverse order to delete from end to start
    const sortedCursors = [...cursors].sort((a, b) => {
      if (a.line !== b.line) return b.line - a.line;
      return b.column - a.column;
    });

    sortedCursors.forEach((cursor) => {
      const lineIndex = cursor.line;
      const colIndex = cursor.column;

      if (lineIndex >= 0 && lineIndex < lines.length) {
        const line = lines[lineIndex];
        if (colIndex > 0) {
          // Delete character before cursor
          const before = line.substring(0, colIndex - 1);
          const after = line.substring(colIndex);
          lines[lineIndex] = before + after;
        } else if (lineIndex > 0) {
          // Delete line break
          const prevLine = lines[lineIndex - 1];
          lines[lineIndex - 1] = prevLine + line;
          lines.splice(lineIndex, 1);
        }
      }
    });

    onCodeChange(lines.join('\n'));

    // Update cursor positions
    setCursors((prev) =>
      prev.map((cursor) => ({
        ...cursor,
        column: Math.max(0, cursor.column - 1),
      }))
    );
  }, [code, cursors, onCodeChange]);

  const selectWordAtCursors = useCallback(() => {
    const lines = code.split('\n');
    const newSelections: Selection[] = [];

    cursors.forEach((cursor) => {
      const line = lines[cursor.line];
      if (!line) return;

      // Find word boundaries
      const wordRegex = /\w+/g;
      let match;
      while ((match = wordRegex.exec(line)) !== null) {
        if (
          match.index <= cursor.column &&
          cursor.column <= match.index + match[0].length
        ) {
          newSelections.push({
            start: { line: cursor.line, column: match.index },
            end: { line: cursor.line, column: match.index + match[0].length },
          });
          break;
        }
      }
    });

    setSelections(newSelections);
  }, [code, cursors]);

  const selectAllOccurrences = useCallback(() => {
    if (selections.length === 0) return;

    const selection = selections[0];
    const lines = code.split('\n');
    const line = lines[selection.start.line];
    if (!line) return;

    const selectedText = line.substring(selection.start.column, selection.end.column);
    if (!selectedText) return;

    const newCursors: Cursor[] = [];

    lines.forEach((line, lineIndex) => {
      let index = 0;
      while ((index = line.indexOf(selectedText, index)) !== -1) {
        newCursors.push({ line: lineIndex, column: index });
        index += selectedText.length;
      }
    });

    if (newCursors.length > 0) {
      setCursors(newCursors);
    }
  }, [code, selections]);

  const renderCursors = () => {
    return cursors.map((cursor, index) => (
      <View
        key={`cursor-${index}`}
        style={[
          styles.cursor,
          {
            top: cursor.line * lineHeight,
            left: cursor.column * (fontSize * 0.6), // Approximate character width
          },
        ]}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        style={[styles.input, { fontSize, lineHeight }]}
        value={code}
        onChangeText={onCodeChange}
        multiline
        placeholder="Start coding..."
        placeholderTextColor="#8E8E93"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
      />
      {cursors.length > 1 && renderCursors()}
      {cursors.length > 1 && (
        <View style={styles.cursorIndicator}>
          <Text style={styles.cursorCount}>{cursors.length} cursors</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  input: {
    flex: 1,
    padding: spacing.md,
    ...typography.body,
    fontFamily: 'Menlo',
    color: '#000000',
  },
  cursor: {
    position: 'absolute',
    width: 2,
    height: 20,
    backgroundColor: '#007AFF',
    opacity: 0.8,
  },
  cursorIndicator: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: '#007AFF',
    borderRadius: 12,
  },
  cursorCount: {
    ...typography.caption2,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export { Cursor, Selection };
