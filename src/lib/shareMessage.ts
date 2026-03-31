import { Platform, Share } from "@/lib/platform";

import { copyToClipboard } from "./clipboardCopy";

export async function shareMessage(message: string): Promise<void> {
  if (Platform.OS !== "web") {
    await Share.share({ message });
    return;
  }
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ text: message });
      return;
    } catch {
      // отмена или не поддерживается
    }
  }
  await copyToClipboard(message);
}
