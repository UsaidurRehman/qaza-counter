import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CommonActions, CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppCard } from '../components/AppCard';
import { NumberStepperInput } from '../components/NumberStepperInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { useQaza } from '../context/QazaContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { FONT_SIZES, FONT_WEIGHTS, RADII, SPACING } from '../theme/spacing';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'AppSettings'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function AppSettingsScreen({ navigation }: Props) {
  const {
    state,
    colors,
    setDailyTarget,
    toggleTheme,
    exportBackup,
    importBackup,
    resetAllData,
  } = useQaza();

  const [backupText, setBackupText] = useState<string>('');
  const [showBackupBox, setShowBackupBox] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const isDark = state.settings.themeMode === 'dark';

  const handleExport = async () => {
    const json = exportBackup();
    setBackupText(json);
    setShowBackupBox(true);
    try {
      await Clipboard.setStringAsync(json);
      setStatusMessage('Backup JSON generated and copied to clipboard.');
    } catch {
      setStatusMessage('Backup JSON generated below.');
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      setBackupText(text);
      setShowBackupBox(true);
      setStatusMessage('Pasted text from clipboard. Tap Restore Backup to apply.');
    } catch {
      setStatusMessage('Unable to read clipboard automatically.');
    }
  };

const handleRestore = () => {
    if (!backupText.trim()) {
      setStatusMessage('Paste or export valid backup JSON first.');
      return;
    }

    const success = importBackup(backupText.trim());
    if (success) {
      setShowBackupBox(false);
      setBackupText('');
      setStatusMessage('Backup restored successfully!');
    } else {
      setStatusMessage('Invalid backup JSON. Please check the format and try again.');
    }
  };

 const handleResetConfirm = () => {
  Alert.alert(
    'Reset All Qaza Data?',
    'This will erase all remaining counts, completed counts, history logs, and reset settings to defaults.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset Everything',
        style: 'destructive',
        onPress: async () => {
          await resetAllData();
          setStatusMessage('All Qaza data has been reset.');
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'InitialSetup' }],
            }),
          );
        },
      },
    ],
  );
};

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {statusMessage && (
        <AppCard colors={colors} style={styles.statusCard}>
          <Text style={[styles.statusText, { color: colors.primary }]}>
            {statusMessage}
          </Text>
        </AppCard>
      )}

      {/* Appearance & Daily Target */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Appearance & Goal
        </Text>

        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
              Dark Theme
            </Text>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>
              Current mode: {isDark ? 'Dark' : 'Light'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primarySoft }}
            thumbColor={isDark ? colors.primary : colors.textSecondary}
          />
        </View>

        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={[styles.itemTitle, { color: colors.textPrimary }]}>
              Daily Qaza Target
            </Text>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>
              Prayers per day (1–50)
            </Text>
          </View>
          <NumberStepperInput
            value={state.settings.dailyTarget}
            min={1}
            max={50}
            onChange={setDailyTarget}
            colors={colors}
          />
        </View>
      </AppCard>

      {/* Counters & Reminders Navigation */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Counters & Reminders
        </Text>
        <PrimaryButton
          title="Edit Remaining Prayer Counts"
          variant="secondary"
          onPress={() => navigation.navigate('InitialSetup', { isEditing: true })}
          colors={colors}
        />
        <PrimaryButton
          title="Manage Reminder Schedules"
          variant="secondary"
          onPress={() => navigation.navigate('ReminderSettings')}
          colors={colors}
        />
      </AppCard>

      {/* Backup & Restore */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Backup & Restore
        </Text>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          Export your Qaza counts and history as JSON, or restore from a saved backup.
        </Text>

        <View style={styles.twoBtnRow}>
          <PrimaryButton
            title="Export JSON"
            onPress={handleExport}
            style={styles.halfBtn}
            colors={colors}
          />
          <PrimaryButton
            title="Paste JSON"
            variant="secondary"
            onPress={handlePasteFromClipboard}
            style={styles.halfBtn}
            colors={colors}
          />
        </View>

        {showBackupBox && (
          <>
            <TextInput
              value={backupText}
              onChangeText={setBackupText}
              multiline
              placeholder="Backup JSON appears here..."
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.jsonInput,
                {
                  color: colors.textPrimary,
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                },
              ]}
            />
            <PrimaryButton
              title="Restore From JSON"
              variant="secondary"
              onPress={handleRestore}
              colors={colors}
            />
          </>
        )}
      </AppCard>

      {/* Danger Zone */}
      <AppCard colors={colors} style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.danger }]}>
          Danger Zone
        </Text>
        <Text style={[styles.caption, { color: colors.textSecondary }]}>
          Permanently clears all saved Qaza counts, history logs, and statistics.
        </Text>
        <PrimaryButton
          title="Reset All Data"
          variant="danger"
          onPress={handleResetConfirm}
          colors={colors}
        />
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  statusCard: { paddingVertical: SPACING.sm + 2 },
  statusText: { fontSize: FONT_SIZES.caption, fontWeight: FONT_WEIGHTS.semiBold },
  card: { gap: SPACING.md },
  sectionTitle: { fontSize: FONT_SIZES.h2, fontWeight: FONT_WEIGHTS.semiBold },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  flex1: { flex: 1, gap: 2 },
  itemTitle: { fontSize: FONT_SIZES.body, fontWeight: FONT_WEIGHTS.semiBold },
  caption: { fontSize: FONT_SIZES.caption, lineHeight: 18 },
  twoBtnRow: { flexDirection: 'row', gap: SPACING.sm },
  halfBtn: { flex: 1 },
  jsonInput: {
    minHeight: 130,
    maxHeight: 220,
    borderWidth: 1,
    borderRadius: RADII.sm,
    padding: SPACING.sm,
    fontSize: 12,
    textAlignVertical: 'top',
  },
});