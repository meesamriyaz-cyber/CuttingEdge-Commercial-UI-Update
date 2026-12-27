import Svg, { Path, Rect } from "react-native-svg";

export function BrandLogo({ size = 34, color = "#38BDF8", bg = "rgba(56, 189, 248, 0.14)" }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Rect width="40" height="40" rx="12" fill={bg} />
      <Path
        d="M27.5 13.5H16.5L11.5 20L16.5 26.5H27.5"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M19 20H28.5"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </Svg>
  );
}
