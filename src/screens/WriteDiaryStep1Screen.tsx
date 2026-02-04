import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDiary } from '../hooks/useDiary';
import { Ionicons } from '@expo/vector-icons';
import { getButtonTextColor } from '../utils/colorUtils';
import { DiaryEntry } from '../types';

interface WriteDiaryStep1ScreenProps {
  navigation: any;
  route: any;
}

export default function WriteDiaryStep1Screen({ navigation, route }: WriteDiaryStep1ScreenProps) {
  const { user } = useAuth();
  const { currentTheme } = useTheme();
  const { t } = useLanguage();
  const { entries } = useDiary(user?.uid);
  const [title, setTitle] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [showAlreadyWroteAlert, setShowAlreadyWroteAlert] = useState(false);
  const [existingEntryToEdit, setExistingEntryToEdit] = useState<DiaryEntry | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const existing = entries.find(e => e.date === today);
    if (existing) {
      setExistingEntryToEdit(existing);
      setShowAlreadyWroteAlert(true);
    }
  }, [entries]);

  const moodOptions = [
    { emoji: '😔', label: t('mood.sad'), value: 1 },
    { emoji: '😐', label: t('mood.normal'), value: 2 },
    { emoji: '🫠', label: t('mood.tired'), value: 3 },
    { emoji: '😎', label: t('mood.happy'), value: 4 },
    { emoji: '🤩', label: t('mood.amazing'), value: 5 },
  ];

  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 60,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.colors.border,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: currentTheme.colors.text,
    },
    backButton: {
      padding: 8,
    },
    nextButton: {
      backgroundColor: currentTheme.colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    nextButtonText: {
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
      fontSize: 16,
      fontWeight: '600',
    },
    content: {
      flex: 1,
      padding: 20,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: currentTheme.colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: currentTheme.colors.secondary,
      marginBottom: 24,
    },
    inputContainer: {
      marginBottom: 24,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 8,
    },
    titleInput: {
      backgroundColor: 'transparent',
      borderBottomWidth: 2,
      borderBottomColor: currentTheme.colors.border,
      paddingVertical: 12,
      paddingHorizontal: 0,
      fontSize: 18,
      fontWeight: '600',
      color: currentTheme.colors.text,
    },
    moodSection: {
      marginBottom: 32,
    },
    moodGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    moodOption: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: currentTheme.colors.card,
      padding: 12,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: currentTheme.colors.border,
      flex: 1,
      minWidth: '45%',
    },
    selectedMoodOption: {
      borderColor: currentTheme.colors.primary,
      backgroundColor: currentTheme.colors.accent,
    },
    moodEmoji: {
      fontSize: 20,
      marginRight: 8,
    },
    moodLabel: {
      fontSize: 14,
      color: currentTheme.colors.text,
      fontWeight: '500',
    },
    selectedMoodLabel: {
      color: currentTheme.colors.primary,
      fontWeight: '600',
    },
    progressContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
    },
    progressBar: {
      flex: 1,
      height: 4,
      backgroundColor: currentTheme.colors.border,
      borderRadius: 2,
      marginRight: 12,
    },
    progressFill: {
      height: '100%',
      backgroundColor: currentTheme.colors.primary,
      borderRadius: 2,
      width: '33%',
    },
    progressText: {
      fontSize: 12,
      color: currentTheme.colors.secondary,
      fontWeight: '500',
    },
    minimalAlertOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    minimalAlertCard: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 14,
      padding: 18,
      width: '100%',
      maxWidth: 320,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    minimalAlertTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: currentTheme.colors.text,
      marginBottom: 8,
    },
    minimalAlertMessage: {
      fontSize: 14,
      color: currentTheme.colors.secondary,
      lineHeight: 20,
      marginBottom: 18,
    },
    minimalAlertButtons: {
      flexDirection: 'row',
      gap: 10,
    },
    minimalAlertBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    minimalAlertBtnSecondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    minimalAlertBtnPrimary: {
      backgroundColor: currentTheme.colors.primary,
    },
    minimalAlertBtnText: {
      fontSize: 14,
      fontWeight: '600',
    },
    infoBox: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 10,
      padding: 10,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    infoBoxHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
    },
    infoBoxIcon: {
      marginRight: 6,
    },
    infoBoxTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: currentTheme.colors.text,
    },
    infoBoxBullet: {
      fontSize: 12,
      color: currentTheme.colors.secondary,
      marginBottom: 4,
      paddingLeft: 2,
      lineHeight: 18,
    },
  });

  const handleNext = () => {
    if (!title.trim() || mood === null) {
      return;
    }
    
    navigation.navigate('WriteDiaryStep2', {
      title: title.trim(),
      mood: mood,
    });
  };

  return (
    <KeyboardAvoidingView 
      style={dynamicStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={dynamicStyles.header}>
        <TouchableOpacity
          style={dynamicStyles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={currentTheme.colors.text} />
        </TouchableOpacity>
        <Text style={dynamicStyles.headerTitle}>{t('diary.newDiary')}</Text>
        <TouchableOpacity
          style={[dynamicStyles.nextButton, (!title.trim() || mood === null) && { opacity: 0.5 }]}
          onPress={handleNext}
          disabled={!title.trim() || mood === null}
        >
          <Text style={dynamicStyles.nextButtonText}>{t('mood.next')}</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={dynamicStyles.content}>
        {/* Progress */}
        <View style={dynamicStyles.progressContainer}>
          <View style={dynamicStyles.progressBar}>
            <View style={dynamicStyles.progressFill} />
          </View>
          <Text style={dynamicStyles.progressText}>1/3</Text>
        </View>

        <Text style={dynamicStyles.title}>{t('mood.basicInformation')}</Text>
        <Text style={dynamicStyles.subtitle}>
          {t('mood.chooseTitleAndMood')}
        </Text>

        {/* Bilgilendirme */}
        <View style={dynamicStyles.infoBox}>
          <View style={dynamicStyles.infoBoxHeader}>
            <Ionicons name="information-circle" size={22} color={currentTheme.colors.primary} style={dynamicStyles.infoBoxIcon} />
            <Text style={dynamicStyles.infoBoxTitle}>{t('mood.diaryWritingInfo').replace('ℹ️ ', '')}</Text>
          </View>
          <Text style={dynamicStyles.infoBoxBullet}>• {t('mood.oneEntryPerDay')}</Text>
          <Text style={dynamicStyles.infoBoxBullet}>• {t('mood.editingAllowed')}</Text>
          <Text style={[dynamicStyles.infoBoxBullet, { marginBottom: 0 }]}>• {t('mood.oneAnalysisPerDay')}</Text>
        </View>

        {/* Title Input */}
        <View style={dynamicStyles.inputContainer}>
          <Text style={dynamicStyles.label}>{t('mood.title')}</Text>
          <TextInput
            style={dynamicStyles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder={t('mood.howWasYourDay')}
            placeholderTextColor={currentTheme.colors.muted}
            autoCorrect={false}
            autoCapitalize="sentences"
            textContentType="none"
            autoComplete="off"
            returnKeyType="next"
          />
        </View>

        {/* Mood Selection */}
        <View style={dynamicStyles.moodSection}>
          <Text style={dynamicStyles.label}>{t('mood.todaysMood')}</Text>
          <View style={dynamicStyles.moodGrid}>
            {moodOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  dynamicStyles.moodOption,
                  mood === option.value && dynamicStyles.selectedMoodOption,
                ]}
                onPress={() => setMood(option.value)}
              >
                <Text style={dynamicStyles.moodEmoji}>{option.emoji}</Text>
                <Text style={[
                  dynamicStyles.moodLabel,
                  mood === option.value && dynamicStyles.selectedMoodLabel,
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <Modal
        visible={showAlreadyWroteAlert}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowAlreadyWroteAlert(false);
          setExistingEntryToEdit(null);
          navigation.goBack();
        }}
      >
        <TouchableOpacity
          style={dynamicStyles.minimalAlertOverlay}
          activeOpacity={1}
          onPress={() => {
            setShowAlreadyWroteAlert(false);
            setExistingEntryToEdit(null);
            navigation.goBack();
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={dynamicStyles.minimalAlertCard}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={dynamicStyles.minimalAlertTitle}>{t('diary.newDiary')}</Text>
            <Text style={dynamicStyles.minimalAlertMessage}>{t('diary.alreadyWroteToday')}</Text>
            <View style={dynamicStyles.minimalAlertButtons}>
              <TouchableOpacity
                style={[dynamicStyles.minimalAlertBtn, dynamicStyles.minimalAlertBtnSecondary]}
                onPress={() => {
                  setShowAlreadyWroteAlert(false);
                  setExistingEntryToEdit(null);
                  navigation.goBack();
                }}
              >
                <Text style={[dynamicStyles.minimalAlertBtnText, { color: currentTheme.colors.text }]}>
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[dynamicStyles.minimalAlertBtn, dynamicStyles.minimalAlertBtnPrimary]}
                onPress={() => {
                  const entry = existingEntryToEdit;
                  setShowAlreadyWroteAlert(false);
                  setExistingEntryToEdit(null);
                  if (entry) {
                    navigation.replace('WriteDiaryStep3', {
                      title: entry.title,
                      mood: entry.mood,
                      answers: entry.answers || {},
                      freeWriting: entry.freeWriting || entry.content || '',
                    });
                  }
                }}
              >
                <Text style={[dynamicStyles.minimalAlertBtnText, { color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background) }]}>
                  {t('diary.edit')}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
  );
}
