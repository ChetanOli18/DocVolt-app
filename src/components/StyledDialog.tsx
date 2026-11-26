import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../theme';

type StyledDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
};

export const StyledDialog: React.FC<StyledDialogProps> = ({
  visible,
  title,
  message,
  confirmText = 'OK',
  cancelText,
  onConfirm,
  onCancel,
}) => {
  const { colors, typography } = useTheme();
  const bg = colors.surface;
  const txt = colors.textPrimary;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.dialog, { backgroundColor: bg }]}>
          <Text style={[styles.title, { color: txt }]}>{title}</Text>
          <Text style={[styles.message, { color: txt }]}>{message}</Text>
          <View style={styles.actions}>
            {cancelText && (
              <Pressable onPress={onCancel} style={styles.button}>
                <Text style={styles.actionText}>{cancelText}</Text>
              </Pressable>
            )}
            <Pressable onPress={onConfirm} style={styles.button}>
              <Text style={styles.actionText}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 350,
    borderRadius: 12,
    padding: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  title: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  message: { fontSize: 15, marginBottom: 20 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  button: { marginLeft: 12 },
  actionText: { fontSize: 15, color: Platform.OS === 'ios' ? '#007aff' : '#2196F3' },
});
