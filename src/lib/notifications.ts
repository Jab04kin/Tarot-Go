import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

let configured = false;

export function configureNotificationHandler(): void {
  if (configured || Platform.OS === "web") return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestNotifPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function cancelAllScheduled(): Promise<void> {
  if (Platform.OS === "web") return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "default",
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function scheduleDailyTarot(hour: number, minute: number): Promise<void> {
  if (Platform.OS === "web") return;
  await ensureAndroidChannel();
  await cancelAllScheduled();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Tarot Go",
      body: "Загляни в карту дня",
      ...(Platform.OS === "android" ? { channelId: "default" } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}
