const RN_VIEW_DOM_OMIT = new Set<string>([
  "accessible",
  "accessibilityActions",
  "accessibilityElementsHidden",
  "accessibilityHint",
  "accessibilityIgnoresInvertColors",
  "accessibilityLabel",
  "accessibilityLanguage",
  "accessibilityLiveRegion",
  "accessibilityRole",
  "accessibilityState",
  "accessibilityValue",
  "accessibilityViewIsModal",
  "collapsable",
  "hitSlop",
  "importantForAccessibility",
  "nativeID",
  "needsOffscreenAlphaCompositing",
  "onAccessibilityAction",
  "onAccessibilityEscape",
  "onAccessibilityTap",
  "onLayout",
  "onMagicTap",
  "removeClippedSubviews",
  "shouldRasterizeIOS",
  "tvParallaxProperties",
  "testID",
]);

export function stripRnViewPropsForDom(
  props: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(props)) {
    if (!RN_VIEW_DOM_OMIT.has(key)) {
      out[key] = props[key];
    }
  }
  return out;
}
