import Svg, { Circle, Line, Path, Rect } from "react-native-svg";
import type { CalculatorId } from "@/features/home-calc/calculators";

export function CalculatorIllustration({
  id,
  primary,
  soft,
  accent,
}: {
  id: CalculatorId;
  primary: string;
  soft: string;
  accent: string;
}) {
  switch (id) {
    case "paint":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* Paint roller */}
          <Rect x="12" y="10" width="22" height="9" rx="3" fill={primary} />
          <Path
            d="M34 14.5H39C40.1 14.5 41 15.4 41 16.5V21C41 22.1 40.1 23 39 23H26V28"
            stroke={primary}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <Rect x="23" y="28" width="6" height="8" rx="2" fill={accent} stroke={primary} strokeWidth="1.6" />
        </Svg>
      );
    case "flooring":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* Plank grid */}
          <Rect x="11" y="11" width="16" height="6" rx="1.5" fill={primary} />
          <Rect x="29" y="11" width="16" height="6" rx="1.5" fill={accent} stroke={primary} strokeWidth="1.4" />
          <Rect x="11" y="19" width="10" height="6" rx="1.5" fill={accent} stroke={primary} strokeWidth="1.4" />
          <Rect x="23" y="19" width="22" height="6" rx="1.5" fill={primary} />
          <Rect x="11" y="27" width="20" height="6" rx="1.5" fill={primary} />
          <Rect x="33" y="27" width="12" height="6" rx="1.5" fill={accent} stroke={primary} strokeWidth="1.4" />
        </Svg>
      );
    case "concrete":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* 3D slab / block */}
          <Path d="M13 18L28 11L43 18L28 25L13 18Z" fill={accent} stroke={primary} strokeWidth="1.6" />
          <Path d="M13 18V27L28 34V25L13 18Z" fill={primary} />
          <Path d="M43 18V27L28 34V25L43 18Z" fill={primary} fillOpacity="0.72" />
        </Svg>
      );
    case "wood":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* Timber beam + grain */}
          <Rect x="11" y="13" width="26" height="18" rx="3" fill={accent} stroke={primary} strokeWidth="1.6" />
          <Circle cx="37" cy="22" r="7" fill={soft} stroke={primary} strokeWidth="1.6" />
          <Circle cx="37" cy="22" r="2.8" stroke={primary} strokeWidth="1.4" />
          <Line x1="15" y1="18" x2="26" y2="18" stroke={primary} strokeWidth="1.5" strokeLinecap="round" />
          <Line x1="15" y1="22" x2="24" y2="22" stroke={primary} strokeWidth="1.5" strokeLinecap="round" />
          <Line x1="15" y1="26" x2="27" y2="26" stroke={primary} strokeWidth="1.5" strokeLinecap="round" />
        </Svg>
      );
    case "fence":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* Fence pickets & rails */}
          <Line x1="11" y1="19" x2="45" y2="19" stroke={primary} strokeWidth="2" />
          <Line x1="11" y1="28" x2="45" y2="28" stroke={primary} strokeWidth="2" />
          <Path d="M13 14L16 11L19 14V33H13V14Z" fill={primary} />
          <Path d="M25 14L28 11L31 14V33H25V14Z" fill={accent} stroke={primary} strokeWidth="1.5" />
          <Path d="M37 14L40 11L43 14V33H37V14Z" fill={primary} />
        </Svg>
      );
    case "renovation":
      return (
        <Svg width={56} height={44} viewBox="0 0 56 44" fill="none">
          <Rect x="2" y="4" width="52" height="36" rx="10" fill={soft} />
          {/* Architectural square & blueprint */}
          <Path
            d="M14 12V32H40"
            stroke={primary}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="20" y="13" width="18" height="13" rx="2.5" fill={accent} stroke={primary} strokeWidth="1.6" />
          <Line x1="24" y1="18" x2="34" y2="18" stroke={primary} strokeWidth="1.6" strokeLinecap="round" />
          <Line x1="24" y1="22" x2="31" y2="22" stroke={primary} strokeWidth="1.6" strokeLinecap="round" />
        </Svg>
      );
  }
}
