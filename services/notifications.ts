import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Product, storageService } from './storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const notificationService = {
  async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('expiry-alerts', {
        name: 'Expiry Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#3B82F6',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    }

    return true;
  },

  async scheduleExpiryNotifications(product: Product): Promise<void> {
    const expiryDate = new Date(product.expiryDate);
    const now = new Date();

    const twoWeeksBeforeDate = new Date(expiryDate);
    twoWeeksBeforeDate.setDate(twoWeeksBeforeDate.getDate() - 14);
    twoWeeksBeforeDate.setHours(9, 0, 0, 0);

    const oneWeekBeforeDate = new Date(expiryDate);
    oneWeekBeforeDate.setDate(oneWeekBeforeDate.getDate() - 7);
    oneWeekBeforeDate.setHours(9, 0, 0, 0);

    if (twoWeeksBeforeDate > now && !product.notifiedTwoWeeks) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⚠️ Product Expiring Soon',
          body: `${product.name} will expire in 2 weeks on ${expiryDate.toLocaleDateString()}. Stock: ${product.stock}`,
          data: { productId: product.id, type: 'two_weeks' },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.HIGH,
          vibrate: [0, 250, 250, 250],
          categoryIdentifier: 'expiry-alerts',
        },
        trigger: twoWeeksBeforeDate,
      });
    }

    if (oneWeekBeforeDate > now && !product.notifiedOneWeek) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚨 Product Expiring This Week',
          body: `${product.name} will expire in 1 week on ${expiryDate.toLocaleDateString()}. Stock: ${product.stock}`,
          data: { productId: product.id, type: 'one_week' },
          sound: 'default',
          priority: Notifications.AndroidNotificationPriority.MAX,
          vibrate: [0, 250, 250, 250],
          categoryIdentifier: 'expiry-alerts',
        },
        trigger: oneWeekBeforeDate,
      });
    }
  },

  async cancelProductNotifications(productId: string): Promise<void> {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of notifications) {
      if (notification.content.data?.productId === productId) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }
  },

  async checkAndScheduleAllNotifications(): Promise<void> {
    const products = await storageService.getProducts();
    for (const product of products) {
      await this.cancelProductNotifications(product.id);
      await this.scheduleExpiryNotifications(product);
    }
  },

  getDaysUntilExpiry(expiryDate: string): number {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  },

  getExpiryStatus(expiryDate: string): { status: 'expired' | 'critical' | 'warning' | 'good'; color: string; label: string } {
    const days = this.getDaysUntilExpiry(expiryDate);

    if (days < 0) {
      return { status: 'expired', color: '#DC2626', label: 'Expired' };
    } else if (days <= 7) {
      return { status: 'critical', color: '#EA580C', label: `${days} days left` };
    } else if (days <= 14) {
      return { status: 'warning', color: '#F59E0B', label: `${days} days left` };
    } else {
      return { status: 'good', color: '#16A34A', label: `${days} days left` };
    }
  },
};
