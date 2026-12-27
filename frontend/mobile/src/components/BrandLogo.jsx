import { Image } from "expo-image";

const LOGO_SOURCE = require("../../assets/logo.png");

export function BrandLogo({ size = 34 }) {
  return (
    <Image
      source={LOGO_SOURCE}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      contentFit="contain"
      accessibilityLabel="Cutting Edge Enterprises logo"
    />
  );
}

