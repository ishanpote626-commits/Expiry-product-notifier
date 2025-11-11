import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { Bell, Trash2, Info, Shield } from 'lucide-react-native';
import { storageService } from '../../services/storage';
import { notificationService } from '../../services/notifications';

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [totalProducts, setTotalProducts] = useState(0);
  const [scheduledNotifications, setScheduledNotifications] = useState(0);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationsEnabled(status === 'granted');

    const products = await storageService.getProducts();
    setTotalProducts(products.length);

    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    setScheduledNotifications(notifications.length);
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await notificationService.requestPermissions();
      setNotificationsEnabled(granted);
      if (granted) {
        await notificationService.checkAndScheduleAllNotifications();
        Alert.alert('Success', 'Notifications enabled successfully!');
        await loadSettings();
      } else {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings to receive expiry alerts.'
        );
      }
    } else {
      Alert.alert(
        'Disable Notifications',
        'Are you sure you want to disable expiry notifications?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: () => setNotificationsEnabled(false),
          },
        ]
      );
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all products and notifications. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            await storageService.saveProducts([]);
            await Notifications.cancelAllScheduledNotificationsAsync();
            await loadSettings();
            Alert.alert('Success', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  const handleTestNotification = async () => {
    if (!notificationsEnabled) {
      Alert.alert('Error', 'Please enable notifications first.');
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: '✅ Test Notification',
        body: 'Your notifications are working correctly!',
        sound: true,
      },
      trigger: { seconds: 2 },
    });

    Alert.alert('Test Sent', 'You should receive a test notification in 2 seconds.');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>Manage your preferences</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>

          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <Bell color="#3B82F6" size={22} />
                <View style={styles.settingText}>
                  <Text style={styles.settingTitle}>Expiry Alerts</Text>
                  <Text style={styles.settingDescription}>
                    Receive notifications before products expire
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: '#E2E8F0', true: '#93C5FD' }}
                thumbColor={notificationsEnabled ? '#3B82F6' : '#CBD5E1'}
              />
            </View>
          </View>

          {notificationsEnabled && (
            <TouchableOpacity style={styles.testButton} onPress={handleTestNotification}>
              <Text style={styles.testButtonText}>Send Test Notification</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistics</Text>

          <View style={styles.card}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Total Products</Text>
              <Text style={styles.statValue}>{totalProducts}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Scheduled Notifications</Text>
              <Text style={styles.statValue}>{scheduledNotifications}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>

          <View style={styles.card}>
            <View style={styles.infoRow}>
              <Info color="#64748B" size={20} />
              <Text style={styles.infoText}>
                You'll receive notifications 2 weeks and 1 week before your products expire.
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Shield color="#64748B" size={20} />
              <Text style={styles.infoText}>
                All your data is stored locally on your device for privacy.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>

          <TouchableOpacity style={styles.dangerButton} onPress={handleClearAllData}>
            <Trash2 color="#DC2626" size={20} />
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Expiry Product Notifier v1.0.0</Text>
          <Text style={styles.footerSubtext}>Made with care for your peace of mind</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 13,
    color: '#64748B',
  },
  testButton: {
    marginTop: 12,
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  testButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 15,
    color: '#475569',
  },
  statValue: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  dangerButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#DC2626',
  },
  footer: {
    marginTop: 32,
    marginBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#CBD5E1',
  },
});
