import React from 'react';
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBackgroundMusic } from '@/hooks/use-background-music';
import { playTouchTapSound } from '@/utils/sound-effects';

export type AppPage =
  | 'countdown'
  | 'balloons'
  | 'chapters'
  | 'giftbox'
  | 'scratchcard'
  | 'sistergames'
  | 'birthdaycake';

interface TabDefinition {
  key: AppPage;
  label: string;
}

const TABS: TabDefinition[] = [
  { key: 'countdown', label: 'Timer' },
  { key: 'balloons', label: 'Balloons' },
  { key: 'chapters', label: 'Chapters' },
  { key: 'giftbox', label: 'Gift' },
  { key: 'scratchcard', label: 'Scratch' },
  { key: 'sistergames', label: 'Games' },
  { key: 'birthdaycake', label: 'Cake' },
];

interface BirthdayTabBarProps {
  currentPage: AppPage;
  maxUnlockedIndex: number;
  onSelectTab: (page: AppPage) => void;
}

export const BirthdayTabBar: React.FC<BirthdayTabBarProps> = ({
  currentPage,
  maxUnlockedIndex,
  onSelectTab,
}) => {
  const insets = useSafeAreaInsets();
  const { isMuted, toggleMute } = useBackgroundMusic();

  const handleToggleMusic = () => {
    playTouchTapSound();
    toggleMute();
  };

  const handleTabPress = (tabKey: AppPage, index: number) => {
    if (tabKey === currentPage) return;
    if (index > maxUnlockedIndex) {
      // Locked tab - cannot skip ahead!
      if (Platform.OS !== 'web') {
        try {
          Vibration.vibrate(30);
        } catch {
          // Ignore
        }
      }
      return;
    }

    playTouchTapSound();
    if (Platform.OS !== 'web') {
      try {
        Vibration.vibrate(10);
      } catch {
        // Ignore
      }
    }
    onSelectTab(tabKey);
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}>
      <View style={styles.barContent}>
        <View style={styles.dotsRow}>
          {TABS.map((tab, index) => {
            const isActive = currentPage === tab.key;
            const isUnlocked = index <= maxUnlockedIndex;

            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={isUnlocked ? 0.65 : 1}
                disabled={!isUnlocked}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: isActive, disabled: !isUnlocked }}
                onPress={() => handleTabPress(tab.key, index)}
                style={styles.dotTouchTarget}>
                <View
                  style={[
                    styles.dot,
                    isActive
                      ? styles.dotActive
                      : isUnlocked
                      ? styles.dotUnlocked
                      : styles.dotLocked,
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleToggleMusic}
          accessibilityRole="button"
          accessibilityLabel={
            isMuted ? 'Unmute background music' : 'Mute background music'
          }
          style={[
            styles.musicButton,
            isMuted && styles.musicButtonMuted,
          ]}>
          <Feather
            name={isMuted ? 'volume-x' : 'volume-2'}
            size={15}
            color={isMuted ? '#8D8078' : '#7A4537'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    backgroundColor: '#FCF9F5',
    borderTopWidth: 1,
    borderTopColor: '#F0E4D8',
    paddingTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  musicButton: {
    position: 'absolute',
    right: 16,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F6EAE1',
    borderWidth: 1,
    borderColor: '#EAD4C5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  musicButtonMuted: {
    backgroundColor: '#F3EEEA',
    borderColor: '#E2DAD4',
  },
  dotTouchTarget: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    borderRadius: 5,
  },
  dotActive: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#261C18',
  },
  dotUnlocked: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#8D8078',
  },
  dotLocked: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#D6CEC7',
  },
});
