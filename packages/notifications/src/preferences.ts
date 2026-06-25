export type NotificationPreference = {
  patronId: string;
  holdAvailable: boolean;
  dueSoon: boolean;
  overdue: boolean;
  eventConfirmation: boolean;
  eventReminder: boolean;
  accountNotifications: boolean;
};

export interface NotificationPreferenceManager {
  get(patronId: string): Promise<NotificationPreference | null>;
  update(patronId: string, prefs: Partial<Omit<NotificationPreference, "patronId">>): Promise<NotificationPreference>;
}
