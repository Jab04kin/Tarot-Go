import { Alert, Platform } from "@/lib/platform";

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (
      Platform.OS === "web" &&
      typeof navigator !== "undefined" &&
      navigator.clipboard?.writeText
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    Alert.alert("Дата расклада", text, [{ text: "OK" }]);
    return false;
  } catch {
    return false;
  }
}
