import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  TouchableWithoutFeedback,
} from 'react-native';
import { Eye, Edit3, Trash2, X, AlertTriangle, FolderInput } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { DocumentItemModel } from '../../features/documents';

export interface DocumentActionMenuProps {
  document: DocumentItemModel | null;
  visible: boolean;
  onClose: () => void;
  onViewDetails: (doc: DocumentItemModel) => void;
  onRename: (doc: DocumentItemModel, newTitle: string) => void;
  onChangeCategory: (doc: DocumentItemModel, category: DocumentItemModel['category']) => void;
  onDelete: (doc: DocumentItemModel) => void;
}

export const DocumentActionMenu: React.FC<DocumentActionMenuProps> = ({
  document,
  visible,
  onClose,
  onViewDetails,
  onRename,
  onChangeCategory,
  onDelete,
}) => {
  const { colors, borderRadius } = useTheme();

  const [isRenaming, setIsRenaming] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isChangingCategory, setIsChangingCategory] = useState(false);

  if (!document) return null;

  const handleStartRename = () => {
    setRenameText(document.title);
    setIsRenaming(true);
  };

  const handleSaveRename = () => {
    if (renameText.trim()) {
      onRename(document, renameText.trim());
      setIsRenaming(false);
      onClose();
    }
  };

  const handleConfirmDelete = () => {
    onDelete(document);
    setIsConfirmingDelete(false);
    onClose();
  };

  const handleDismissAll = () => {
    setIsRenaming(false);
    setIsConfirmingDelete(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismissAll}
    >
      <TouchableWithoutFeedback onPress={handleDismissAll}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.backdrop }]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: colors.surface,
                  borderRadius: borderRadius.xl,
                  borderColor: colors.borderLight,
                },
              ]}
            >
              {/* State A: Rename Dialog */}
              {isRenaming ? (
                <View>
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                      Rename Document
                    </Text>
                    <TouchableOpacity
                      onPress={() => setIsRenaming(false)}
                      style={[styles.closeIcon, { backgroundColor: colors.surfaceVariant }]}
                    >
                      <X size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
                    Document Title
                  </Text>
                  <TextInput
                    value={renameText}
                    onChangeText={setRenameText}
                    placeholder="Enter document title..."
                    placeholderTextColor={colors.textMuted}
                    autoFocus
                    style={[
                      styles.renameInput,
                      {
                        backgroundColor: colors.surfaceVariant,
                        color: colors.textPrimary,
                        borderColor: colors.border,
                        borderRadius: borderRadius.md,
                      },
                    ]}
                  />

                  <View style={styles.dialogActions}>
                    <TouchableOpacity
                      onPress={() => setIsRenaming(false)}
                      style={[styles.dialogButton, { borderRadius: borderRadius.md }]}
                    >
                      <Text style={[styles.dialogButtonText, { color: colors.textSecondary }]}>
                        Cancel
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleSaveRename}
                      disabled={!renameText.trim()}
                      style={[
                        styles.dialogButton,
                        {
                          backgroundColor: colors.primary,
                          borderRadius: borderRadius.md,
                          opacity: renameText.trim() ? 1 : 0.6,
                        },
                      ]}
                    >
                      <Text style={[styles.dialogButtonText, { color: '#FFFFFF', fontWeight: '700' }]}>
                        Save Name
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : isChangingCategory ? (
                <View>
                  <View style={styles.modalHeader}><Text style={[styles.modalTitle, { color: colors.textPrimary }]}>Change Category</Text><TouchableOpacity onPress={() => setIsChangingCategory(false)}><X size={18} color={colors.textSecondary} /></TouchableOpacity></View>
                  {(['Identity', 'Education', 'Finance', 'Insurance', 'Personal', 'Others'] as const).map((category) => <TouchableOpacity key={category} onPress={() => { onChangeCategory(document, category); setIsChangingCategory(false); onClose(); }} style={[styles.actionRow, { borderRadius: borderRadius.md }]}><Text style={[styles.actionText, { color: category === document.category ? colors.secondary : colors.textPrimary }]}>{category}</Text></TouchableOpacity>)}
                </View>
              ) : isConfirmingDelete ? (
                /* State B: Delete Confirmation Dialog */
                <View>
                  <View style={styles.modalHeader}>
                    <View style={styles.deleteHeaderRow}>
                      <View style={styles.warningBubble}>
                        <AlertTriangle size={20} color="#DC2626" />
                      </View>
                      <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                        Delete Document?
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setIsConfirmingDelete(false)}
                      style={[styles.closeIcon, { backgroundColor: colors.surfaceVariant }]}
                    >
                      <X size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.deletePrompt, { color: colors.textSecondary }]}>
                    Are you sure you want to delete <Text style={{ fontWeight: '700', color: colors.textPrimary }}>"{document.title}"</Text>?
                  </Text>
                  <Text style={[styles.deleteDisclaimer, { color: colors.textMuted }]}>
                    Its saved record and associated private file will be removed.
                  </Text>

                  <View style={styles.dialogActions}>
                    <TouchableOpacity
                      onPress={() => setIsConfirmingDelete(false)}
                      style={[styles.dialogButton, { borderRadius: borderRadius.md }]}
                    >
                      <Text style={[styles.dialogButtonText, { color: colors.textSecondary }]}>
                        Cancel
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={handleConfirmDelete}
                      style={[
                        styles.dialogButton,
                        {
                          backgroundColor: colors.danger,
                          borderRadius: borderRadius.md,
                        },
                      ]}
                    >
                      <Text style={[styles.dialogButtonText, { color: '#FFFFFF', fontWeight: '700' }]}>
                        Delete
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                /* State C: Main Action Menu */
                <View>
                  <View style={styles.docHeader}>
                    <View style={styles.docInfo}>
                      <Text style={[styles.docTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                        {document.title}
                      </Text>
                      <Text style={[styles.docSub, { color: colors.textSecondary }]}>
                        {document.category} • {document.fileSize} • {document.fileType.toUpperCase()}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={handleDismissAll}
                      style={[styles.closeIcon, { backgroundColor: colors.surfaceVariant }]}
                    >
                      <X size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.actionList}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        onClose();
                        onViewDetails(document);
                      }}
                      style={[styles.actionRow, { borderRadius: borderRadius.md }]}
                    >
                      <Eye size={18} color={colors.secondary} />
                      <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                        View Details
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={handleStartRename}
                      style={[styles.actionRow, { borderRadius: borderRadius.md }]}
                    >
                      <Edit3 size={18} color={colors.textSecondary} />
                      <Text style={[styles.actionText, { color: colors.textPrimary }]}>
                        Rename Document
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.7} onPress={() => setIsChangingCategory(true)} style={[styles.actionRow, { borderRadius: borderRadius.md }]}>
                      <FolderInput size={18} color={colors.textSecondary} />
                      <Text style={[styles.actionText, { color: colors.textPrimary }]}>Change Category</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setIsConfirmingDelete(true)}
                      style={[styles.actionRow, { borderRadius: borderRadius.md }]}
                    >
                      <Trash2 size={18} color={colors.danger} />
                      <Text style={[styles.actionText, { color: colors.danger }]}>
                        Delete Document
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  deleteHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 10,
  },
  docInfo: {
    flex: 1,
    paddingRight: 10,
  },
  docTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  docSub: {
    fontSize: 12,
  },
  actionList: {
    gap: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  renameInput: {
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  dialogButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  deletePrompt: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  deleteDisclaimer: {
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 16,
  },
});
