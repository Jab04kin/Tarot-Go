import Constants from "expo-constants";
import { Platform } from "@/lib/platform";

type NotificationsMod = typeof import("expo-notifications");

function isExpoGoAndroid(): boolean {
  return Platform.OS === "android" && Constants.appOwnership === "expo";
}

function notificationsModule(): NotificationsMod | null {
  if (Platform.OS === "web" || isExpoGoAndroid()) return null;
  return require("expo-notifications") as NotificationsMod;
}

let configured = false;

export function configureNotificationHandler(): void {
  if (configured) return;
  configured = true;
  const Notifications = notificationsModule();
  if (!Notifications) return;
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
  if (Platform.OS === "web" || isExpoGoAndroid()) return false;
  const Notifications = notificationsModule();
  if (!Notifications) return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function cancelAllScheduled(): Promise<void> {
  if (Platform.OS === "web" || isExpoGoAndroid()) return;
  const Notifications = notificationsModule();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== "android" || isExpoGoAndroid()) return;
  const Notifications = notificationsModule();
  if (!Notifications) return;
  await Notifications.setNotificationChannelAsync("default", {
    name: "default",
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function scheduleDailyTarot(hour: number, minute: number): Promise<void> {
  if (Platform.OS === "web" || isExpoGoAndroid()) return;
  const Notifications = notificationsModule();
  if (!Notifications) return;
  await ensureAndroidChannel();
  await cancelAllScheduled();
  const androidExtra =
    Platform.OS === "android" ? { channelId: "default" as const } : {};
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Tarot Go",
      body: "Загляни в карту дня",
      ...androidExtra,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Tarot Go",
      body: "Новая колода недели — открой раздел «Неделя»",
      ...androidExtra,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 2,
      hour,
      minute,
    },
  });
}
