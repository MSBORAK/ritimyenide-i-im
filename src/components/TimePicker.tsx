import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Ionicons } from '@expo/vector-icons';

interface TimePickerProps {
  selectedTime?: string; // HH:MM format
  onTimeSelect: (time: string) => void;
  placeholder?: string;
  label?: string;
}

const { width } = Dimensions.get('window');

export default function TimePicker({
  selectedTime,
  onTimeSelect,
  placeholder = "Saat seç",
  label,
}: TimePickerProps) {
  const { currentTheme } = useTheme();
  const { currentLanguage } = useLanguage();
  const [showModal, setShowModal] = useState(false);
  const [selectedHour, setSelectedHour] = useState<number>(9);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);
  const hourScrollRef = React.useRef<ScrollView>(null);
  const minuteScrollRef = React.useRef<ScrollView>(null);

  // Modal açıldığında seçili saati parse et ve scroll pozisyonunu ayarla
  React.useEffect(() => {
    if (selectedTime && showModal) {
      const [hour, minute] = selectedTime.split(':').map(Number);
      if (!isNaN(hour) && !isNaN(minute)) {
        setSelectedHour(hour);
        setSelectedMinute(minute);
        
        // Scroll pozisyonunu ayarla
        setTimeout(() => {
          const itemHeight = 48;
          hourScrollRef.current?.scrollTo({ y: hour * itemHeight, animated: true });
          minuteScrollRef.current?.scrollTo({ y: minute * itemHeight, animated: true });
        }, 100);
      }
    }
  }, [selectedTime, showModal]);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const formatTime = (hour: number, minute: number) => {
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  };

  const getTimeDisplayText = () => {
    if (!selectedTime) return placeholder;
    return selectedTime;
  };

  const handleTimeSelect = () => {
    const timeString = formatTime(selectedHour, selectedMinute);
    onTimeSelect(timeString);
    setShowModal(false);
  };

  const dynamicStyles = StyleSheet.create({
    container: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: currentTheme.colors.text,
      marginBottom: 8,
    },
    timeButton: {
      backgroundColor: currentTheme.colors.background,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: currentTheme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    timeButtonText: {
      fontSize: 16,
      color: currentTheme.colors.text,
      flex: 1,
    },
    placeholderText: {
      fontSize: 16,
      color: currentTheme.colors.secondary,
      flex: 1,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: currentTheme.colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingTop: 20,
      paddingBottom: 40,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingBottom: 20,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: currentTheme.colors.text,
    },
    closeButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: currentTheme.colors.background,
    },
    pickerContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 30,
    },
    pickerColumn: {
      flex: 1,
      maxHeight: 200,
    },
    pickerItem: {
      paddingVertical: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pickerItemText: {
      fontSize: 24,
      fontWeight: '400',
      color: currentTheme.colors.text,
    },
    selectedPickerItem: {
      backgroundColor: currentTheme.colors.primary + '20',
      borderRadius: 12,
    },
    selectedPickerItemText: {
      fontSize: 28,
      fontWeight: '700',
      color: currentTheme.colors.primary,
    },
    separator: {
      fontSize: 28,
      fontWeight: '700',
      color: currentTheme.colors.text,
      marginHorizontal: 10,
    },
    confirmButton: {
      backgroundColor: currentTheme.colors.primary,
      borderRadius: 12,
      paddingVertical: 16,
      marginHorizontal: 20,
      marginTop: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: 'white',
    },
  });

  return (
    <View style={dynamicStyles.container}>
      {label && <Text style={dynamicStyles.label}>{label}</Text>}
      
      <TouchableOpacity
        style={dynamicStyles.timeButton}
        onPress={() => setShowModal(true)}
      >
        <Text style={selectedTime ? dynamicStyles.timeButtonText : dynamicStyles.placeholderText}>
          {getTimeDisplayText()}
        </Text>
        <Ionicons name="time-outline" size={20} color={currentTheme.colors.secondary} />
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={dynamicStyles.modalOverlay}>
          <View style={dynamicStyles.modalContent}>
            <View style={dynamicStyles.modalHeader}>
              <Text style={dynamicStyles.modalTitle}>⏰ Saat Seç</Text>
              <TouchableOpacity
                style={dynamicStyles.closeButton}
                onPress={() => setShowModal(false)}
              >
                <Ionicons name="close" size={20} color={currentTheme.colors.text} />
              </TouchableOpacity>
            </View>

            <View style={dynamicStyles.pickerContainer}>
              <ScrollView
                ref={hourScrollRef}
                style={dynamicStyles.pickerColumn}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 80 }}
                onScroll={(e) => {
                  const offsetY = e.nativeEvent.contentOffset.y;
                  const itemHeight = 48;
                  const index = Math.round(offsetY / itemHeight);
                  if (index >= 0 && index < hours.length) {
                    setSelectedHour(hours[index]);
                  }
                }}
                scrollEventThrottle={16}
                snapToInterval={48}
                decelerationRate="fast"
              >
                {hours.map((hour) => (
                  <TouchableOpacity
                    key={hour}
                    style={[
                      dynamicStyles.pickerItem,
                      selectedHour === hour && dynamicStyles.selectedPickerItem,
                    ]}
                    onPress={() => {
                      setSelectedHour(hour);
                      hourScrollRef.current?.scrollTo({ y: hour * 48, animated: true });
                    }}
                  >
                    <Text
                      style={[
                        dynamicStyles.pickerItemText,
                        selectedHour === hour && dynamicStyles.selectedPickerItemText,
                      ]}
                    >
                      {String(hour).padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={dynamicStyles.separator}>:</Text>

              <ScrollView
                ref={minuteScrollRef}
                style={dynamicStyles.pickerColumn}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 80 }}
                onScroll={(e) => {
                  const offsetY = e.nativeEvent.contentOffset.y;
                  const itemHeight = 48;
                  const index = Math.round(offsetY / itemHeight);
                  if (index >= 0 && index < minutes.length) {
                    setSelectedMinute(minutes[index]);
                  }
                }}
                scrollEventThrottle={16}
                snapToInterval={48}
                decelerationRate="fast"
              >
                {minutes.map((minute) => (
                  <TouchableOpacity
                    key={minute}
                    style={[
                      dynamicStyles.pickerItem,
                      selectedMinute === minute && dynamicStyles.selectedPickerItem,
                    ]}
                    onPress={() => {
                      setSelectedMinute(minute);
                      minuteScrollRef.current?.scrollTo({ y: minute * 48, animated: true });
                    }}
                  >
                    <Text
                      style={[
                        dynamicStyles.pickerItemText,
                        selectedMinute === minute && dynamicStyles.selectedPickerItemText,
                      ]}
                    >
                      {String(minute).padStart(2, '0')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <TouchableOpacity
              style={dynamicStyles.confirmButton}
              onPress={handleTimeSelect}
            >
              <Text style={dynamicStyles.confirmButtonText}>
                {currentLanguage === 'tr' ? 'Tamam' : 'OK'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
