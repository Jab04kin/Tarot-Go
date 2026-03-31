# gluestack-ui: мэппинг примитивов Tarot-Go

Источник цветов и теней для StyleSheet: `src/theme/palettes.ts` + `ThemeContext`. Семантика для NativeWind: `global.css` (`--primary`, `--foreground`, …) в одном контракте с `ThemeColors`.

**Гибрид (Expo web + native):** экраны, фичевые компоненты и навигация не импортируют `react-native` напрямую. Используются `@/lib/platform` и `@/components/ui/*`. Ниже — канон.

| Было (RN) | Куда |
|-----------|------|
| `Platform`, `StyleSheet`, `Animated`, `Easing`, `useWindowDimensions`, `Appearance`, `Alert`, `Share` | `@/lib/platform` |
| `View` (layout) | `Box` из `@/components/ui/box` |
| `Text` | `Text` из `@/components/ui/text` |
| `Pressable` | `@/components/ui/pressable` |
| `Button` / `ButtonText` / `ButtonIcon` / `ButtonGroup` | `@/components/ui/button` |
| Карточки секций | `Card`, `CardHeader`, `CardBody`, `CardFooter` из `@/components/ui/card` |
| Иконки | `@/components/ui/icon` |
| `ScrollView` | `@/components/ui/ScrollView` (`ScreenScroll` внутри — SafeArea + этот ScrollView) |
| `FlatList` | `@/components/ui/FlatList` |
| `TextInput` | `@/components/ui/text-input` |
| `Image`, `ImageSourcePropType` | `@/components/ui/image` |
| `Switch` | `@/components/ui/switch` (`@gluestack-ui/core` + NativeWind) |

**Где `react-native` остаётся:** реализация `src/components/ui/*` (box, text, button, …), `src/lib/platform.ts` (единственная точка реэкспорта), `src/theme/applyTextDefaults.ts` (defaultProps у RN `Text`/`TextInput` для шрифта).

Провайдер: `GluestackUIProvider` (`OverlayProvider` + `ToastProvider`), тема = `ThemeProvider.mode` (`light` \| `dark`).

Справочник компонентов gluestack v5: [All Components](https://v5.gluestack.io/ui/docs/components/all-components).
