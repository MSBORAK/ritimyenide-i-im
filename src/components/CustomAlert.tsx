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
  const safeAreaBottom = Platform.OS === 'ios' ? 34 : 0; // iOS home indicator height
  const safeAreaTop = Platform.OS === 'ios' ? 44 : 0; // iOS status bar height
  const padding = 30; // Padding for modal spacing
  const availableHeight = height - safeAreaTop - safeAreaBottom - padding;
  // Beyaz kart sabit yükseklik: ekranın %65'i (60-70 arası)
  const modalHeight = Math.min(availableHeight, height * 0.65);

  // Orta alan (ScrollView) sabit yükseklik: yaklaşık header ~148px, footer ~100px, padding 40
  const APPROX_HEADER = 148;
  const APPROX_FOOTER = 100;
  const scrollAreaHeight = Math.max(150, modalHeight - APPROX_HEADER - APPROX_FOOTER - 40);

  const dynamicStyles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: currentTheme.colors.background + 'E6', // %90 opacity
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: Platform.OS === 'ios' ? 15 : 15, // Less padding for taller modal
    },
    // Beyaz kart: sabit yükseklik, başlık ve buton sabit, sadece orta alan scroll
    container: {
      backgroundColor: currentTheme.colors.card,
      borderRadius: 24,
      padding: 0,
      width: width * 0.9,
      maxWidth: 400,
      height: modalHeight,
      maxHeight: modalHeight,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 10,
      borderWidth: 2,
      borderColor: typeConfig.borderColor,
      overflow: 'hidden',
      flexDirection: 'column',
      flex: 0,
    },
    // Başlık (Privacy Policy): sabit, scroll dışında
    header: {
      backgroundColor: typeConfig.bgColor,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
      padding: 20,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: typeConfig.borderColor,
      flexShrink: 0,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: currentTheme.colors.card,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
      shadowColor: typeConfig.iconColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
      borderWidth: 2,
      borderColor: typeConfig.iconColor + '30',
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      color: typeConfig.titleColor,
      textAlign: 'center',
      marginBottom: 8,
    },
    // Orta alan: sadece burası scroll olacak (flex: 1 + minHeight: 0 zorunlu)
    content: {
      flex: 1,
      padding: 20,
      minHeight: 0,
      overflow: 'hidden',
    },
    scrollContent: {
      paddingBottom: 48,
      flexGrow: 0,
    },
    message: {
      fontSize: 16,
      color: currentTheme.colors.text,
      textAlign: 'left',
      lineHeight: 24,
      flexShrink: 0,
    },
    // OK butonu: sabit, scroll dışında
    buttonContainer: {
      gap: 12,
      padding: 20,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: currentTheme.colors.border + '30',
      backgroundColor: currentTheme.colors.card,
      flexShrink: 0,
    },
    button: {
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: 16,
      borderWidth: 2,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: 'bold',
      marginLeft: 8,
    },
    secondaryButtonText: {
      color: currentTheme.colors.text,
      fontWeight: '600',
    },
    closeButton: {
      position: 'absolute',
      top: 16,
      right: 16,
      width: 32,
      height: 32,
      borderRadius: 16,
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
              <Ionicons name={typeConfig.icon} size={32} color={typeConfig.iconColor} />
            </View>
            <Text style={dynamicStyles.title}>{title}</Text>
          </View>

          {/* Orta metin alanı: sadece burası ScrollView ile kayar */}
          <View style={dynamicStyles.content}>
            <ScrollView
              style={{ height: scrollAreaHeight }}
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
