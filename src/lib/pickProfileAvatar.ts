import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";

import { Platform } from "@/lib/platform";

const AVATAR_FILENAME = "profile_avatar.jpg";

export async function pickProfileAvatarImage(): Promise<
  { uri: string } | { error: "permission_denied" } | { error: "cancelled" } | { error: "failed" }
> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    return { error: "permission_denied" };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: Platform.OS === "web" ? 0.68 : 0.82,
    base64: Platform.OS === "web",
  });

  if (result.canceled || !result.assets?.[0]) {
    return { error: "cancelled" };
  }

  const asset = result.assets[0];

  if (Platform.OS === "web") {
    if (asset.base64) {
      const mime = asset.mimeType?.includes("png") ? "image/png" : "image/jpeg";
      return { uri: `data:${mime};base64,${asset.base64}` };
    }
    if (asset.uri) {
      return { uri: asset.uri };
    }
    return { error: "failed" };
  }

  const dest = `${FileSystem.documentDirectory ?? ""}${AVATAR_FILENAME}`;
  if (!FileSystem.documentDirectory) {
    return { uri: asset.uri };
  }

  try {
    const info = await FileSystem.getInfoAsync(dest);
    if (info.exists) {
      await FileSystem.deleteAsync(dest, { idempotent: true });
    }
    await FileSystem.copyAsync({ from: asset.uri, to: dest });
    return { uri: dest };
  } catch {
    return { uri: asset.uri };
  }
}
