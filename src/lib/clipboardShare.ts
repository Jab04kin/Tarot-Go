import * as Clipboard from "expo-clipboard";
import { Platform, Share } from "react-native";

export async function copyText(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}

export async function readClipboardText(): Promise<string> {
  try {
    return (await Clipboard.getStringAsync()) ?? "";
  } catch {
    return "";
  }
}

export async function sharePlainText(message: string, title?: string): Promise<void> {
  const t = title ?? "Tarot Go";
  if (Platform.OS === "web") {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await navigator.share({ title: t, text: message });
      return;
    }
    await copyText(message);
    return;
  }
  await Share.share({ message, title: t });
}
