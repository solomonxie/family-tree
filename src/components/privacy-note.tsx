import { useEffect, useState } from 'react';
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isDemo, PRIVACY_SEEN } from '@/storage/profile';
import * as repo from '@/storage/repo';
import { Button } from './button';
import { ThemedText } from './themed-text';

export const SOURCE_URL = 'https://github.com/solomonxie/family-tree';

export const openSource = () => Linking.openURL(SOURCE_URL).catch(() => {});

function Item({ icon, tint, title, detail, link }: { icon: string; tint: string; title: string; detail: string; link?: boolean }) {
  const theme = useTheme();
  return (
    <View style={styles.item}>
      <View style={[styles.itemIcon, { backgroundColor: tint }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ThemedText type="subhead">{icon}</ThemedText>
      </View>
      <View style={styles.itemText}>
        <ThemedText type="headline">{title}</ThemedText>
        <ThemedText type="subhead" themeColor="textSecondary">
          {detail}
        </ThemedText>
        {link ? (
          <Pressable onPress={openSource} accessibilityRole="link" hitSlop={10}>
            <ThemedText type="subhead" style={{ color: theme.accent }}>
              github.com/solomonxie/family-tree
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function PrivacyNote({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const theme = useTheme();
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      allowSwipeDismissal
      onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'bottom']} style={[styles.fill, { backgroundColor: theme.backgroundElement }]}>
        {Platform.OS === 'ios' ? <View style={[styles.grabber, { backgroundColor: theme.border }]} /> : null}
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.lock, { backgroundColor: theme.backgroundSelected }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <ThemedText type="title">🔒</ThemedText>
          </View>
          <ThemedText type="title" style={styles.center}>
            {'Your family stays\non this phone'}
          </ThemedText>
          <ThemedText type="subhead" themeColor="textSecondary" style={[styles.center, styles.sub]}>
            Family Tree works offline. No account, no ads, no tracking.
          </ThemedText>
          <Item
            icon="📱"
            tint="rgba(59,130,246,0.2)"
            title="Kept on your device"
            detail="People, photos and trees are stored here. There are no Family Tree servers."
          />
          {Platform.OS === 'ios' ? (
            <Item
              icon="☁️"
              tint="rgba(139,92,246,0.2)"
              title="Your own iCloud, on by default"
              detail="One backup zip in your iCloud Drive, updated daily after changes and when you delete a tree. Turn it off in Settings."
            />
          ) : null}
          <Item icon="🌐" tint="rgba(234,179,8,0.2)" title="No network calls" detail="The app makes no internet requests of its own." />
          <Item icon="🧑‍💻" tint="rgba(52,211,153,0.2)" title="Open source" detail="Anyone can read the code and check these promises." link />
        </ScrollView>
        <View style={styles.footer}>
          <Button kind="primary" title="Got it" onPress={onClose} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function FirstLaunchPrivacyNote() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (isDemo() || repo.getSetting(PRIVACY_SEEN) === '1') return;
    // A launch by deep link is how screenshots are taken.
    Linking.getInitialURL()
      .then(url => !url && setVisible(true))
      .catch(() => setVisible(true));
  }, []);
  const close = () => {
    repo.setSetting(PRIVACY_SEEN, '1');
    setVisible(false);
  };
  return <PrivacyNote visible={visible} onClose={close} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grabber: { width: 36, height: 5, borderRadius: 3, alignSelf: 'center', marginTop: Spacing.two },
  content: { paddingHorizontal: Spacing.four, paddingTop: Spacing.four, paddingBottom: Spacing.three },
  lock: { width: 56, height: 56, borderRadius: 16, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  center: { textAlign: 'center' },
  sub: { marginTop: Spacing.two, marginBottom: Spacing.four },
  item: { flexDirection: 'row', gap: 12, marginBottom: Spacing.three },
  itemIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  itemText: { flex: 1, gap: 2 },
  footer: { paddingHorizontal: Spacing.four, paddingVertical: Spacing.three },
});
