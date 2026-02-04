import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { getButtonTextColor } from '../utils/colorUtils';

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'success' | 'warning' | 'error' | 'info';
  primaryButton?: {
    text: string;
    onPress: () => void;
    style?: 'primary' | 'danger' | 'secondary';
  };
  secondaryButton?: {
    text: string;
    onPress: () => void;
    style?: 'primary' | 'danger' | 'secondary';
  };
  onClose?: () => void;
}

const { width } = Dimensions.get('window');

export const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  title,
  message,
  type = 'info',
  primaryButton,
  secondaryButton,
  onClose,
}) => {
  const { currentTheme } = useTheme();

  const getTypeConfig = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'checkmark-circle',
          iconColor: currentTheme.colors.success,
          bgColor: currentTheme.colors.card,
          borderColor: currentTheme.colors.success,
          titleColor: currentTheme.colors.text,
        };
      case 'warning':
        return {
          icon: 'warning' as any,
          iconColor: '#f59e0b',
          bgColor: currentTheme.colors.card,
          borderColor: '#f59e0b',
          titleColor: currentTheme.colors.text,
        };
      case 'error':
        return {
          icon: 'close-circle',
          iconColor: currentTheme.colors.danger,
          bgColor: currentTheme.colors.card,
          borderColor: currentTheme.colors.danger,
          titleColor: currentTheme.colors.text,
        };
      default: // info
        return {
          icon: 'information-circle',
          iconColor: currentTheme.colors.primary,
          bgColor: currentTheme.colors.card,
          borderColor: currentTheme.colors.primary,
          titleColor: currentTheme.colors.text,
        };
    }
  };

  const getButtonStyle = (buttonStyle: 'primary' | 'danger' | 'secondary' = 'primary') => {
    switch (buttonStyle) {
      case 'danger':
        return {
          backgroundColor: currentTheme.colors.danger,
          borderColor: currentTheme.colors.danger,
        };
      case 'secondary':
        return {
          backgroundColor: currentTheme.colors.background,
          borderColor: currentTheme.colors.border,
        };
      default: // primary
        return {
          backgroundColor: currentTheme.colors.primary,
          borderColor: currentTheme.colors.primary,
        };
    }
  };

  const typeConfig = getTypeConfig();
  const { height } = Dimensions.get('window');
  const safeAreaBottom = Platform.OS === 'ios' ? 34 : 0;
  const safeAreaTop = Platform.OS === 'ios' ? 44 : 0;
  const padding = 24;
  const availableHeight = height - safeAreaTop - safeAreaBottom - padding;
  const modalHeight = Math.min(availableHeight, height * 0.48);

  const APPROX_HEADER = 118;
  const APPROX_FOOTER = 88;
  const scrollAreaHeight = Math.max(120, modalHeight - APPROX_HEADER - APPROX_FOOTER - 32);

  const dynamicStyles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: currentTheme.colors.background + 'E6',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 20,
    },
    container: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 20,
      padding: 0,
      width: width * 0.84,
      maxWidth: 340,
      maxHeight: modalHeight,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
      borderWidth: 2,
      borderColor: typeConfig.borderColor,
      overflow: 'hidden',
      flexDirection: 'column',
      flex: 0,
    },
    header: {
      backgroundColor: typeConfig.bgColor,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      padding: 14,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: typeConfig.borderColor,
      flexShrink: 0,
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: currentTheme.colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
      shadowColor: typeConfig.iconColor,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 4,
      borderWidth: 2,
      borderColor: typeConfig.iconColor + '30',
    },
    title: {
      fontSize: 18,
      fontWeight: 'bold',
      color: typeConfig.titleColor,
      textAlign: 'center',
      marginBottom: 4,
    },
    content: {
      flexShrink: 1,
      padding: 14,
      minHeight: 0,
      overflow: 'hidden',
    },
    scrollContent: {
      paddingBottom: 24,
      flexGrow: 0,
    },
    message: {
      fontSize: 15,
      color: currentTheme.colors.text,
      textAlign: 'left',
      lineHeight: 22,
      flexShrink: 0,
    },
    buttonContainer: {
      gap: 8,
      padding: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: currentTheme.colors.border + '30',
      backgroundColor: currentTheme.colors.card,
      flexShrink: 0,
    },
    button: {
      paddingVertical: 12,
      paddingHorizontal: 18,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 3,
    },
    buttonText: {
      fontSize: 15,
      fontWeight: 'bold',
      marginLeft: 6,
    },
    secondaryButtonText: {
      color: currentTheme.colors.text,
      fontWeight: '600',
    },
    closeButton: {
      position: 'absolute',
      top: 12,
      right: 12,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: currentTheme.colors.accent,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
        <View style={dynamicStyles.overlay}>
          {/* Arka plana basınca kapanır; karta basınca ScrollView scroll alır */}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={onClose}
          />
          <View style={dynamicStyles.container}>
          {/* Close Button */}
          {onClose && (
            <TouchableOpacity style={dynamicStyles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={20} color={currentTheme.colors.text} />
            </TouchableOpacity>
          )}

          {/* Header - sabit */}
          <View style={dynamicStyles.header}>
            <View style={dynamicStyles.iconContainer}>
              <Ionicons name={typeConfig.icon} size={28} color={typeConfig.iconColor} />
            </View>
            <Text style={dynamicStyles.title}>{title}</Text>
          </View>

          {/* Orta metin alanı: sadece burası ScrollView ile kayar */}
          <View style={dynamicStyles.content}>
            <ScrollView
              style={{ maxHeight: scrollAreaHeight }}
              contentContainerStyle={dynamicStyles.scrollContent}
              showsVerticalScrollIndicator={true}
              bounces={true}
              keyboardShouldPersistTaps="handled"
              scrollEnabled={true}
              nestedScrollEnabled={true}
            >
              <Text style={dynamicStyles.message} selectable={true}>
                {message || 'No content available'}
              </Text>
            </ScrollView>
          </View>

          {/* OK butonu - sabit */}
          <View style={dynamicStyles.buttonContainer}>
              {primaryButton && (
                <TouchableOpacity
                  style={[
                    dynamicStyles.button,
                    getButtonStyle(primaryButton.style),
                  ]}
                  onPress={primaryButton.onPress}
                >
                  <Ionicons 
                    name="checkmark" 
                    size={20} 
                    color={primaryButton.style === 'secondary' 
                      ? currentTheme.colors.text 
                      : getButtonTextColor(
                          getButtonStyle(primaryButton.style).backgroundColor as string,
                          currentTheme.colors.background
                        )
                    } 
                  />
                  <Text style={[
                    dynamicStyles.buttonText,
                    { 
                      color: primaryButton.style === 'secondary' 
                        ? currentTheme.colors.text 
                        : getButtonTextColor(
                            getButtonStyle(primaryButton.style).backgroundColor as string,
                            currentTheme.colors.background
                          )
                    }
                  ]}>{primaryButton.text}</Text>
                </TouchableOpacity>
              )}

              {secondaryButton && (
                <TouchableOpacity
                  style={[
                    dynamicStyles.button,
                    getButtonStyle(secondaryButton.style),
                  ]}
                  onPress={secondaryButton.onPress}
                >
                  <Ionicons 
                    name="refresh" 
                    size={20} 
                    color={secondaryButton.style === 'secondary' 
                      ? currentTheme.colors.text 
                      : getButtonTextColor(
                          getButtonStyle(secondaryButton.style).backgroundColor as string,
                          currentTheme.colors.background
                        )
                    } 
                  />
                  <Text style={[
                    secondaryButton.style === 'secondary' 
                      ? dynamicStyles.secondaryButtonText 
                      : dynamicStyles.buttonText,
                    { 
                      color: secondaryButton.style === 'secondary' 
                        ? currentTheme.colors.text 
                        : getButtonTextColor(
                            getButtonStyle(secondaryButton.style).backgroundColor as string,
                            currentTheme.colors.background
                          )
                    }
                  ]}>
                    {secondaryButton.text}
                  </Text>
                </TouchableOpacity>
              )}
          </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};
