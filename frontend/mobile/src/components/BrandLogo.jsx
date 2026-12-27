import { Image } from "react-native";

const LOGO_SOURCE = require("../../assets/logo.png");

export function BrandLogo({ size = 34 }) {
  return (
    <Image
      source={LOGO_SOURCE}
      fadeDuration={0}
      resizeMode="contain"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      accessibilityLabel="Cutting Edge Enterprises logo"
    />
  );
}

