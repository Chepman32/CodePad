import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Pressable,
} from 'react-native';
import { useSettingsStore } from '@stores/settingsStore';
import { useIAPStore } from '@stores/iapStore';
import { Switch } from '@components/ui/Switch';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { spacing, typography, borderRadius } from '@constants/theme';

export const SettingsScreen: React.FC = () => {
  const settings = useSettingsStore();
  const { isPro, products, purchaseProduct } = useIAPStore();

  const SettingRow: React.FC<{
    label: string;
    value: any;
    onValueChange: (value: any) => void;
    type: 'switch' | 'number' | 'select';
    options?: string[];
  }> = ({ label, value, onValueChange, type, options }) => (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      {type === 'switch' && (
        <Switch value={value} onValueChange={onValueChange} />
      )}
      {type === 'number' && (
        <View style={styles.numberInput}>
          <Pressable
            style={styles.numberButton}
            onPress={() => onValueChange(Math.max(8, value - 1))}
          >
            <Text style={styles.numberButtonText}>-</Text>
          </Pressable>
          <Text style={styles.numberValue}>{value}</Text>
          <Pressable
            style={styles.numberButton}
            onPress={() => onValueChange(Math.min(32, value + 1))}
          >
            <Text style={styles.numberButtonText}>+</Text>
          </Pressable>
        </View>
      )}
      {type === 'select' && options && (
        <View style={styles.selectInput}>
          {options.map((option) => (
            <Pressable
              key={option}
              style={[
                styles.selectOption,
                value === option && styles.selectOptionActive,
              ]}
              onPress={() => onValueChange(option)}
            >
              <Text
                style={[
                  styles.selectOptionText,
                  value === option && styles.selectOptionTextActive,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.title}>Settings</Text>

        {!isPro && (
          <Card style={styles.proCard}>
            <Text style={styles.proTitle}>Upgrade to Pro</Text>
            <Text style={styles.proDescription}>
              Unlock advanced grammars, premium themes, and unlimited snippets
            </Text>
            {products.slice(0, 2).map((product) => (
              <Button
                key={product.productId}
                title={`${product.title} - ${product.price}`}
                onPress={() => purchaseProduct(product.productId)}
                style={styles.proButton}
              />
            ))}
          </Card>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <Card>
            <SettingRow
              label="Theme"
              value={settings.theme}
              onValueChange={(value) => settings.updateSetting('theme', value)}
              type="select"
              options={['auto', 'light', 'dark']}
            />
            <SettingRow
              label="Font Size"
              value={settings.fontSize}
              onValueChange={(value) => settings.updateSetting('fontSize', value)}
              type="number"
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Editor</Text>
          <Card>
            <SettingRow
              label="Tab Size"
              value={settings.tabSize}
              onValueChange={(value) => settings.updateSetting('tabSize', value)}
              type="number"
            />
            <SettingRow
              label="Auto Save"
              value={settings.autoSave}
              onValueChange={(value) => settings.updateSetting('autoSave', value)}
              type="switch"
            />
            <SettingRow
              label="Line Numbers"
              value={settings.lineNumbers}
              onValueChange={(value) => settings.updateSetting('lineNumbers', value)}
              type="switch"
            />
            <SettingRow
              label="Minimap"
              value={settings.minimap}
              onValueChange={(value) => settings.updateSetting('minimap', value)}
              type="switch"
            />
            <SettingRow
              label="Word Wrap"
              value={settings.wordWrap}
              onValueChange={(value) => settings.updateSetting('wordWrap', value)}
              type="switch"
            />
            <SettingRow
              label="Syntax Highlighting"
              value={settings.syntaxHighlighting}
              onValueChange={(value) =>
                settings.updateSetting('syntaxHighlighting', value)
              }
              type="switch"
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Button
            title="Reset All Settings"
            variant="outline"
            onPress={settings.resetSettings}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
  },
  scroll: {
    flex: 1,
  },
  title: {
    ...typography.largeTitle,
    color: '#000000',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.headline,
    color: '#000000',
    marginBottom: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  settingLabel: {
    ...typography.body,
    color: '#000000',
  },
  numberInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  numberButton: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.md,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  numberValue: {
    ...typography.body,
    color: '#000000',
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
  },
  selectInput: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  selectOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: '#F5F5F7',
  },
  selectOptionActive: {
    backgroundColor: '#007AFF',
  },
  selectOptionText: {
    ...typography.subheadline,
    color: '#8E8E93',
    textTransform: 'capitalize',
  },
  selectOptionTextActive: {
    color: '#FFFFFF',
  },
  proCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: '#007AFF',
  },
  proTitle: {
    ...typography.title2,
    color: '#FFFFFF',
    marginBottom: spacing.sm,
  },
  proDescription: {
    ...typography.body,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: spacing.lg,
  },
  proButton: {
    marginTop: spacing.sm,
    backgroundColor: '#FFFFFF',
  },
});
