import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  withSequence,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../contexts/ThemeContext';
import { DailyReward } from '../services/dailyRewardService';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;
const CARD_HEIGHT = 260;

interface DailyCardProps {
  reward: DailyReward | null;
  loading: boolean;
  onOpen: () => void;
}

export const DailyCard: React.FC<DailyCardProps> = ({ reward, loading, onOpen }) => {
  const { currentTheme } = useTheme();
  const rotate = useSharedValue(0);
  const scale = useSharedValue(1);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (reward?.is_opened) {
      rotate.value = 180;
      setIsFlipped(true);
    }
  }, [reward?.is_opened]);

  const handlePress = () => {
    if (loading || isFlipped || rotate.value > 0) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Animasyon: Küçül, Dön, Büyü
    scale.value = withSequence(
      withTiming(0.95, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );

    rotate.value = withTiming(180, { duration: 800 }, (finished) => {
      if (finished) {
        runOnJS(setIsFlipped)(true);
        runOnJS(onOpen)();
      }
    });
  };

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(rotate.value, [0, 180], [0, 180]);
    return {
      transform: [
        { rotateY: `${rotateValue}deg` },
        { scale: scale.value }
      ],
      opacity: rotate.value > 90 ? 0 : 1,
      zIndex: rotate.value > 90 ? 0 : 1,
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateValue = interpolate(rotate.value, [0, 180], [180, 360]);
    return {
      transform: [
        { rotateY: `${rotateValue}deg` },
        { scale: scale.value }
      ],
      opacity: rotate.value > 90 ? 1 : 0,
      zIndex: rotate.value > 90 ? 1 : 0,
    };
  });

  // Kart Tiplerine Göre Renkler ve İkonlar
  const getCardStyle = () => {
    switch (reward?.reward_type) {
      case 'micro_task':
        return {
          colors: ['#6366f1', '#818cf8', '#c7d2fe'],
          icon: 'checkbox-outline',
          label: 'MİKRO GÖREV'
        };
      case 'reflection':
        return {
          colors: ['#8b5cf6', '#a78bfa', '#ddd6fe'],
          icon: 'planet-outline',
          label: 'DÜŞÜNCE ANI'
        };
      case 'xp':
        return {
          colors: ['#f59e0b', '#fbbf24', '#fde68a'],
          icon: 'flash-outline',
          label: 'BONUS XP'
        };
      default: // quote
        return {
          colors: ['#ec4899', '#f472b6', '#fbcfe8'],
          icon: 'heart-outline',
          label: 'GÜNÜN SÖZÜ'
        };
    }
  };

  const cardStyle = getCardStyle();

  return (
    <View style={styles.container}>
      {/* Kartın Ön Yüzü (Kapalı) */}
      <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
        <TouchableOpacity 
          activeOpacity={1} 
          onPress={handlePress}
          style={styles.touchable}
        >
          <LinearGradient
            colors={[currentTheme.colors.card, currentTheme.colors.background]}
            style={styles.gradient}
          >
            <View style={[styles.border, { borderColor: currentTheme.colors.primary + '40' }]}>
              {loading ? (
                <ActivityIndicator color={currentTheme.colors.primary} />
              ) : (
                <>
                  <Ionicons name="sparkles" size={48} color={currentTheme.colors.primary} />
                  <Text style={[styles.tapText, { color: currentTheme.colors.secondary }]}>
                    Günün Kartını Aç
                  </Text>
                  <Text style={[styles.subText, { color: currentTheme.colors.secondary + '80' }]}>
                    Bugün senin için ne var?
                  </Text>
                </>
              )}
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Kartın Arka Yüzü (Açık - İçerik) */}
      <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
        <LinearGradient
          colors={cardStyle.colors as any}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.contentContainer}>
            <View style={styles.headerRow}>
              <View style={styles.tagContainer}>
                <Ionicons name={cardStyle.icon as any} size={14} color="#FFF" />
                <Text style={styles.tagText}>{cardStyle.label}</Text>
              </View>
              {reward?.rarity === 'rare' && (
                <View style={[styles.tagContainer, { backgroundColor: 'rgba(255,215,0,0.3)' }]}>
                  <Text style={styles.tagText}>✨ NADİR</Text>
                </View>
              )}
            </View>

            <ScrollView
              style={styles.scrollContent}
              contentContainerStyle={styles.scrollContentContainer}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.title}>{reward?.title || 'Günün Mesajı'}</Text>
              <Text style={styles.content}>
                {reward?.content || 'İçerik yükleniyor...'}
              </Text>
            </ScrollView>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Yarın tekrar gel ✨</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    alignSelf: 'center',
    marginBottom: 24,
  },
  card: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    backfaceVisibility: 'hidden',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cardFront: {
    backgroundColor: '#FFF',
  },
  cardBack: {
    backgroundColor: '#FFF', // Gradient üstüne gelecek
  },
  touchable: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    borderRadius: 24,
    padding: 3, // Border width
  },
  border: {
    flex: 1,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tapText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  subText: {
    marginTop: 4,
    fontSize: 14,
  },
  contentContainer: {
    flex: 1,
    padding: 24,
    paddingBottom: 16,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 4,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tagContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  tagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  content: {
    fontSize: 15,
    color: '#FFF',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 16,
  },
  footerText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontStyle: 'italic',
  },
});
