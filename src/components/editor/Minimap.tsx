import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Canvas, Rect, Group } from '@shopify/react-native-skia';

interface MinimapProps {
  code: string;
  currentLine?: number;
  visibleLines?: { start: number; end: number };
  onLinePress?: (line: number) => void;
  width?: number;
  height?: number;
}

export const Minimap: React.FC<MinimapProps> = ({
  code,
  currentLine = 0,
  visibleLines = { start: 0, end: 50 },
  onLinePress,
  width = 100,
  height = 600,
}) => {
  const lines = useMemo(() => code.split('\n'), [code]);

  const lineHeight = useMemo(() => {
    return Math.max(1, height / lines.length);
  }, [height, lines.length]);

  const renderMinimapContent = () => {
    const rects: Array<{ x: number; y: number; width: number; height: number; color: string }> = [];

    lines.forEach((line, index) => {
      const y = index * lineHeight;
      const trimmedLine = line.trim();

      if (trimmedLine.length === 0) {
        // Empty line - light gray
        rects.push({
          x: 0,
          y,
          width: 2,
          height: lineHeight,
          color: '#E5E5E7',
        });
      } else {
        // Calculate line density (characters per line)
        const density = Math.min(1, trimmedLine.length / 80);
        const lineWidth = Math.max(4, width * density * 0.9);

        // Determine color based on content
        let color = '#3C3C43'; // Default dark gray

        if (trimmedLine.startsWith('//') || trimmedLine.startsWith('#')) {
          color = '#8E8E93'; // Comments - gray
        } else if (
          trimmedLine.includes('function') ||
          trimmedLine.includes('class') ||
          trimmedLine.includes('const') ||
          trimmedLine.includes('let') ||
          trimmedLine.includes('var')
        ) {
          color = '#007AFF'; // Keywords - blue
        } else if (trimmedLine.includes('{') || trimmedLine.includes('}')) {
          color = '#5856D6'; // Brackets - purple
        }

        rects.push({
          x: 4,
          y,
          width: lineWidth,
          height: Math.max(1, lineHeight),
          color,
        });
      }
    });

    return rects;
  };

  const minimapRects = useMemo(() => renderMinimapContent(), [lines, lineHeight, width]);

  const handlePress = (y: number) => {
    const lineNumber = Math.floor(y / lineHeight);
    if (onLinePress && lineNumber >= 0 && lineNumber < lines.length) {
      onLinePress(lineNumber);
    }
  };

  return (
    <View style={[styles.container, { width, height }]}>
      <TouchableOpacity
        activeOpacity={1}
        onPress={(event) => {
          const { locationY } = event.nativeEvent;
          handlePress(locationY);
        }}
        style={styles.touchable}
      >
        <Canvas style={{ width, height }}>
          <Group>
            {/* Render all line rectangles */}
            {minimapRects.map((rect, index) => (
              <Rect
                key={`line-${index}`}
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                color={rect.color}
              />
            ))}

            {/* Highlight current line */}
            {currentLine >= 0 && currentLine < lines.length && (
              <Rect
                x={0}
                y={currentLine * lineHeight}
                width={width}
                height={Math.max(2, lineHeight)}
                color="rgba(255, 149, 0, 0.3)"
              />
            )}

            {/* Visible area indicator */}
            <Rect
              x={0}
              y={visibleLines.start * lineHeight}
              width={4}
              height={(visibleLines.end - visibleLines.start) * lineHeight}
              color="rgba(0, 122, 255, 0.5)"
            />
          </Group>
        </Canvas>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F5F7',
    borderLeftWidth: 1,
    borderLeftColor: '#C7C7CC',
    overflow: 'hidden',
  },
  touchable: {
    flex: 1,
  },
});
