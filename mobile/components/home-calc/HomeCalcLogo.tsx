import Svg, { Path, Rect } from "react-native-svg";

export function HomeCalcLogo({
  size = 44,
  primaryColor = "#1B4D3E",
  accentColor = "#E3EFE8",
  warmColor = "#FAF8F4",
}: {
  size?: number;
  primaryColor?: string;
  accentColor?: string;
  warmColor?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect width="48" height="48" rx="14" fill={primaryColor} />
      {/* Architectural roof + house silhouette */}
      <Path
        d="M11 23.5L24 12L37 23.5V35C37 36.1046 36.1046 37 35 37H13C11.8954 37 11 36.1046 11 35V23.5Z"
        fill={warmColor}
      />
      {/* Precision ruler / blueprint grid inside */}
      <Rect x="16" y="24" width="16" height="9" rx="2" fill={accentColor} />
      <Path
        d="M19 24V27.5M22.5 24V26.5M26 24V27.5M29.5 24V26.5"
        stroke={primaryColor}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <Path
        d="M20 30.5H28"
        stroke={primaryColor}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}
