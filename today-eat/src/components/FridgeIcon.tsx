import React from 'react';
import Svg, { Rect, Line, Circle } from 'react-native-svg';

interface Props {
  size?: number;
  color?: string;
  focused?: boolean;
}

// 커스텀 냉장고 SVG 아이콘
export default function FridgeIcon({ size = 24, color = '#8E8E93', focused = false }: Props) {
  const strokeWidth = focused ? 2.2 : 1.8;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 냉장고 본체 */}
      <Rect
        x={4} y={2} width={16} height={20} rx={2}
        stroke={color} strokeWidth={strokeWidth}
        fill={focused ? color : 'none'}
        fillOpacity={focused ? 0.1 : 0}
      />
      {/* 냉동실/냉장실 구분선 */}
      <Line x1={4} y1={9} x2={20} y2={9} stroke={color} strokeWidth={strokeWidth} />
      {/* 냉동실 손잡이 */}
      <Line x1={14} y1={5} x2={14} y2={7} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      {/* 냉장실 손잡이 */}
      <Line x1={14} y1={12} x2={14} y2={15} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}
