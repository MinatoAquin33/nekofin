import React from 'react';
import { Text } from 'react-native';

import type { StrokeTextViewProps } from './StrokeText.types';

export default function StrokeTextView({
  text,
  color = '#000000',
  strokeColor = 'transparent',
  strokeWidth = 0,
  fontSize = 16,
  fontWeight = '400',
  fontFamily = 'System',
  letterSpacing = 0,
  lineHeight,
  textAlign = 'left',
  numberOfLines,
  style,
}: StrokeTextViewProps) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          color,
          fontSize,
          fontWeight,
          fontFamily,
          letterSpacing,
          lineHeight,
          textAlign,
          textShadowColor: strokeColor,
          textShadowRadius: strokeWidth,
        },
        style,
      ]}
    >
      {text}
    </Text>
  );
}
