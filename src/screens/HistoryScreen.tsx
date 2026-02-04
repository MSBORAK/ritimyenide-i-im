import React, { useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDiary } from '../hooks/useDiary';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
// import { View } from 'moti'; // Removed for now
import { Ionicons } from '@expo/vector-icons';
import { DiaryEntry } from '../types';
import { getButtonTextColor } from '../utils/colorUtils';

interface HistoryScreenProps {
  navigation: any;
}

export default function HistoryScreen({ navigation }: HistoryScreenProps) {
  const { user } = useAuth();
  const { currentTheme } = useTheme();
  const { t, currentLanguage } = useLanguage();
  const locale = currentLanguage === 'tr' ? 'tr-TR' : currentLanguage === 'es' ? 'es-ES' : 'en-US';
  const { entries, loading, getEntriesByTag, getEntriesByMood, refetch } = useDiary(user?.uid);
  
  // Ekran focus olduğunda entries'i yenile
  useFocusEffect(
    React.useCallback(() => {
      if (refetch) {
        refetch();
      }
    }, [refetch])
  );
  
  // Compute simple luminance to adapt badge colors for light/dark themes
  const hexToRgb = (hex: string) => {
    const m = hex?.replace('#', '');
    if (!m || (m.length !== 6 && m.length !== 3)) return { r: 0, g: 0, b: 0 };
    const full = m.length === 3 ? m.split('').map(c => c + c).join('') : m;
    const num = parseInt(full, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  };
  const getLuminance = (hex: string) => {
    const { r, g, b } = hexToRgb(hex || '#000000');
    const [R, G, B] = [r, g, b].map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  const isLightBg = getLuminance(currentTheme.colors.background || '#000000') > 0.5;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const moodOptions = [
    { emoji: '😔', label: 'Üzgün', value: 1 },
    { emoji: '😐', label: 'Normal', value: 2 },
    { emoji: '🫠', label: 'Yorgun', value: 3 },
    { emoji: '😎', label: 'Mutlu', value: 4 },
    { emoji: '🤩', label: 'Harika', value: 5 },
  ];

  const getAllTags = () => {
    const allTags = entries.flatMap(entry => entry.tags);
    return Array.from(new Set(allTags));
  };

  const filteredEntries = entries.filter(entry => {
    const q = searchQuery.trim().toLowerCase();
    const formattedDate = new Date(entry.date).toLocaleDateString(locale);
    const dateStr = entry.date; // YYYY-MM-DD
    const matchesDate = !q || formattedDate.toLowerCase().includes(q) || dateStr.replace(/-/g, '').includes(q.replace(/[.\s]/g, ''));
    const matchesSearch = !q || matchesDate || entry.title.toLowerCase().includes(q) || entry.content.toLowerCase().includes(q);
    const matchesMood = selectedMood === null || entry.mood === selectedMood;
    const matchesTag = selectedTag === null || entry.tags.includes(selectedTag);
    return matchesSearch && matchesMood && matchesTag;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedMood(null);
    setSelectedTag(null);
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: currentTheme.colors.text,
      marginBottom: 16,
    },
    searchContainer: {
      marginBottom: 16,
    },
    searchInput: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: currentTheme.colors.text,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    filtersContainer: {
      marginBottom: 16,
      paddingHorizontal: 20,
    },
    filterSection: {
      marginBottom: 16,
    },
    filterLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 8,
    },
    moodFilterContainer: {
      flexDirection: 'row',
      gap: 8,
      flexWrap: 'wrap',
    },
    moodFilterButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: currentTheme.colors.card,
      borderWidth: 2,
      borderColor: currentTheme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectedMoodFilterButton: {
      borderColor: currentTheme.colors.primary,
      backgroundColor: currentTheme.colors.accent,
    },
    moodFilterEmoji: {
      fontSize: 16,
    },
    moodFilterText: {
      fontSize: 12,
      color: currentTheme.colors.text,
      fontWeight: '500',
    },
    selectedMoodFilterText: {
      color: currentTheme.colors.primary,
      fontWeight: '600',
    },
    tagFilterContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    tagFilterButton: {
      backgroundColor: currentTheme.colors.card,
      paddingHorizontal: 8,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectedTagFilterButton: {
      backgroundColor: currentTheme.colors.primary,
      borderColor: currentTheme.colors.primary,
    },
    tagFilterText: {
      fontSize: 12,
      color: currentTheme.colors.text,
      fontWeight: '500',
      textAlign: 'center',
    },
    selectedTagFilterText: {
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
    },
    resultsInfo: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
      paddingHorizontal: 20,
    },
    resultsText: {
      fontSize: 14,
      color: currentTheme.colors.text,
      opacity: 0.85,
    },
    viewModeButton: {
      backgroundColor: currentTheme.colors.card,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    viewModeText: {
      fontSize: 14,
      color: currentTheme.colors.text,
    },
    entryCard: {
      marginHorizontal: 20,
      marginBottom: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 3,
    },
    entryCardGradient: {
      borderRadius: 12,
      padding: 12,
    },
    entryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    entryTitle: {
      fontSize: 15,
      fontWeight: '600',
      color: currentTheme.colors.text,
      flex: 1,
    },
    moodContainer: {
      marginLeft: 8,
    },
    moodEmoji: {
      fontSize: 18,
    },
    entryContent: {
      fontSize: 13,
      color: currentTheme.colors.text,
      opacity: 0.9,
      lineHeight: 18,
      marginBottom: 8,
    },
    entryMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 0,
    },
    entryDate: {
      fontSize: 11,
      color: currentTheme.colors.secondary,
    },
    tagsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    tag: {
      backgroundColor: currentTheme.colors.primary,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tagText: {
      fontSize: 11,
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
      fontWeight: '500',
      textAlign: 'center',
      lineHeight: 14,
    },
    moreTags: {
      fontSize: 12,
      color: currentTheme.colors.text,
      opacity: 0.8,
      alignSelf: 'center',
    },
    entryMetaLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    questionsCount: {
      backgroundColor: isLightBg ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.18)',
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: isLightBg ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.28)',
    },
    questionsCountText: {
      fontSize: 10,
      color: isLightBg ? (currentTheme.colors.text) : '#FFFFFF',
      fontWeight: '600',
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    emptyIcon: {
      fontSize: 64,
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptyMessage: {
      fontSize: 16,
      color: currentTheme.colors.text,
      opacity: 0.8,
      textAlign: 'center',
      lineHeight: 24,
    },
    clearFiltersButton: {
      backgroundColor: isLightBg 
        ? (currentTheme.colors.primary + '15')
        : (currentTheme.colors.primary + '25'),
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      alignSelf: 'flex-start',
      marginTop: 8,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: currentTheme.colors.primary + '30',
    },
    clearFiltersText: {
      fontSize: 14,
      color: currentTheme.colors.primary,
      fontWeight: '600',
      marginLeft: 4,
    },
    listContainer: {
      paddingBottom: 20,
    },
  });

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
    const mood = moodOptions.find(m => m.value === item.mood);
    
    return (
      <View>
        <TouchableOpacity
          style={dynamicStyles.entryCard}
          onPress={() => navigation.navigate('DiaryDetail', { 
            entry: item
          })}
        >
          <LinearGradient
            colors={[
              currentTheme.colors.card,
              currentTheme.colors.card,
              currentTheme.name === 'dark' ? currentTheme.colors.accent + '15' : currentTheme.colors.accent + '08'
            ]}
            style={dynamicStyles.entryCardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
          <View style={dynamicStyles.entryHeader}>
            <Text style={dynamicStyles.entryTitle}>{item.title}</Text>
            <View style={dynamicStyles.moodContainer}>
              <Text style={dynamicStyles.moodEmoji}>{mood?.emoji}</Text>
            </View>
          </View>
          
          {item.content && 
           item.content.trim() !== '' && 
           item.content !== 'settings.defaultDiaryContent' && 
           !item.content.includes('settings.defaultDiaryContent') ? (
            <Text style={dynamicStyles.entryContent} numberOfLines={3}>
              {item.content}
            </Text>
          ) : null}
          
          <View style={dynamicStyles.entryMeta}>
            <View style={dynamicStyles.entryMetaLeft}>
              <Text style={dynamicStyles.entryDate}>
                {new Date(item.date).toLocaleDateString(locale)}
              </Text>
              {item.answers && (
                <View style={dynamicStyles.questionsCount}>
                  <Text style={dynamicStyles.questionsCountText}>
                    {Object.values(item.answers).filter(answer => answer && answer.trim() !== '').length} {t('diary.questions')}
                  </Text>
                </View>
              )}
            </View>
            
            {item.tags.length > 0 && (
              <View style={dynamicStyles.tagsContainer}>
                {item.tags.slice(0, 3).map((tag, index) => (
                  <View key={index} style={dynamicStyles.tag}>
                    <Text style={dynamicStyles.tagText}>#{tag}</Text>
                  </View>
                ))}
                {item.tags.length > 3 && (
                  <Text style={dynamicStyles.moreTags}>+{item.tags.length - 3}</Text>
                )}
              </View>
            )}
          </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={dynamicStyles.container}>
      {/* Header */}
      <View style={dynamicStyles.header}>
        <Text style={dynamicStyles.title}>
          {t('diary.pastDiaries')}
        </Text>
        
        {/* Search Bar */}
        <View style={dynamicStyles.searchContainer}>
          <TextInput
            style={dynamicStyles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t('diary.searchDiary')}
            placeholderTextColor={currentTheme.colors.muted}
          />
        </View>
      </View>

      {/* Filters */}
      <View style={dynamicStyles.filtersContainer}>
        {/* Mood Filters */}
        <View style={dynamicStyles.filterSection}>
          <Text style={dynamicStyles.filterLabel}>
            {t('diary.mood')}
          </Text>
          <View style={dynamicStyles.moodFilterContainer}>
            <TouchableOpacity
              style={[
                dynamicStyles.tagFilterButton,
                selectedMood === null && dynamicStyles.selectedTagFilterButton,
              ]}
              onPress={() => setSelectedMood(null)}
            >
              <Text style={[
                dynamicStyles.tagFilterText,
                selectedMood === null && dynamicStyles.selectedTagFilterText,
              ]}>
                {t('diary.all')}
              </Text>
            </TouchableOpacity>
            
            {moodOptions.map((mood) => (
              <TouchableOpacity
                key={mood.value}
                style={[
                  dynamicStyles.moodFilterButton,
                  selectedMood === mood.value && dynamicStyles.selectedMoodFilterButton,
                ]}
                onPress={() => setSelectedMood(mood.value)}
              >
                <Text style={dynamicStyles.moodFilterEmoji}>
                  {mood.emoji}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tag Filters */}
        {getAllTags().length > 0 && (
          <View style={dynamicStyles.filterSection}>
            <Text style={dynamicStyles.filterLabel}>Etiketler:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={dynamicStyles.tagFilterContainer}>
                <TouchableOpacity
                  style={[
                    dynamicStyles.tagFilterButton,
                    selectedTag === null && dynamicStyles.selectedTagFilterButton,
                  ]}
                  onPress={() => setSelectedTag(null)}
                >
                  <Text style={[
                    dynamicStyles.tagFilterText,
                    selectedTag === null && dynamicStyles.selectedTagFilterText,
                  ]}>
                    {t('diary.all')}
                  </Text>
                </TouchableOpacity>
                
                {getAllTags().map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    style={[
                      dynamicStyles.tagFilterButton,
                      selectedTag === tag && dynamicStyles.selectedTagFilterButton,
                    ]}
                    onPress={() => setSelectedTag(tag)}
                  >
                    <Text style={[
                      dynamicStyles.tagFilterText,
                      selectedTag === tag && dynamicStyles.selectedTagFilterText,
                    ]}>
                      #{tag.length > 12 ? `${tag.substring(0, 12)}...` : tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Clear Filters */}
        {(selectedMood !== null || selectedTag !== null || searchQuery.length > 0) && (
          <TouchableOpacity style={dynamicStyles.clearFiltersButton} onPress={clearFilters}>
            <Ionicons name="close" size={16} color={currentTheme.colors.primary} />
            <Text style={dynamicStyles.clearFiltersText}>{t('diary.clearFilters')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Results Count */}
      <View style={dynamicStyles.resultsInfo}>
        <Text style={dynamicStyles.resultsText}>
          {filteredEntries.length} {t('diary.diariesFound')}
        </Text>
      </View>

      {/* Entries List */}
      {loading ? (
        <View style={dynamicStyles.emptyState}>
          <Ionicons name="hourglass-outline" size={64} color={currentTheme.colors.secondary} />
          <Text style={dynamicStyles.emptyTitle}>{t('diary.loading')}</Text>
          <Text style={dynamicStyles.emptyMessage}>
            {t('diary.loadingYourDiaries')}
          </Text>
        </View>
      ) : filteredEntries.length === 0 ? (
        <View style={dynamicStyles.emptyState}>
          <Ionicons name="book-outline" size={64} color={currentTheme.colors.secondary} />
          <Text style={dynamicStyles.emptyTitle}>
            {t('diary.noDiaryFound')}
          </Text>
          <Text style={dynamicStyles.emptyMessage}>
            {t('diary.tryChangingSearch')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredEntries}
          renderItem={renderEntry}
          keyExtractor={(item) => item.id}
          contentContainerStyle={dynamicStyles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

