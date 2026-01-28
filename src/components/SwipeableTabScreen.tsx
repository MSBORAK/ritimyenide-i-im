import React, { useMemo, useCallback } from 'react';
import { View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

type TabParamList = {
  Dashboard: undefined;
  Journal: undefined;
  DreamsGoals: undefined;
  Tasks: undefined;
  Analytics: undefined;
};

type TabNames = keyof TabParamList;

const TABS: TabNames[] = ['Dashboard', 'Journal', 'DreamsGoals', 'Tasks', 'Analytics'];

/**
 * HOC: Tab screen'lerine swipe gesture ekler
 * Sola kaydırma → Sonraki tab
 * Sağa kaydırma → Önceki tab
 */
export function withSwipeableTab<P extends object>(
  Component: React.ComponentType<P>,
  currentTab: TabNames
) {
  return function SwipeableTabWrapper(props: P) {
    const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
    const currentIndex = TABS.indexOf(currentTab);

    const navigateToTab = useCallback((tabName: TabNames) => {
      try {
        navigation.navigate(tabName);
      } catch (error) {
        console.error('Navigation error:', error);
      }
    }, [navigation]);

    const handleSwipe = useCallback((translationX: number, velocityX: number) => {
      const minSwipeDistance = 100; // Minimum 100 pixel kaydırma
      const minSwipeVelocity = 500; // Minimum hız (pixel/saniye)
      
      // Sola kaydırma (sonraki tab)
      if (translationX < -minSwipeDistance || velocityX < -minSwipeVelocity) {
        if (currentIndex < TABS.length - 1) {
          const nextTab = TABS[currentIndex + 1];
          navigateToTab(nextTab);
        }
      }
      // Sağa kaydırma (önceki tab) - Dashboard'da (index 0) devre dışı
      else if (translationX > minSwipeDistance || velocityX > minSwipeVelocity) {
        if (currentIndex > 0) {
          const prevTab = TABS[currentIndex - 1];
          navigateToTab(prevTab);
        }
        // Dashboard'da (index 0) sağa kaydırma hiçbir şey yapmaz
      }
    }, [currentIndex, navigateToTab]);

    const swipeGesture = useMemo(
      () =>
        Gesture.Pan()
          .minDistance(80) // Minimum 80 pixel kaydırma
          .activeOffsetX([-20, 20]) // Yatay kaydırma için minimum offset (daha geniş)
          .failOffsetY([-15, 15]) // Dikey kaydırmayı engelle (daha geniş tolerans)
          .onEnd((event) => {
            const { translationX, velocityX } = event;
            runOnJS(handleSwipe)(translationX, velocityX);
          }),
      [handleSwipe]
    );

    return (
      <View style={{ flex: 1 }}>
        <GestureDetector gesture={swipeGesture}>
          <View style={{ flex: 1 }}>
            <Component {...props} />
          </View>
        </GestureDetector>
      </View>
    );
  };
}
