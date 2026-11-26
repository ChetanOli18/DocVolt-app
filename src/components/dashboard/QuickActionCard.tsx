import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Camera, FileUp, Sparkles, X, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../theme';

export const QuickActions: React.FC = () => {
  const router = useRouter();
  const { colors, spacing, borderRadius } = useTheme();
  const [showScanModal, setShowScanModal] = useState(false);

  const handleImportPress = () => {
    router.push('/documents/add');
  };

  const handleScanPress = () => {
    setShowScanModal(true);
  };

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.lg, marginVertical: spacing.sm }]}>
      <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Quick Actions</Text>

      <View style={styles.cardsRow}>
        {/* Import Document Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleImportPress}
          style={[
            styles.actionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderLight,
              borderRadius: borderRadius.lg,
            },
          ]}
          accessibilityLabel="Import document from device files"
          accessibilityRole="button"
        >
          <View style={[styles.iconContainer, { backgroundColor: '#EFF6FF' }]}>
            <FileUp size={22} color="#2563EB" strokeWidth={2.2} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Import File</Text>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              PDF, image, or doc
            </Text>
          </View>
          <View style={styles.arrowIcon}>
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>

        {/* Scan Document Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleScanPress}
          style={[
            styles.actionCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderLight,
              borderRadius: borderRadius.lg,
            },
          ]}
          accessibilityLabel="Scan document with camera (coming soon)"
          accessibilityRole="button"
        >
          <View style={[styles.iconContainer, { backgroundColor: '#F0FDF4' }]}>
            <Camera size={22} color="#16A34A" strokeWidth={2.2} />
          </View>
          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Scan Document</Text>
            </View>
            <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
              Camera scanner
            </Text>
          </View>
          <View style={styles.arrowIcon}>
            <ChevronRight size={16} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Coming Soon Modal for Scanner */}
      <Modal
        visible={showScanModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowScanModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.backdrop }]}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.surface,
                borderRadius: borderRadius.xl,
                borderColor: colors.borderLight,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={[styles.modalIconBubble, { backgroundColor: '#ECFDF5' }]}>
                <Camera size={26} color="#16A34A" />
              </View>
              <TouchableOpacity
                onPress={() => setShowScanModal(false)}
                style={[styles.modalCloseButton, { backgroundColor: colors.surfaceVariant }]}
                accessibilityLabel="Close dialog"
              >
                <X size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBadge}>
              <Sparkles size={12} color="#2563EB" />
              <Text style={styles.modalBadgeText}>FEATURE COMING SOON</Text>
            </View>

            <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
              Physical Document Scanner
            </Text>
            <Text style={[styles.modalDescription, { color: colors.textSecondary }]}>
              Camera-based auto edge-detection, perspective correction, and multi-page batch scanning are currently being prepared for the upcoming Phase 3 release.
            </Text>

            <View style={styles.modalActionButtons}>
              <TouchableOpacity
                onPress={() => {
                  setShowScanModal(false);
                  router.push('/documents/add');
                }}
                style={[styles.primaryModalButton, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}
              >
                <Text style={styles.primaryModalButtonText}>Import Files Instead</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowScanModal(false)}
                style={[styles.secondaryModalButton, { borderRadius: borderRadius.md }]}
              >
                <Text style={[styles.secondaryModalButtonText, { color: colors.textSecondary }]}>
                  Got It
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
    marginBottom: 10,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#172033',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
  },
  cardSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },
  arrowIcon: {
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalIconBubble: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  modalBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  modalDescription: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 20,
  },
  modalActionButtons: {
    gap: 8,
  },
  primaryModalButton: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryModalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryModalButton: {
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryModalButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
