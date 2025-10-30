import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { CodeFoldingEngine, FoldRegion } from '@utils/codeFolding';
import { spacing, typography } from '@constants/theme';

interface CodeFoldingEditorProps {
  code: string;
  onCodeChange: (code: string) => void;
  language?: string;
  fontSize?: number;
  lineHeight?: number;
  showLineNumbers?: boolean;
}

export const CodeFoldingEditor: React.FC<CodeFoldingEditorProps> = ({
  code,
  onCodeChange,
  language = 'javascript',
  fontSize = 14,
  lineHeight = 20,
  showLineNumbers = true,
}) => {
  const [foldStates, setFoldStates] = useState<Map<number, boolean>>(new Map());

  const foldRegions = useMemo(() => {
    return CodeFoldingEngine.detectFoldRegions(code, language);
  }, [code, language]);

  const { displayCode, foldedLines } = useMemo(() => {
    return CodeFoldingEngine.foldCode(code, foldStates);
  }, [code, foldStates]);

  const lines = useMemo(() => displayCode.split('\n'), [displayCode]);

  const handleToggleFold = (lineNumber: number) => {
    setFoldStates((prev) => CodeFoldingEngine.toggleFold(lineNumber, prev));
  };

  const renderLineGutter = (lineNumber: number, line: string) => {
    const foldIcon = CodeFoldingEngine.getFoldIcon(
      lineNumber,
      foldRegions,
      foldStates
    );

    return (
      <View style={styles.gutterContainer}>
        {showLineNumbers && (
          <Text style={styles.lineNumber}>{lineNumber + 1}</Text>
        )}
        <TouchableOpacity
          style={styles.foldButton}
          onPress={() => handleToggleFold(lineNumber)}
          disabled={!foldIcon}
        >
          {foldIcon ? (
            <Text style={styles.foldIcon}>{foldIcon}</Text>
          ) : (
            <View style={styles.foldIconPlaceholder} />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderLine = (line: string, index: number) => {
    const isFolded = foldedLines.has(index);
    if (isFolded) return null;

    const originalLineIndex = lines.slice(0, index + 1).filter((l) => !foldedLines.has(index)).length - 1;

    return (
      <View key={index} style={styles.lineContainer}>
        {renderLineGutter(index, line)}
        <Text style={[styles.lineText, { fontSize, lineHeight }]}>{line || ' '}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={true}
        showsHorizontalScrollIndicator={true}
      >
        <View style={styles.linesContainer}>
          {lines.map((line, index) => renderLine(line, index))}
        </View>
      </ScrollView>

      {/* Hidden TextInput for actual editing - in a real app, you'd need to sync this */}
      <TextInput
        style={styles.hiddenInput}
        value={code}
        onChangeText={onCodeChange}
        multiline
        editable={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  scrollView: {
    flex: 1,
  },
  linesContainer: {
    paddingVertical: spacing.md,
  },
  lineContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  gutterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F7',
    paddingHorizontal: spacing.xs,
    paddingRight: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: '#C7C7CC',
    minWidth: 60,
  },
  lineNumber: {
    ...typography.caption1,
    color: '#8E8E93',
    fontFamily: 'Menlo',
    minWidth: 30,
    textAlign: 'right',
    marginRight: spacing.xs,
  },
  foldButton: {
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  foldIcon: {
    fontSize: 12,
    color: '#8E8E93',
  },
  foldIconPlaceholder: {
    width: 12,
    height: 12,
  },
  lineText: {
    flex: 1,
    ...typography.body,
    fontFamily: 'Menlo',
    color: '#000000',
    paddingHorizontal: spacing.md,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
});
