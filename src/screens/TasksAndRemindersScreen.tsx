import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Animated,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useTasks } from '../hooks/useTasks';
import { useDreamsGoals } from '../hooks/useDreamsGoals';
import { useReminders } from '../hooks/useReminders';
import { suggestTasks, isGeminiAvailable } from '../services/geminiService';
import { useAchievements } from '../hooks/useAchievements';
import * as Haptics from 'expo-haptics';
import { soundService } from '../services/soundService';
import { useTimerControl, useTimerValue } from '../contexts/TimerContext';
import FocusMode from '../components/FocusMode';
import { useAppTour } from '../hooks/useAppTour';
import AppTour from '../components/AppTour';
import { getButtonTextColor } from '../utils/colorUtils';
import TimePicker from '../components/TimePicker';
import { CustomAlert } from '../components/CustomAlert';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: screenWidth } = Dimensions.get('window');

const AI_SUGGESTIONS_LAST_DATE_KEY = 'aiSuggestionsLastDate';
const AI_SUGGESTIONS_CACHE_KEY = 'aiSuggestionsCache';

// CRITICAL FIX: Component for timer display values
// This prevents timer updates from re-rendering the entire Tasks screen
const FocusTimeDisplay = React.memo(() => {
  const { totalFocusTime } = useTimerControl();
  const { currentTheme } = useTheme();
  
  const display = useMemo(() => {
    if (totalFocusTime > 0) {
      if (totalFocusTime < 1) {
        const seconds = Math.floor(totalFocusTime * 60);
        return `${seconds}s`;
      } else {
        const minutes = Math.floor(totalFocusTime);
        const remainingSeconds = Math.floor((totalFocusTime - minutes) * 60);
        if (remainingSeconds > 0) {
          return `${minutes}dk ${remainingSeconds}s`;
        } else {
          return `${minutes}dk`;
        }
      }
    }
    return '0s';
  }, [totalFocusTime]);
  
  return (
    <Text style={{
      fontSize: 20,
      fontWeight: '700',
      color: currentTheme.colors.primary,
      fontFamily: 'Poppins_700Bold',
    }}>
      {display}
    </Text>
  );
});

// CRITICAL FIX: Separate component for floating timer button
// This prevents timer state changes (timeLeft changes every second!) from re-rendering the entire Tasks screen
const FloatingTimerButton = React.memo(({ 
  selectedTaskId, 
  tasks, 
  onPress 
}: { 
  selectedTaskId: string | null; 
  tasks: any[]; 
  onPress: () => void;
}) => {
  const { currentTheme } = useTheme();
  const { isActive, scaleAnim } = useTimerControl();
  const { timeLeft, progressAnim } = useTimerValue();
  
  const dynamicStyles = useMemo(() => StyleSheet.create({
    timerButtonContent: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    timerDisplay: {
      position: 'relative',
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    timerText: {
      fontSize: 10,
      fontWeight: '700',
      color: currentTheme.colors.background,
      fontFamily: 'Poppins_700Bold',
      zIndex: 2,
    },
    progressRing: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    progressFill: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 2,
      borderColor: currentTheme.colors.background,
      borderRightColor: 'transparent',
      borderBottomColor: 'transparent',
      transform: [{ rotate: '-90deg' }],
    },
  }), [currentTheme]);
  
  return (
    <Animated.View
      style={[
        dynamicStyles.timerButtonContent,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      {isActive ? (
        <View style={dynamicStyles.timerDisplay}>
          <Text style={dynamicStyles.timerText}>
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </Text>
          <View style={dynamicStyles.progressRing}>
            <Animated.View
              style={[
                dynamicStyles.progressFill,
                {
                  transform: [
                    {
                      rotate: progressAnim.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0deg', '360deg'],
                      }),
                    },
                  ],
                },
              ]}
            />
          </View>
        </View>
      ) : (
        <Ionicons 
          name="timer-outline" 
          size={24} 
          color={currentTheme.colors.background} 
        />
      )}
    </Animated.View>
  );
});

interface TasksAndRemindersScreenProps {
  navigation: any;
}

export default function TasksAndRemindersScreen({ navigation }: TasksAndRemindersScreenProps) {
  const { user } = useAuth();
  const { currentTheme } = useTheme();
  const { t, currentLanguage } = useLanguage();
  
  // App Tour
  const tour = useAppTour(navigation, 'Tasks');
  const { 
    tasks,
    loading: tasksLoading, 
    addTask, 
    updateTask, 
    deleteTask, 
    toggleTaskCompletion,
    getTodayTasks,
    getTodayCompletedCount,
  } = useTasks(user?.uid);
  const { goals, dreams } = useDreamsGoals(user?.uid);
  
  const { 
    reminders,
    loading: remindersLoading,
    addReminder,
    deleteReminder,
  } = useReminders(user?.uid);
  
  const { checkTaskAchievements } = useAchievements(user?.uid);

  // State
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly' | 'future' | 'all'>('daily');
  const [fadeAnim] = useState(new Animated.Value(1));
  const [toggleAnim] = useState(new Animated.Value(0)); // Toggle animation
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  
  // CRITICAL FIX: Only subscribe to showFocusMode to prevent re-render storms
  // Timer state changes (timeLeft changes every second!) should NOT trigger Tasks screen re-renders
  // Use useTimerControl instead of useTimer to avoid subscribing to timeLeft/progressAnim
  const { 
    setShowFocusMode, 
    showFocusMode,
  } = useTimerControl();
  
  // Filtre menüsü (Haftalık / Aylık / Gelecek)
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  // AI suggestions state (günde bir kez hakkı – önbellek ile)
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFetched, setAiFetched] = useState(false);
  const [aiCardExpanded, setAiCardExpanded] = useState(false);
  const [aiQuotaUsedToday, setAiQuotaUsedToday] = useState(false);

  useEffect(() => {
    const loadTodayCache = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const lastDate = await AsyncStorage.getItem(AI_SUGGESTIONS_LAST_DATE_KEY);
        if (lastDate !== today) return;
        const cached = await AsyncStorage.getItem(AI_SUGGESTIONS_CACHE_KEY);
        if (!cached) return;
        const { date, suggestions } = JSON.parse(cached);
        if (date === today && Array.isArray(suggestions) && suggestions.length > 0) {
          setAiSuggestions(suggestions);
          setAiFetched(true);
        }
      } catch (_) { /* ignore */ }
    };
    loadTodayCache();
  }, []);

  // Modal states
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showReminderSuccessModal, setShowReminderSuccessModal] = useState(false);
  const [reminderSuccessData, setReminderSuccessData] = useState<{ title: string; time: string; repeatText: string } | null>(null);
  
  // Task form states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('personal');
  const [taskFrequency, setTaskFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [taskEstimatedTime, setTaskEstimatedTime] = useState('15');
  const [taskDate, setTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskTime, setTaskTime] = useState('09:00');
  const [taskHasReminder, setTaskHasReminder] = useState(false); // Görev eklerken hatırlatıcı ekle (Reminders sayfası ayrı)
  const [showDeleteTaskConfirm, setShowDeleteTaskConfirm] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  
  // Toggle animasyonunu taskHasReminder'a göre güncelle
  useEffect(() => {
    Animated.spring(toggleAnim, {
      toValue: taskHasReminder ? 1 : 0,
      useNativeDriver: true,
      tension: 150,
      friction: 8,
    }).start();
    // toggleAnim is stable, don't include it in dependencies
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskHasReminder]);
  
  // CRITICAL FIX: Use memoized functions from useTasks hook
  // getTodayTasks and getTodayCompletedCount are now stable references (useCallback)
  const todayTasks = useMemo(() => getTodayTasks(), [getTodayTasks]);
  const completedCount = useMemo(() => getTodayCompletedCount(), [getTodayCompletedCount]);
  const completionRate = useMemo(() => {
    return todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0;
  }, [todayTasks.length, completedCount]);
  // Animation for tab switching
  const animateTabSwitch = () => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.7,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleTabChange = (tab: 'daily' | 'weekly' | 'monthly' | 'future' | 'all') => {
    animateTabSwitch();
    setActiveTab(tab);
  };

  const userGoalsForAi = useMemo(() => 
    [...(goals?.map(g => g.title) || []), ...(dreams?.map(d => d.title) || [])].filter(Boolean),
    [goals, dreams]
  );
  const addSuggestionAsTask = useCallback(async (suggestion: string) => {
    const today = new Date().toISOString().split('T')[0];
    try {
      await addTask({
        title: suggestion.trim(),
        date: today,
        category: 'personal',
        emoji: '✨',
        priority: 'medium',
      });
      setAiSuggestions(prev => prev.filter(s => s !== suggestion));
    } catch (e) {
      Alert.alert(t('common.error'), t('dreams.updateError'));
    }
  }, [addTask, t]);

  const handleTaskComplete = async (taskId: string) => {
    try {
      // Görevle bağlantılı hatırlatıcıyı bul ve iptal et
      const linkedReminder = reminders.find(r => r.linkedTaskId === taskId);
      if (linkedReminder) {
        try {
          await deleteReminder(linkedReminder.id);
          console.log('✅ Görev hatırlatıcısı iptal edildi:', linkedReminder.id);
        } catch (reminderError) {
          console.error('Hatırlatıcı iptal edilirken hata:', reminderError);
        }
      }
      
      const task = tasks.find(t => t.id === taskId);
      const wasCompleted = task?.isCompleted || false;
      
      await toggleTaskCompletion(taskId);
      
      // Başarıları kontrol et (sadece görev tamamlandığında, geri alındığında değil)
      if (!wasCompleted) {
        try {
          // Toggle işleminden sonra güncel task listesini al
          const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, isCompleted: true } : t);
          // Tüm zamanlardan tamamlanan görev sayısını hesapla (sadece tamamlanan görevler)
          const totalCompletedTasks = updatedTasks.filter(t => t.isCompleted).length;
          console.log('📊 Total completed tasks (all time):', totalCompletedTasks);
          console.log('📋 Total tasks:', updatedTasks.length);
          const newAchievements = await checkTaskAchievements(totalCompletedTasks);
          
          if (newAchievements && newAchievements.length > 0) {
            console.log('🎉 New achievements unlocked:', newAchievements.length);
            console.log('🏆 Achievements:', newAchievements.map(a => `${a.title} (${a.id})`));
          } else {
            console.log('ℹ️ No new achievements unlocked');
          }
        } catch (achievementError) {
          console.error('Error checking achievements:', achievementError);
          // Başarı kontrolü hatası görev tamamlamayı engellemesin
        }
      }
      
      await soundService.playSuccess();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const handleDeleteTask = (taskId: string) => {
    setDeleteTaskId(taskId);
    setShowDeleteTaskConfirm(true);
  };

  const handleConfirmDeleteTask = async () => {
    if (!deleteTaskId) return;
    try {
      const linkedReminder = reminders.find(r => r.linkedTaskId === deleteTaskId);
      if (linkedReminder) await deleteReminder(linkedReminder.id);
      await deleteTask(deleteTaskId);
      if (selectedTaskId === deleteTaskId) setSelectedTaskId(null);
      setShowDeleteTaskConfirm(false);
      setDeleteTaskId(null);
    } catch (e) {
      setShowDeleteTaskConfirm(false);
      setDeleteTaskId(null);
      Alert.alert(t('common.error'), (e as Error)?.message || t('dreams.updateError'));
    }
  };

  const handleAddTask = () => {
    setTaskHasReminder(false);
    toggleAnim.setValue(0);
    setShowAddTaskModal(true);
  };

  const handleSaveTask = async () => {
    // Basit validation - sadece boş kontrolü
    const trimmedTitle = taskTitle.trim();
    if (!trimmedTitle || trimmedTitle.length === 0) {
      console.log('Task title is empty');
      return;
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    // Mantık: Tarih gelecekse tek seferlik, bugün/geçmişse sıklık seçimi geçerli
    let taskDateValue = taskDate;
    let dueDate: string | undefined = undefined;
    let dueTime: string | undefined = undefined;
    let frequency: 'daily' | 'weekly' | 'monthly' | 'once' = 'once';
    
    // Gelecek bir tarih girildiyse → Tek seferlik görev
    if (taskDate > today) {
      dueDate = taskDate;
      dueTime = taskTime;
      taskDateValue = taskDate;
      frequency = 'once'; // Gelecek tarihli görevler her zaman tek seferlik
    } 
    // Bugün veya geçmiş tarih → Sıklık seçimine göre
    else {
      taskDateValue = today; // Bugünden itibaren başlat
      frequency = taskFrequency; // Kullanıcının seçtiği sıklık
    }
    
    console.log('Saving task:', {
      title: trimmedTitle,
      category: taskCategory,
      estimatedTime: parseInt(taskEstimatedTime),
      emoji: '📝',
      date: taskDateValue,
      priority: 'medium',
      frequency: frequency,
      dueDate: dueDate,
      dueTime: dueTime,
    });
    
    try {
      const newTask = await addTask({
        title: trimmedTitle,
        category: taskCategory as 'health' | 'personal' | 'work' | 'custom' | 'hobby',
        estimatedTime: parseInt(taskEstimatedTime),
        emoji: '📝',
        date: taskDateValue,
        priority: 'medium',
        frequency: frequency,
        dueDate: dueDate,
        dueTime: dueTime,
      });
      
      console.log('Task saved successfully:', newTask);
      
      // Eğer hatırlatıcı seçildiyse, görev için hatırlatıcı oluştur
      if (taskHasReminder && newTask) {
        try {
          // Hatırlatıcı mesajı - daha duygusal ve kişisel
          const reminderMessages = [
            `Biraz vakit ayırmaya ne dersin? 🌸`,
            `Zaman geldi — "${taskTitle.trim()}" seni bekliyor. 💫`,
            `Kendin için bir an ayır — "${taskTitle.trim()}" hazır! ✨`,
            `Hatırlatıcı: "${taskTitle.trim()}" için zamanı geldi. 🌟`,
            `Seni güçlendirecek bir şey var: "${taskTitle.trim()}" 💪`,
          ];
          const randomMessage = reminderMessages[Math.floor(Math.random() * reminderMessages.length)];
          
          let reminderDateValue: string | undefined = undefined;
          let reminderType: 'today' | 'scheduled' = 'today';
          
          // Görev gelecek tarihli ise hatırlatıcı da gelecek tarihli olsun
          if (dueDate && dueDate > today) {
            reminderDateValue = dueDate;
            reminderType = 'scheduled';
          }
          
          // Hatırlatıcı sıklığı görev sıklığına göre belirle
          let reminderRepeatType: 'once' | 'hourly' | 'daily' | 'weekly' | 'monthly' = 'daily';
          let reminderRepeatDays: number[] | undefined = undefined;
          
          // Görev tarihine göre haftanın gününü belirle
          const taskDateObj = new Date(dueDate || taskDateValue);
          const dayOfWeek = taskDateObj.getDay(); // 0 = Pazar, 1 = Pazartesi, ..., 6 = Cumartesi
          
          if (frequency === 'weekly') {
            reminderRepeatType = 'weekly';
            reminderRepeatDays = [dayOfWeek];
          } else if (frequency === 'monthly') {
            reminderRepeatType = 'monthly';
          } else if (frequency === 'daily') {
            reminderRepeatType = 'daily';
          } else {
            reminderRepeatType = 'once';
          }
          
          // Hatırlatıcıyı oluştur
          const reminder = await addReminder({
            title: trimmedTitle,
            description: randomMessage,
            time: dueTime || taskTime,
            date: reminderDateValue,
            emoji: '📝',
            isActive: true,
            category: 'work',
            priority: 'medium',
            repeatType: reminderRepeatType,
            repeatDays: reminderRepeatDays,
            reminderType: reminderType,
            linkedTaskId: newTask.id,
            isTaskReminder: true,
          });
          
          console.log('✅ Görev hatırlatıcısı oluşturuldu:', reminder);
          
          // Bildirim planla
          try {
            const { scheduleReminderNotification } = await import('../services/notificationService');
            await scheduleReminderNotification(
              reminder.id,
              reminder.emoji + ' ' + reminder.title,
              reminder.description || 'Görev zamanı!',
              reminder.time,
              reminder.repeatType,
              reminder.category,
              reminder.date,
              reminder.repeatDays
            );
            console.log('✅ Görev hatırlatıcı bildirimi planlandı');
          } catch (notifError) {
            console.error('Görev hatırlatıcı bildirimi planlanırken hata:', notifError);
            // Bildirim planlanamasa bile hatırlatıcı oluşturuldu
          }
        } catch (reminderError) {
          console.error('Görev hatırlatıcısı oluşturulurken hata:', reminderError);
          // Hatırlatıcı oluşturulamasa bile görev kaydedildi
        }
      }
      
      // Reset form
      setTaskTitle('');
      setTaskCategory('personal');
      setTaskFrequency('daily');
      setTaskEstimatedTime('15');
      setTaskDate(new Date().toISOString().split('T')[0]);
      setTaskTime('09:00');
      setTaskHasReminder(false);
      setShowAddTaskModal(false);
      
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  // Memoize getFilteredTasks function to prevent recreation on every render
  const getFilteredTasks = useCallback(() => {
    switch (activeTab) {
      case 'daily':
        return todayTasks;
      case 'weekly':
        // Haftalık görevler - bu hafta içindeki görevler
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        
        return tasks.filter(task => {
          const taskDate = new Date(task.date);
          return taskDate >= startOfWeek && taskDate <= endOfWeek;
        });
      case 'monthly':
        // Aylık görevler - bu ay içindeki görevler
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        return tasks.filter(task => {
          const taskDate = new Date(task.date);
          return taskDate.getMonth() === currentMonth && taskDate.getFullYear() === currentYear;
        });
      case 'future':
        // Gelecek görevler - date veya dueDate alanı bugünden sonra olan ve tamamlanmamış görevler
        const todayStr = new Date().toISOString().split('T')[0];
        return tasks.filter(task => {
          const taskDate = task.dueDate || task.date || task.createdAt?.split('T')[0] || '';
          return taskDate > todayStr && !task.isCompleted;
        });
      case 'all':
        return tasks;
      default:
        return todayTasks;
    }
  }, [activeTab, tasks, todayTasks]);

  // CRITICAL FIX: Timer display values are now in a separate component
  // This prevents timer updates from re-rendering the entire Tasks screen
  // We'll use a component that subscribes to timer values separately

  // Memoize filtered tasks to prevent unnecessary recalculations
  const filteredTasks = useMemo(() => {
    return getFilteredTasks();
  }, [getFilteredTasks]); // Depend on the memoized function instead of individual values
  
  const pendingTasks = useMemo(() => {
    return filteredTasks.filter(task => !task.isCompleted);
  }, [filteredTasks]);
  
  const completedTasks = useMemo(() => {
    return filteredTasks.filter(task => task.isCompleted);
  }, [filteredTasks]);

  const userTaskTitlesForAi = useMemo(() => 
    filteredTasks.map(t => t.title?.trim()).filter(Boolean) as string[],
    [filteredTasks]
  );

  const fetchAiSuggestions = useCallback(async () => {
    if (!isGeminiAvailable() || aiLoading) return;
    const today = new Date().toISOString().split('T')[0];
    try {
      const lastDate = await AsyncStorage.getItem(AI_SUGGESTIONS_LAST_DATE_KEY);
      if (lastDate === today) {
        const cached = await AsyncStorage.getItem(AI_SUGGESTIONS_CACHE_KEY);
        if (cached) {
          const { date, suggestions } = JSON.parse(cached);
          if (date === today && Array.isArray(suggestions)) {
            setAiSuggestions(suggestions);
            setAiFetched(true);
            return;
          }
        }
        setAiFetched(true);
        setAiSuggestions([]);
        setAiQuotaUsedToday(true);
        return;
      }
    setAiQuotaUsedToday(false);
    } catch (_) { /* ignore cache read errors */ }
    setAiLoading(true);
    setAiSuggestions([]);
    try {
      const suggestions = await suggestTasks(
        userTaskTitlesForAi.length > 0 ? userTaskTitlesForAi : undefined,
        userGoalsForAi.length > 0 ? userGoalsForAi : undefined
      );
      const list = suggestions || [];
      setAiSuggestions(list);
      setAiFetched(true);
      await AsyncStorage.setItem(AI_SUGGESTIONS_LAST_DATE_KEY, today);
      await AsyncStorage.setItem(AI_SUGGESTIONS_CACHE_KEY, JSON.stringify({ date: today, suggestions: list }));
    } catch (e) {
      console.warn('AI suggestions error:', e);
      setAiSuggestions([]);
    } finally {
      setAiLoading(false);
    }
  }, [userTaskTitlesForAi, userGoalsForAi, aiLoading]);

  // CRITICAL FIX: Memoize selectedTaskTitle to prevent recalculation on every render
  const selectedTaskTitle = useMemo(() => {
    if (selectedTaskId) {
      const task = tasks.find(t => t.id === selectedTaskId);
      return task?.title;
    }
    return undefined;
  }, [selectedTaskId, tasks]);

  // CRITICAL FIX: Memoize FocusMode close handler to prevent re-renders
  const handleFocusModeClose = useCallback(() => {
    // Batch state updates together
    setShowFocusMode(false);
    setSelectedTaskId(null);
  }, [setShowFocusMode]);

  // CRITICAL FIX: Memoize FocusMode request close handler
  const handleFocusModeRequestClose = useCallback(() => {
    setShowFocusMode(false);
    setSelectedTaskId(null);
  }, [setShowFocusMode]);

  // CRITICAL FIX: Memoize StyleSheet.create to prevent recreation on every render
  const dynamicStyles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: currentTheme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
      paddingTop: 40,
      paddingBottom: 20,
      position: 'relative',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: '700',
      color: currentTheme.colors.text,
      fontFamily: 'Poppins_700Bold',
      textAlign: 'center',
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    quickAddBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginHorizontal: 20,
      marginBottom: 16,
      paddingVertical: 16,
      paddingHorizontal: 20,
      backgroundColor: currentTheme.colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    quickAddBarText: {
      fontSize: 16,
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_500Medium',
      flex: 1,
    },
    summaryBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginHorizontal: 20,
      marginBottom: 16,
      paddingVertical: 10,
      paddingHorizontal: 16,
      backgroundColor: currentTheme.colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    summaryBarStats: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    summaryBarText: {
      fontSize: 14,
      fontWeight: '600',
      color: currentTheme.colors.text,
      fontFamily: 'Poppins_600SemiBold',
    },
    summaryBarDot: {
      fontSize: 14,
      color: currentTheme.colors.secondary,
      marginHorizontal: 4,
    },
    summaryBarLabel: {
      fontSize: 13,
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_400Regular',
    },
    summaryBarReminderBtn: {
      padding: 4,
    },

    // Görevler Bölümü
    tasksSection: {
      margin: 20,
      marginTop: 0,
      marginBottom: 8,
    },
    sectionTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: currentTheme.colors.text,
      marginBottom: 8,
      fontFamily: 'Poppins_700Bold',
    },
    sectionSubtitle: {
      fontSize: 14,
      color: currentTheme.colors.secondary,
      marginBottom: 20,
      opacity: 0.8,
    },
    tabContainer: {
      flexDirection: 'row',
      backgroundColor: currentTheme.colors.card,
      borderRadius: 16,
      padding: 3,
      paddingHorizontal: 2,
      marginBottom: 12,
      alignItems: 'center',
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      paddingHorizontal: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      minWidth: 0,
    },
    tabFilterBtn: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      justifyContent: 'center',
      alignItems: 'center',
    },
    activeTab: {
      backgroundColor: currentTheme.colors.primary,
    },
    tabText: {
      fontSize: 14,
      fontWeight: '500',
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_500Medium',
      textAlign: 'center',
    },
    activeTabText: {
      color: currentTheme.colors.background,
      fontWeight: '600',
      fontFamily: 'Poppins_600SemiBold',
    },
    tabContainerSecondary: {
      flexDirection: 'row',
      marginBottom: 16,
      gap: 8,
      justifyContent: 'center',
    },
    tabSecondary: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      backgroundColor: currentTheme.colors.card,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    activeTabSecondary: {
      backgroundColor: currentTheme.colors.primary + '25',
      borderColor: currentTheme.colors.primary,
    },
    tabTextSecondary: {
      fontSize: 12,
      fontWeight: '500',
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_500Medium',
    },
    activeTabTextSecondary: {
      color: currentTheme.colors.primary,
      fontWeight: '600',
      fontFamily: 'Poppins_600SemiBold',
    },
    aiSuggestionsCard: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    aiSuggestionsHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 0,
    },
    aiSuggestionsHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    aiSuggestionsToggleText: {
      fontSize: 13,
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_500Medium',
    },
    aiSuggestionsTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 4,
      fontFamily: 'Poppins_600SemiBold',
    },
    aiSuggestionsSubtitle: {
      fontSize: 13,
      color: currentTheme.colors.secondary,
      marginBottom: 12,
      marginTop: 4,
    },
    aiSuggestionsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: currentTheme.colors.primary,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
    },
    aiSuggestionsButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
    },
    aiSuggestionsLoading: {
      fontSize: 14,
      color: currentTheme.colors.secondary,
      textAlign: 'center',
      paddingVertical: 12,
    },
    aiSuggestionsList: {
      gap: 8,
    },
    aiSuggestionItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: currentTheme.colors.background,
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      marginBottom: 8,
    },
    aiSuggestionText: {
      flex: 1,
      fontSize: 14,
      color: currentTheme.colors.text,
      marginRight: 12,
    },
    aiSuggestionAddBtn: {
      backgroundColor: currentTheme.colors.primary,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 8,
    },
    aiSuggestionAddBtnText: {
      fontSize: 12,
      fontWeight: '600',
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
    },
    aiSuggestionsOncePerDay: {
      fontSize: 11,
      color: currentTheme.colors.muted,
      marginTop: 8,
      textAlign: 'center',
      fontFamily: 'Poppins_400Regular',
    },
    aiSuggestionsEmpty: {
      fontSize: 13,
      color: currentTheme.colors.secondary,
      textAlign: 'center',
      paddingVertical: 8,
    },
    aiSuggestionsUnavailable: {
      fontSize: 13,
      color: currentTheme.colors.secondary,
      textAlign: 'center',
      paddingVertical: 12,
    },
    taskCard: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 12,
      padding: 10,
      marginBottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
    },
    taskLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    taskEmoji: {
      fontSize: 18,
      marginRight: 8,
    },
    taskContent: {
      flex: 1,
    },
    taskTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 2,
      fontFamily: 'Poppins_600SemiBold',
    },
    taskDetails: {
      fontSize: 12,
      color: currentTheme.colors.muted,
      fontFamily: 'Poppins_400Regular',
    },
    taskTime: {
      fontSize: 11,
      color: currentTheme.colors.muted,
      marginTop: 2,
      fontFamily: 'Poppins_400Regular',
    },
    completeButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: currentTheme.colors.success,
      alignItems: 'center',
      justifyContent: 'center',
    },
    completeButtonPending: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: currentTheme.colors.border,
    },
    progressBar: {
      height: 6,
      backgroundColor: currentTheme.colors.border,
      borderRadius: 3,
      marginTop: 16,
    },
    filterModalOverlay: {
      flex: 1,
      backgroundColor: currentTheme.colors.background + 'E6',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    filterModalCard: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 14,
      padding: 0,
      width: '100%',
      maxWidth: 320,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      overflow: 'hidden',
      shadowColor: currentTheme.colors.text,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    filterModalTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: currentTheme.colors.text,
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.colors.border,
      textAlign: 'center',
    },
    filterModalOption: {
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.colors.border + '60',
    },
    filterModalOptionText: {
      fontSize: 15,
      color: currentTheme.colors.primary,
      fontWeight: '500',
    },
    filterModalCancel: {
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderTopWidth: 1,
      borderTopColor: currentTheme.colors.border,
    },
    filterModalCancelText: {
      fontSize: 15,
      color: currentTheme.colors.text,
      fontWeight: '600',
      textAlign: 'center',
    },

    // Empty States
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 40,
      width: '100%',
    },
    emptyIcon: {
      fontSize: 48,
      marginBottom: 16,
      textAlign: 'center',
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 8,
      textAlign: 'center',
      width: '100%',
      fontFamily: 'Poppins_600SemiBold',
    },
    emptyMessage: {
      fontSize: 14,
      color: currentTheme.colors.muted,
      textAlign: 'center',
      width: '100%',
      fontFamily: 'Poppins_400Regular',
    },

    // Modal styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
    },
    modalContent: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 20,
      padding: 24,
      width: '95%',
      maxHeight: '85%',
      shadowColor: 'rgba(0, 0, 0, 0.3)',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 1,
      shadowRadius: 20,
      elevation: 10,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: currentTheme.colors.text,
      marginBottom: 20,
      textAlign: 'center',
      fontFamily: 'Poppins_700Bold',
    },
    inputGroup: {
      marginBottom: 16,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginBottom: 8,
      fontFamily: 'Poppins_600SemiBold',
    },
    textInput: {
      backgroundColor: currentTheme.colors.background,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: currentTheme.colors.text,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      fontFamily: 'Poppins_400Regular',
    },
    frequencyContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    frequencyButton: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      backgroundColor: 'transparent',
      minHeight: 60,
    },
    frequencyButtonActive: {
      backgroundColor: currentTheme.colors.primary + '15',
      borderColor: currentTheme.colors.primary,
    },
    frequencyButtonText: {
      fontSize: 11,
      fontWeight: '500',
      color: currentTheme.colors.secondary,
      fontFamily: 'Poppins_500Medium',
      textAlign: 'center',
      lineHeight: 14,
      marginTop: 4,
    },
    frequencyButtonTextActive: {
      color: currentTheme.colors.primary,
      fontWeight: '600',
      fontFamily: 'Poppins_600SemiBold',
    },
    frequencyButtonEmoji: {
      fontSize: 20,
      marginBottom: 2,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 24,
    },
    modalButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 6,
      alignItems: 'center',
      borderWidth: 1,
    },
    modalButtonSecondary: {
      backgroundColor: 'transparent',
      borderColor: currentTheme.colors.border,
    },
    modalButtonPrimary: {
      backgroundColor: currentTheme.colors.primary,
      borderColor: currentTheme.colors.primary,
    },
    modalButtonText: {
      fontSize: 15,
      fontWeight: '500',
      fontFamily: 'Poppins_500Medium',
    },
    modalButtonTextSecondary: {
      color: currentTheme.colors.text,
    },
    modalButtonTextPrimary: {
      color: getButtonTextColor(currentTheme.colors.primary, currentTheme.colors.background),
    },
    floatingTimerButton: {
      position: 'absolute',
      bottom: 100,
      right: 16,
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: currentTheme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: currentTheme.colors.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 12,
      zIndex: 1000,
      borderWidth: 3,
      borderColor: currentTheme.colors.background,
    },
    timerButtonContent: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    timerDisplay: {
      position: 'relative',
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    timerText: {
      fontSize: 10,
      fontWeight: '700',
      color: currentTheme.colors.background,
      fontFamily: 'Poppins_700Bold',
      zIndex: 2,
    },
    progressRing: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    progressFill: {
      position: 'absolute',
      width: 48,
      height: 48,
      borderRadius: 24,
      borderWidth: 2,
      borderColor: currentTheme.colors.background,
      borderRightColor: 'transparent',
      borderBottomColor: 'transparent',
      transform: [{ rotate: '-90deg' }],
    },
    subsectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: currentTheme.colors.text,
      marginTop: 20,
      marginBottom: 12,
      marginLeft: 4,
      fontFamily: 'Poppins_600SemiBold',
    },
    completedTaskCard: {
      opacity: 0.8,
      backgroundColor: currentTheme.colors.card + '60',
    },
    completedTaskTitle: {
      textDecorationLine: 'line-through',
      color: currentTheme.colors.muted,
      fontStyle: 'italic',
    },
    completedTaskDetails: {
      color: currentTheme.colors.secondary,
    },
    completedTaskTime: {
      color: currentTheme.colors.secondary,
    },
    completedButton: {
      backgroundColor: currentTheme.colors.success || '#4CAF50',
    },
  }), [currentTheme]); // Memoize styles based on theme

  // Loading timeout - eğer 5 saniye içinde loading false olmazsa force false yap
  useEffect(() => {
    if (tasksLoading || remindersLoading) {
      const timeout = setTimeout(() => {
        console.warn('⚠️ TasksAndRemindersScreen: Loading timeout (5 saniye), force false yapılıyor');
        // Loading state'ini force false yapamayız çünkü hook'tan geliyor
        // Ama en azından log'layalım
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [tasksLoading, remindersLoading]);

  // Debug: Loading state'ini log'la
  useEffect(() => {
    console.log('🔄 TasksAndRemindersScreen: Loading state - tasks:', tasksLoading, 'reminders:', remindersLoading);
  }, [tasksLoading, remindersLoading]);

  return (
    <SafeAreaView style={dynamicStyles.container}>
      {/* Header */}
      <View style={dynamicStyles.header}>
        <Text style={dynamicStyles.headerTitle}>
          {t('tasks.title')}
        </Text>
      </View>

      <ScrollView 
        style={dynamicStyles.container} 
        contentContainerStyle={dynamicStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Tek giriş noktası: görev ekle */}
        <TouchableOpacity
          style={dynamicStyles.quickAddBar}
          onPress={handleAddTask}
          activeOpacity={0.8}
        >
          <Ionicons name="add-circle-outline" size={24} color={currentTheme.colors.primary} />
          <Text style={dynamicStyles.quickAddBarText}>{t('tasks.quickAddPlaceholder')}</Text>
        </TouchableOpacity>

        {/* Görevler: sadece ana sekmeler + liste */}
        <View style={dynamicStyles.tasksSection}>
          {/* Tek satır: Günlük | Tümü | ⋯ (filtre menüsü) */}
          <View style={dynamicStyles.tabContainer}>
            {[
              { key: 'daily', label: t('tasks.daily') },
              { key: 'all', label: t('tasks.all') },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[dynamicStyles.tab, activeTab === tab.key && dynamicStyles.activeTab]}
                onPress={() => handleTabChange(tab.key as any)}
                activeOpacity={0.7}
              >
                <Text 
                  style={[
                    dynamicStyles.tabText, 
                    activeTab === tab.key && dynamicStyles.activeTabText
                  ]} 
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={dynamicStyles.tabFilterBtn}
              onPress={() => setShowFilterMenu(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="options-outline" size={20} color={currentTheme.colors.secondary} />
            </TouchableOpacity>
          </View>

          {/* AI Görev Önerileri - toplanabilir */}
          <View style={dynamicStyles.aiSuggestionsCard}>
            <TouchableOpacity
              style={dynamicStyles.aiSuggestionsHeaderRow}
              onPress={() => setAiCardExpanded(!aiCardExpanded)}
              activeOpacity={0.7}
            >
              <Text style={dynamicStyles.aiSuggestionsTitle}>{t('tasks.aiSuggestionsTitle')}</Text>
              <View style={dynamicStyles.aiSuggestionsHeaderRight}>
                <Text style={dynamicStyles.aiSuggestionsToggleText}>
                  {aiCardExpanded ? t('tasks.aiSuggestionsHide') : t('tasks.aiSuggestionsShow')}
                </Text>
                <Ionicons
                  name={aiCardExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={currentTheme.colors.secondary}
                />
              </View>
            </TouchableOpacity>
            {aiCardExpanded && (
              <>
                <Text style={dynamicStyles.aiSuggestionsSubtitle}>{t('tasks.aiSuggestionsSubtitle')}</Text>
                {!isGeminiAvailable() ? (
                  <Text style={dynamicStyles.aiSuggestionsUnavailable}>{t('tasks.aiSuggestionsUnavailable')}</Text>
                ) : !aiFetched && !aiLoading ? (
                  <TouchableOpacity style={dynamicStyles.aiSuggestionsButton} onPress={fetchAiSuggestions} activeOpacity={0.8}>
                    <Ionicons name="sparkles" size={20} color={currentTheme.colors.background} />
                    <Text style={dynamicStyles.aiSuggestionsButtonText}>{t('tasks.aiSuggestionsGet')}</Text>
                  </TouchableOpacity>
                ) : aiLoading ? (
                  <Text style={dynamicStyles.aiSuggestionsLoading}>{t('tasks.aiSuggestionsLoading')}</Text>
                ) : aiSuggestions.length > 0 ? (
                  <>
                    <View style={dynamicStyles.aiSuggestionsList}>
                      {aiSuggestions.map((suggestion, index) => (
                        <View key={index} style={dynamicStyles.aiSuggestionItem}>
                          <Text style={dynamicStyles.aiSuggestionText} numberOfLines={2}>{suggestion}</Text>
                          <TouchableOpacity style={dynamicStyles.aiSuggestionAddBtn} onPress={() => addSuggestionAsTask(suggestion)}>
                            <Text style={dynamicStyles.aiSuggestionAddBtnText}>{t('tasks.aiSuggestionsAdd')}</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                    <Text style={dynamicStyles.aiSuggestionsOncePerDay}>{t('tasks.aiSuggestionsOncePerDay')}</Text>
                  </>
                ) : aiQuotaUsedToday ? (
                  <Text style={dynamicStyles.aiSuggestionsEmpty}>{t('tasks.aiSuggestionsUsedToday')}</Text>
                ) : (
                  <Text style={dynamicStyles.aiSuggestionsEmpty}>{t('tasks.aiSuggestionsEmpty')}</Text>
                )}
              </>
            )}
          </View>

          <Animated.View style={{ opacity: fadeAnim }}>
            {filteredTasks.length === 0 ? (
              <View style={dynamicStyles.emptyState}>
                <Text style={dynamicStyles.emptyIcon}>🌿</Text>
                <Text style={dynamicStyles.emptyTitle}>
                  {t('tasks.noTasks')}
                </Text>
                <Text style={dynamicStyles.emptyMessage}>
                  {t('tasks.addFirstTask')}
                </Text>
              </View>
            ) : (
              <View>
                {/* Tek liste: tike basınca yerinde üstü çizilir */}
                {filteredTasks.filter(t => t.title && t.title.trim().length > 0).map((task) => {
                  const isCompleted = task.isCompleted;
                  return (
                    <TouchableOpacity
                      key={task.id}
                      style={[
                        dynamicStyles.taskCard,
                        isCompleted && dynamicStyles.completedTaskCard,
                        selectedTaskId === task.id && !isCompleted && {
                          borderWidth: 3,
                          borderColor: currentTheme.colors.primary,
                          backgroundColor: currentTheme.colors.primary + '15',
                          shadowColor: currentTheme.colors.primary,
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.3,
                          shadowRadius: 8,
                          elevation: 6,
                        }
                      ]}
                      onPress={() => {
                        if (isCompleted) return;
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                        const newSelectedId = selectedTaskId === task.id ? null : task.id;
                        setSelectedTaskId(newSelectedId);
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={dynamicStyles.taskLeft}>
                        <Text style={dynamicStyles.taskEmoji}>{task.emoji}</Text>
                        <View style={dynamicStyles.taskContent}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={[
                              dynamicStyles.taskTitle,
                              isCompleted && dynamicStyles.completedTaskTitle
                            ]}>
                              {task.title?.trim() || 'İsimsiz Görev'}
                            </Text>
                            {selectedTaskId === task.id && !isCompleted && (
                              <View style={{
                                backgroundColor: currentTheme.colors.primary,
                                borderRadius: 10,
                                paddingHorizontal: 8,
                                paddingVertical: 2,
                              }}>
                                <Text style={{
                                  color: currentTheme.colors.background,
                                  fontSize: 10,
                                  fontWeight: '700',
                                }}>
                                  🎯
                                </Text>
                              </View>
                            )}
                          </View>
                          <Text style={[
                            dynamicStyles.taskDetails,
                            isCompleted && dynamicStyles.completedTaskDetails
                          ]}>
                            {task.category} • {task.estimatedTime || '15 dk'}
                          </Text>
                          <Text style={[
                            dynamicStyles.taskTime,
                            isCompleted && dynamicStyles.completedTaskTime
                          ]}>⏰ {task.estimatedTime || '08:00'}</Text>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <TouchableOpacity
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: currentTheme.colors.danger + '20',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                          onPress={(e) => {
                            e.stopPropagation();
                            handleDeleteTask(task.id);
                          }}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={16} color={currentTheme.colors.danger} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            dynamicStyles.completeButton,
                            !isCompleted && dynamicStyles.completeButtonPending,
                            isCompleted && dynamicStyles.completedButton,
                          ]}
                          onPress={(e) => {
                            e.stopPropagation();
                            handleTaskComplete(task.id);
                          }}
                          activeOpacity={0.7}
                        >
                          {isCompleted && (
                            <Ionicons name="checkmark" size={16} color={currentTheme.colors.background} />
                          )}
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </Animated.View>
        </View>

      </ScrollView>

      {/* Filtre menüsü - temaya uyumlu modal */}
      <Modal
        visible={showFilterMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilterMenu(false)}
      >
        <TouchableOpacity
          style={dynamicStyles.filterModalOverlay}
          activeOpacity={1}
          onPress={() => setShowFilterMenu(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={dynamicStyles.filterModalCard}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={dynamicStyles.filterModalTitle}>{t('tasks.filterBy')}</Text>
            <TouchableOpacity
              style={dynamicStyles.filterModalOption}
              onPress={() => { handleTabChange('weekly'); setShowFilterMenu(false); }}
            >
              <Text style={dynamicStyles.filterModalOptionText}>{t('tasks.weekly')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={dynamicStyles.filterModalOption}
              onPress={() => { handleTabChange('monthly'); setShowFilterMenu(false); }}
            >
              <Text style={dynamicStyles.filterModalOptionText}>{t('tasks.monthly')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={dynamicStyles.filterModalOption}
              onPress={() => { handleTabChange('future'); setShowFilterMenu(false); }}
            >
              <Text style={dynamicStyles.filterModalOptionText}>{t('tasks.future')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={dynamicStyles.filterModalCancel}
              onPress={() => setShowFilterMenu(false)}
            >
              <Text style={dynamicStyles.filterModalCancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Add Task Modal */}
      <Modal
        visible={showAddTaskModal && !showFocusMode}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAddTaskModal(false)}
      >
        <KeyboardAvoidingView 
          style={dynamicStyles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <View style={dynamicStyles.modalContent}>
            <Text style={dynamicStyles.modalTitle}>📝 {t('tasks.addTask')}</Text>
            
            <ScrollView
              style={{ maxHeight: 400 }}
              contentContainerStyle={{ paddingBottom: 20 }}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled={true}
            >
            <View style={dynamicStyles.inputGroup}>
              <Text style={dynamicStyles.inputLabel}>{t('tasks.taskTitle')}</Text>
              <TextInput
                style={dynamicStyles.textInput}
                value={taskTitle}
                onChangeText={setTaskTitle}
                placeholder={t('tasks.enterTaskTitle')}
                placeholderTextColor={currentTheme.colors.muted}
                autoCorrect={false}
                autoCapitalize="sentences"
                textContentType="none"
              />
            </View>

            <View style={dynamicStyles.inputGroup}>
              <Text style={dynamicStyles.inputLabel}>{t('tasks.duration')}</Text>
              <Text style={{ fontSize: 12, color: currentTheme.colors.muted, marginBottom: 4 }}>
                {t('tasks.estimatedTimeDescription')}
              </Text>
              <TextInput
                style={dynamicStyles.textInput}
                value={taskEstimatedTime}
                onChangeText={setTaskEstimatedTime}
                placeholder="15"
                placeholderTextColor={currentTheme.colors.muted}
                keyboardType="numeric"
                autoCorrect={false}
                textContentType="none"
              />
            </View>

            <View style={dynamicStyles.inputGroup}>
              <Text style={dynamicStyles.inputLabel}>{t('tasks.dueDate')}</Text>
              <Text style={{ fontSize: 12, color: currentTheme.colors.muted, marginBottom: 4 }}>
                {(() => {
                  const today = new Date().toISOString().split('T')[0];
                  return taskDate > today 
                    ? t('tasks.futureDateMessage')
                    : t('tasks.pastOrTodayMessage');
                })()}
              </Text>
              <TextInput
                style={dynamicStyles.textInput}
                value={taskDate}
                onChangeText={setTaskDate}
                placeholder={t('tasks.dateFormatPlaceholder')}
                placeholderTextColor={currentTheme.colors.muted}
              />
            </View>

            <View style={dynamicStyles.inputGroup}>
              <Text style={dynamicStyles.inputLabel}>{t('tasks.dueTime')}</Text>
              <Text style={{ fontSize: 12, color: currentTheme.colors.muted, marginBottom: 4 }}>
                {t('tasks.dueTimeDescription')}
              </Text>
              <TextInput
                style={dynamicStyles.textInput}
                value={taskTime}
                onChangeText={setTaskTime}
                placeholder="09:00"
                placeholderTextColor={currentTheme.colors.muted}
              />
            </View>

            {/* Sıklık seçimi - sadece bugün/geçmiş tarih için aktif */}
            {(() => {
              const today = new Date().toISOString().split('T')[0];
              return taskDate <= today;
            })() && (
              <View style={dynamicStyles.inputGroup}>
                <Text style={dynamicStyles.inputLabel}>{t('tasks.frequency')}</Text>
                <Text style={{ fontSize: 12, color: currentTheme.colors.muted, marginBottom: 8 }}>
                  {t('tasks.frequencyQuestion')}
                </Text>
                <View style={dynamicStyles.frequencyContainer}>
                  {[
                    { key: 'daily', label: t('tasks.daily'), emoji: '📅', description: t('tasks.everyDay') },
                    { key: 'weekly', label: t('tasks.weekly'), emoji: '📆', description: t('tasks.everyWeek') },
                    { key: 'monthly', label: t('tasks.monthly'), emoji: '🗓️', description: t('tasks.everyMonth') },
                  ].map((freq) => (
                    <TouchableOpacity
                      key={freq.key}
                      style={[
                        dynamicStyles.frequencyButton,
                        taskFrequency === freq.key && dynamicStyles.frequencyButtonActive
                      ]}
                      onPress={() => setTaskFrequency(freq.key as any)}
                    >
                      <Text style={dynamicStyles.frequencyButtonEmoji}>
                        {freq.emoji}
                      </Text>
                      <Text style={[
                        dynamicStyles.frequencyButtonText,
                        taskFrequency === freq.key && dynamicStyles.frequencyButtonTextActive
                      ]}>
                        {freq.label}
                      </Text>
                      <Text style={{
                        fontSize: 10,
                        color: currentTheme.colors.muted,
                        marginTop: 2,
                        opacity: taskFrequency === freq.key ? 1 : 0.6
                      }}>
                        {freq.description}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            
            {/* Gelecek tarih uyarısı */}
            {(() => {
              const today = new Date().toISOString().split('T')[0];
              return taskDate > today;
            })() && (
              <View style={{
                backgroundColor: currentTheme.colors.primary + '15',
                padding: 12,
                borderRadius: 8,
                marginBottom: 16,
                borderLeftWidth: 3,
                borderLeftColor: currentTheme.colors.primary,
              }}>
                <Text style={{
                  color: currentTheme.colors.primary,
                  fontSize: 13,
                  fontWeight: '600',
                }}>
                  ℹ️ {t('tasks.futureDateSelected')}
                </Text>
                <Text style={{
                  color: currentTheme.colors.muted,
                  fontSize: 12,
                  marginTop: 4,
                }}>
                  {t('tasks.futureDateInfo')}
                </Text>
              </View>
            )}

            {/* Hatırlatıcı Ekle Toggle */}
            <View style={dynamicStyles.inputGroup}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={dynamicStyles.inputLabel}>{t('tasks.addReminder')}</Text>
                  <Text style={{ fontSize: 12, color: currentTheme.colors.muted, marginTop: 4 }}>
                    {t('tasks.addReminderDescription')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    width: 50,
                    height: 30,
                    borderRadius: 15,
                    backgroundColor: taskHasReminder ? currentTheme.colors.primary : currentTheme.colors.border,
                    justifyContent: 'center',
                    paddingHorizontal: 3,
                  }}
                  onPress={() => {
                    setTaskHasReminder(!taskHasReminder);
                    Animated.spring(toggleAnim, {
                      toValue: !taskHasReminder ? 1 : 0,
                      useNativeDriver: true,
                      tension: 150,
                      friction: 8,
                    }).start();
                  }}
                  activeOpacity={0.8}
                >
                  <Animated.View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: 'white',
                      transform: [
                        {
                          translateX: toggleAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0, 20],
                          }),
                        },
                      ],
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 3,
                      elevation: 3,
                    }}
                  />
                </TouchableOpacity>
              </View>
            </View>

            </ScrollView>
            
            <View style={dynamicStyles.modalButtons}>
              <TouchableOpacity
                style={[dynamicStyles.modalButton, dynamicStyles.modalButtonSecondary]}
                onPress={() => setShowAddTaskModal(false)}
              >
                <Text style={[dynamicStyles.modalButtonText, dynamicStyles.modalButtonTextSecondary]}>
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[dynamicStyles.modalButton, dynamicStyles.modalButtonPrimary]}
                onPress={handleSaveTask}
              >
                <Text style={[dynamicStyles.modalButtonText, dynamicStyles.modalButtonTextPrimary]}>
                  {t('common.save')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Floating Timer - sadece görev seçiliyken göster, sayfa sade kalsın */}
      {selectedTaskId != null && (
      <TouchableOpacity
        style={dynamicStyles.floatingTimerButton}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          if (selectedTaskId) {
            const selectedTask = tasks.find(t => t.id === selectedTaskId);
            console.log('🎯 Pomodoro başlatılıyor, seçili görev:', selectedTask?.title);
          } else {
            console.log('⏰ Pomodoro başlatılıyor (görev seçili değil)');
          }
          setShowFocusMode(true);
        }}
        activeOpacity={0.8}
      >
        <FloatingTimerButton
          selectedTaskId={selectedTaskId}
          tasks={tasks}
          onPress={() => setShowFocusMode(true)}
        />
      </TouchableOpacity>
      )}

      {/* Focus Mode Modal */}
      {/* CRITICAL FIX: Only render Modal when showFocusMode is true to prevent performance issues */}
      {showFocusMode && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={true}
          onRequestClose={handleFocusModeRequestClose}
          presentationStyle="overFullScreen"
          hardwareAccelerated={true}
        >
          <FocusMode
            visible={true}
            onClose={handleFocusModeClose}
            selectedTaskTitle={selectedTaskTitle}
          />
        </Modal>
      )}

      {/* App Tour */}
      {tour.currentStep && (
        <AppTour
          visible={tour.tourVisible}
          currentStep={tour.currentTourStep}
          totalSteps={tour.totalSteps}
          step={tour.currentStep}
          onNext={tour.handleNext}
          onSkip={tour.handleSkip}
          onComplete={tour.handleComplete}
        />
      )}

      {/* Görev silme onayı - temaya uyumlu */}
      <CustomAlert
        visible={showDeleteTaskConfirm}
        title={t('tasks.deleteTask')}
        message={t('tasks.confirmDeleteTask')}
        type="warning"
        primaryButton={{
          text: t('common.delete'),
          onPress: handleConfirmDeleteTask,
          style: 'danger',
        }}
        secondaryButton={{
          text: t('common.cancel'),
          onPress: () => {
            setShowDeleteTaskConfirm(false);
            setDeleteTaskId(null);
          },
          style: 'secondary',
        }}
        onClose={() => {
          setShowDeleteTaskConfirm(false);
          setDeleteTaskId(null);
        }}
      />

      {/* Reminder Success Modal - Sadece ilk hatırlatıcı eklendiğinde */}
      {reminderSuccessData && (
        <CustomAlert
          visible={showReminderSuccessModal}
          title={currentLanguage === 'tr' ? '✅ Başarılı' : '✅ Success'}
          message={currentLanguage === 'tr'
            ? `🔔 Hatırlatıcı eklendi!\n\n${reminderSuccessData.title}\n⏰ ${reminderSuccessData.time} - ${reminderSuccessData.repeatText}\n\n📱 Bildirim nerede görünür?\n• Kilit ekranında\n• Bildirim merkezinde (yukarıdan aşağı kaydır)\n• Uygulama açıkken banner olarak\n\nBildirim bu saatte gelecek!`
            : `🔔 Reminder added!\n\n${reminderSuccessData.title}\n⏰ ${reminderSuccessData.time} - ${reminderSuccessData.repeatText}\n\n📱 Where will the notification appear?\n• On lock screen\n• In notification center (swipe down from top)\n• As a banner when app is open\n\nYou'll receive a notification at this time!`}
          type="success"
          primaryButton={{
            text: currentLanguage === 'tr' ? 'Tamam' : 'OK',
            onPress: () => {
              setShowReminderSuccessModal(false);
              setReminderSuccessData(null);
            },
            style: 'primary',
          }}
          onClose={() => {
            setShowReminderSuccessModal(false);
            setReminderSuccessData(null);
          }}
        />
      )}
    </SafeAreaView>
  );
}
