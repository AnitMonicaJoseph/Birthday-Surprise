import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image, ImageProps } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Line } from 'react-native-svg';

import { ConfettiShower } from './confetti-shower';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ChapterItem {
  id: string;
  side: 'left' | 'right';
  rotation: string;
  imageSource: ImageProps['source'];
  contentPosition?: ImageProps['contentPosition'];
  dateOrSubtitle: string;
  memoryNote: string;
}

// 6 Polaroid memories covering cherished sister moments
const CHAPTERS_6: ChapterItem[] = [
  {
    id: 'memory-1',
    side: 'left',
    rotation: '-3.2deg',
    imageSource: require('@/assets/images/chapter-1.jpg'),
    dateOrSubtitle: 'Sweet Smiles ✨',
    memoryNote:
      'Side by side with the brightest smiles—every moment together feels like sunshine! 🌸',
  },
  {
    id: 'memory-2',
    side: 'right',
    rotation: '3.2deg',
    imageSource: require('@/assets/images/chapter-2.jpg'),
    dateOrSubtitle: 'Festive Joy 🎅',
    memoryNote:
      'Silly hats, warm laughter, and memories we will treasure forever! 🌟',
  },
  {
    id: 'memory-3',
    side: 'left',
    rotation: '-2.5deg',
    imageSource: require('@/assets/images/chapter-3.jpg'),
    dateOrSubtitle: 'Pure Happiness 💕',
    memoryNote:
      'No matter the day, being together always brings out our happiest grins! 💖',
  },
  {
    id: 'memory-4',
    side: 'right',
    rotation: '2.8deg',
    imageSource: require('@/assets/images/chapter-4.jpg'),
    dateOrSubtitle: 'Reaching Higher 🌟',
    memoryNote:
      'Always lifting each other up and cheering for every single dream! ❤️',
  },
  {
    id: 'memory-5',
    side: 'left',
    rotation: '-2.8deg',
    imageSource: require('@/assets/images/chapter-5.jpg'),
    dateOrSubtitle: 'Best Friends Forever 👭',
    memoryNote:
      'Through every season of life, side by side with warmth and endless laughter! 🌻',
  },
  {
    id: 'memory-6',
    side: 'right',
    rotation: '3deg',
    imageSource: require('@/assets/images/chapter-6.jpg'),
    contentPosition: 'center',
    dateOrSubtitle: 'Carefree Adventures 🚲',
    memoryNote:
      'Simple rides, open roads, and the best company anyone could ever ask for! ✨',
  },
];

interface ChaptersTimelineProps {
  onBack?: () => void;
  onNext?: () => void;
  onAutoAdvance?: () => void;
}

export const ChaptersTimeline: React.FC<ChaptersTimelineProps> = ({
  onBack,
  onNext: _onNext,
  onAutoAdvance,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<ChapterItem | null>(null);

  // Automatically advance to Gift Box after 2 seconds
  useEffect(() => {
    if (!onAutoAdvance) return;
    const timer = setTimeout(() => {
      onAutoAdvance();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onAutoAdvance]);

  // Responsive Polaroid card width tailored so all 6 photos fit on one screen
  // On ~390px screen: polaroidWidth is ~116px; on smaller 360px screen: ~108px
  const isCompactScreen = SCREEN_HEIGHT < 750;
  const polaroidWidth = Math.min(SCREEN_WIDTH * 0.35, isCompactScreen ? 104 : 118);
  const polaroidImageHeight = polaroidWidth * 0.95;

  // Staggered vertical pairs: [0, 1], [2, 3], [4, 5]
  const pairs = [
    { left: CHAPTERS_6[0], right: CHAPTERS_6[1] },
    { left: CHAPTERS_6[2], right: CHAPTERS_6[3] },
    { left: CHAPTERS_6[4], right: CHAPTERS_6[5] },
  ];

  const renderPolaroidCard = (chapter: ChapterItem) => (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => setSelectedChapter(chapter)}
      style={[
        styles.polaroidCard,
        {
          width: polaroidWidth,
          transform: [{ rotate: chapter.rotation }],
        },
      ]}>
      <View
        style={[
          styles.photoFrame,
          { height: polaroidImageHeight },
        ]}>
        <Image
          source={chapter.imageSource}
          style={styles.polaroidImage}
          contentFit="cover"
          contentPosition={chapter.contentPosition ?? 'top'}
          transition={200}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={['#FFF9F2', '#FFF3E6', '#FFF0E5', '#FFFBF5']}
      locations={[0, 0.35, 0.7, 1]}
      style={styles.container}>
      {/* Celebratory floating confetti shower */}
      <ConfettiShower />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          {onBack ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onBack}
              style={styles.backButton}>
              <Feather name="arrow-left" size={20} color="#2C221E" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerSpacer} />
          )}

          <Text style={styles.headerTitle}>Little Moments, Beautiful Memories</Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* ScrollView wrapper with auto-fit content so all 6 photos appear on one screen */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={styles.timelineScrollContent}>
          <View style={styles.timelineContainer}>
            {/* Vertical Golden/Tan Dashed Line down the center */}
            <View pointerEvents="none" style={styles.centerDashedLine}>
              <Svg height="100%" width={10}>
                <Line
                  x1="5"
                  y1="10"
                  x2="5"
                  y2="600"
                  stroke="#CBB292"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              </Svg>
            </View>

            {/* 3 Staggered Rows, Each with 1 Left & 1 Right Polaroid */}
            {pairs.map((pair, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.staggeredRow}>
                {/* Left Polaroid Slot */}
                <View style={styles.leftColumn}>
                  {renderPolaroidCard(pair.left)}
                </View>

                {/* Center Horizontal Connector Branches */}
                <View pointerEvents="none" style={styles.centerConnectorArea}>
                  <Svg width={36} height={62}>
                    {/* Left Connector (higher up) */}
                    <Line
                      x1="0"
                      y1="22"
                      x2="18"
                      y2="22"
                      stroke="#CBB292"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                    {/* Right Connector (slightly lower, matching staggered angle) */}
                    <Line
                      x1="18"
                      y1="42"
                      x2="36"
                      y2="42"
                      stroke="#CBB292"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                    />
                  </Svg>
                </View>

                {/* Right Polaroid Slot (Staggered slightly lower) */}
                <View style={[styles.rightColumn, styles.rightStaggerOffset]}>
                  {renderPolaroidCard(pair.right)}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Chapter Memory Lightbox Modal */}
      {selectedChapter && (
        <Modal
          transparent
          animationType="fade"
          visible={!!selectedChapter}
          onRequestClose={() => setSelectedChapter(null)}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => setSelectedChapter(null)}
            style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Image
                source={selectedChapter.imageSource}
                style={styles.modalImage}
                contentFit="cover"
                contentPosition={selectedChapter.contentPosition ?? 'top'}
              />
              <Text style={styles.modalSubtitle}>
                {selectedChapter.dateOrSubtitle}
              </Text>
              <Text style={styles.modalNote}>{selectedChapter.memoryNote}</Text>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedChapter(null)}
                style={styles.modalCloseButton}>
                <Text style={styles.modalCloseButtonText}>Close 💖</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'android' ? 10 : 6,
    paddingBottom: 4,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerSpacer: {
    width: 32,
  },
  headerTitle: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 23,
    fontWeight: '700',
    color: '#261C18',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  timelineScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  timelineContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  centerDashedLine: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: '50%',
    marginLeft: -5,
    width: 10,
    zIndex: 1,
    alignItems: 'center',
  },
  staggeredRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginVertical: 10, // Added more comfortable vertical space
    zIndex: 2,
  },
  leftColumn: {
    flex: 1,
    alignItems: 'flex-end',
    paddingRight: 6,
  },
  rightColumn: {
    flex: 1,
    alignItems: 'flex-start',
    paddingLeft: 6,
  },
  rightStaggerOffset: {
    marginTop: 22, // Staggered lower than the left card
  },
  centerConnectorArea: {
    width: 36,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  polaroidCard: {
    backgroundColor: '#FFFFFF',
    padding: 6,
    paddingBottom: 16,
    borderRadius: 2,
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#EFE6D8',
  },
  photoFrame: {
    width: '100%',
    backgroundColor: '#EAE1D2',
    overflow: 'hidden',
  },
  polaroidImage: {
    width: '100%',
    height: '100%',
  },
  bottomPagination: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  nextBoxButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8DCCE',
    marginBottom: 4,
    shadowColor: '#2C1D18',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  nextBoxButtonText: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'serif',
    }),
    fontSize: 12.5,
    fontWeight: '700',
    color: '#8D4004',
  },
  paginationNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  navSpacer: {
    width: 32,
  },
  chevronNextBtn: {
    width: 32,
    height: 32,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#261C18',
  },
  inactiveDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#D6C8B8',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(30, 20, 15, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  modalImage: {
    width: 220,
    height: 220,
    borderRadius: 12,
    marginBottom: 14,
  },
  modalSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B76E79',
    marginBottom: 10,
  },
  modalNote: {
    fontSize: 14,
    color: '#55423B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  modalCloseButton: {
    backgroundColor: '#F5EBE1',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2D1C1',
  },
  modalCloseButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B2A24',
  },
});
