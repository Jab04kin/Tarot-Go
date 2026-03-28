export function configureNotificationHandler(): void {}

export async function requestNotifPermission(): Promise<boolean> {
  return false;
}

export async function cancelAllScheduled(): Promise<void> {}

export async function ensureAndroidChannel(): Promise<void> {}

export async function scheduleDailyTarot(
  _hour: number,
  _minute: number
): Promise<void> {}
