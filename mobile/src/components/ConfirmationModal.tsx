import React from 'react';

import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';

import {
  Info,
  CircleCheck,
  TriangleAlert,
  CircleAlert,
  X,
} from 'lucide-react-native';

export type ModalVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  description?: string;
  variant?: ModalVariant;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  showCloseButton?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const COLORS = {
  navy: '#132A49',
  blue: '#2463EB',
  white: '#FFFFFF',
  muted: '#64748B',
  border: '#E2E8F0',
};

// Define the appearance of each modal variant
const VARIANTS = {
  info: {
    color: '#2463EB',
    background: '#EFF6FF',
    icon: Info,
  },

  success: {
    color: '#15803D',
    background: '#E7F5EC',
    icon: CircleCheck,
  },

  warning: {
    color: '#B45309',
    background: '#FFF4E5',
    icon: TriangleAlert,
  },

  danger: {
    color: '#DC2626',
    background: '#FEE2E2',
    icon: CircleAlert,
  },
};

export default function ConfirmationModal({
  visible,
  title,
  message,
  description,
  variant = 'info',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  showCancel = true,
  showCloseButton = true,
  onConfirm,
  onCancel,
}: Props) {
  const configuration = VARIANTS[variant];

  const ModalIcon = configuration.icon;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View
          style={styles.modalContainer}
          accessibilityViewIsModal
        >
          {showCloseButton && (
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              hitSlop={8}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <X
                size={21}
                color={COLORS.muted}
                strokeWidth={2}
              />
            </Pressable>
          )}

          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalContent}
          >
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor:
                    configuration.background,
                },
              ]}
            >
              <ModalIcon
                size={34}
                color={configuration.color}
                strokeWidth={1.8}
              />
            </View>

            <Text
              accessibilityRole="header"
              style={styles.title}
            >
              {title}
            </Text>

            <Text style={styles.message}>
              {message}
            </Text>

            {/* Display additional information when provided */}
            {description ? (
              <View
                style={[
                  styles.descriptionContainer,
                  {
                    backgroundColor:
                      configuration.background,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.description,
                    {
                      color: configuration.color,
                    },
                  ]}
                >
                  {description}
                </Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                onPress={onConfirm}
                accessibilityRole="button"
                accessibilityLabel={confirmText}
                style={({ pressed }) => [
                  styles.confirmButton,
                  {
                    backgroundColor:
                      configuration.color,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.confirmText}>
                  {confirmText}
                </Text>
              </Pressable>

              {showCancel && (
                <Pressable
                  onPress={onCancel}
                  accessibilityRole="button"
                  accessibilityLabel={cancelText}
                  style={({ pressed }) => [
                    styles.cancelButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cancelText}>
                    {cancelText}
                  </Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(6, 27, 56, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  modalContainer: {
    width: '100%',
    maxWidth: 360,
    maxHeight: '90%',
    backgroundColor: COLORS.white,
    borderRadius: 22,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },

  modalContent: {
    padding: 24,
    paddingTop: 32,
    alignItems: 'center',
  },

  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F8FC',
    zIndex: 10,
  },

  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  title: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: 10,
  },

  message: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.muted,
    textAlign: 'center',
  },

  descriptionContainer: {
    width: '100%',
    borderRadius: 10,
    padding: 12,
    marginTop: 16,
  },

  description: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },

  actions: {
    width: '100%',
    gap: 10,
    marginTop: 24,
  },

  confirmButton: {
    minHeight: 50,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  confirmText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },

  cancelButton: {
    minHeight: 48,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },

  cancelText: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },

  pressed: {
    opacity: 0.75,
  },
});