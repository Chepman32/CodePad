import React, { useEffect, useState, useMemo } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { highlightCode, HighlightResult } from '@utils/syntaxHighlighter';

interface SyntaxHighlightedTextProps {
  code: string;
  language: string;
  fontSize?: number;
  lineHeight?: number;
}

export const SyntaxHighlightedText: React.FC<SyntaxHighlightedTextProps> = ({
  code,
  language,
  fontSize = 14,
  lineHeight = 20,
}) => {
  const [highlighted, setHighlighted] = useState<HighlightResult | null>(null);
  const [isHighlighting, setIsHighlighting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const doHighlight = async () => {
      setIsHighlighting(true);
      try {
        const result = await highlightCode(code, language);
        if (!cancelled) {
          setHighlighted(result);
        }
      } catch (error) {
        console.error('Syntax highlighting error:', error);
        if (!cancelled) {
          setHighlighted({ tokens: [], rawText: code });
        }
      } finally {
        if (!cancelled) {
          setIsHighlighting(false);
        }
      }
    };

    doHighlight();

    return () => {
      cancelled = true;
    };
  }, [code, language]);

  const renderedContent = useMemo(() => {
    if (!highlighted || isHighlighting) {
      return (
        <Text style={[styles.code, { fontSize, lineHeight }]}>{code}</Text>
      );
    }

    const { tokens, rawText } = highlighted;
    const parts: React.ReactNode[] = [];
    let lastEnd = 0;

    tokens.forEach((token, index) => {
      // Add unstyled text before this token
      if (token.start > lastEnd) {
        const text = rawText.substring(lastEnd, token.start);
        parts.push(
          <Text key={`text-${index}`} style={[styles.code, { fontSize, lineHeight }]}>
            {text}
          </Text>
        );
      }

      // Add styled token
      const tokenText = rawText.substring(token.start, token.end);
      parts.push(
        <Text
          key={`token-${index}`}
          style={[
            styles.code,
            { fontSize, lineHeight, color: token.color },
          ]}
        >
          {tokenText}
        </Text>
      );

      lastEnd = token.end;
    });

    // Add any remaining text after the last token
    if (lastEnd < rawText.length) {
      const text = rawText.substring(lastEnd);
      parts.push(
        <Text key="text-end" style={[styles.code, { fontSize, lineHeight }]}>
          {text}
        </Text>
      );
    }

    return <>{parts}</>;
  }, [highlighted, isHighlighting, code, fontSize, lineHeight]);

  return <View style={styles.container}>{renderedContent}</View>;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  code: {
    fontFamily: 'Menlo',
    color: '#000000',
  },
});
