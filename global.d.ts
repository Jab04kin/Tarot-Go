declare module "*.json" {
  const value: Record<string, unknown>;
  export default value;
}

declare module "*.png" {
  import type { ImageSourcePropType } from "react-native";
  const value: ImageSourcePropType;
  export default value;
}
