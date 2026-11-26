import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Directory, File, Paths } from 'expo-file-system';
import * as LegacyFileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { fromByteArray } from 'react-native-quick-base64';
import { FileText, Lock, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react-native';
import { ScreenContainer, AppHeader, Button } from '../../src/components/common';
import { useAuth } from '../../src/features/auth/AuthProvider';
import { documentRepository, type Document } from '../../src/features/documents';
import { compareDateOnly, formatDateOnly, parseDateOnly } from '../../src/features/documents/expiryDate';
import { decryptEncryptedFile } from '../../src/services/encryption/fileEncryption';
import { useTheme } from '../../src/theme';

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { runExternalActionWithoutAutoLock } = useAuth();
  const { colors, spacing, typography, borderRadius } = useTheme();
  const [document, setDocument] = useState<Document | null>(null);
  const [expiryDate, setExpiryDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [openingPdf, setOpeningPdf] = useState(false);
  const [zoomModalVisible, setZoomModalVisible] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const tempPreviewFile = useRef<File | null>(null);

  useEffect(() => {
    let active = true;
    setPreviewUri(null);
    setPreviewError('');
    void documentRepository.getById(id).then(async (record) => {
      if (!active) return;
      setDocument(record);
      setExpiryDate(record?.expiryDate ?? '');
      if (!record?.fileUri) return;
      const isImage = record.fileType === 'image' || record.fileType === 'scan' || Boolean(record.mimeType?.startsWith('image/'));
      if (!isImage) return;
      setPreviewLoading(true);
      try {
        const bytes = await decryptEncryptedFile(record.fileUri, record.id);
        const base64 = fromByteArray(bytes);
        bytes.fill(0);
        if (active) {
          setPreviewUri(`data:${record.mimeType || 'image/jpeg'};base64,${base64}`);
        }
      } catch (err) {
        if (active) {
          setPreviewError(err instanceof Error ? err.message : 'Unable to decrypt document preview.');
        }
      } finally {
        if (active) setPreviewLoading(false);
      }
    });
    return () => {
      active = false;
      if (tempPreviewFile.current?.exists) {
        try { tempPreviewFile.current.delete(); } catch {}
      }
      tempPreviewFile.current = null;
    };
  }, [id]);

  const openPdf = async () => {
    if (!document?.fileUri) return;
    setOpeningPdf(true);
    try {
      const bytes = await decryptEncryptedFile(document.fileUri, document.id);
      const cacheDir = new Directory(Paths.cache, 'docvault_preview');
      if (!cacheDir.exists) cacheDir.create();
      const safeName = document.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const file = new File(cacheDir, `${safeName}.pdf`);
      if (file.exists) file.delete();
      file.create();
      await file.write(bytes);
      bytes.fill(0);
      tempPreviewFile.current = file;
      if (Platform.OS === 'android') {
        const contentUri = await LegacyFileSystem.getContentUriAsync(file.uri);
        await runExternalActionWithoutAutoLock(() =>
          IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
            data: contentUri,
            flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
            type: 'application/pdf',
          }),
        );
      } else {
        await runExternalActionWithoutAutoLock(() => Linking.openURL(file.uri));
      }
    } catch (err) {
      Alert.alert('Cannot open PDF', err instanceof Error ? err.message : 'No PDF viewer app is available on this device.');
    } finally {
      setOpeningPdf(false);
    }
  };

  const saveExpiryDate = async () => {
    const value = expiryDate.trim();
    if (value && !parseDateOnly(value)) {
      Alert.alert('Invalid date', 'Enter the expiry date in YYYY-MM-DD format.');
      return;
    }
    if (value && document?.issueDate && compareDateOnly(value, document.issueDate) !== null && compareDateOnly(value, document.issueDate)! < 0) {
      Alert.alert('Invalid date range', 'Expiry date cannot be earlier than the issue date.');
      return;
    }
    setSaving(true);
    try {
      const saved = await documentRepository.update(id, { expiryDate: value || undefined });
      setDocument(saved);
      setExpiryDate(saved?.expiryDate ?? '');
      Alert.alert('Expiry date saved', 'The dashboard expiry list has been updated.');
    } catch {
      Alert.alert('Save failed', 'The expiry date could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Document Details" showBack />
      <View style={{ padding: spacing.lg }}>
        {!document ? <Text style={[typography.body, { color: colors.textSecondary }]}>Document not found.</Text> : <View style={{ backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.borderLight, borderWidth: 1, padding: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg }}>
            <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: 14, backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.md }}><FileText size={28} color={colors.primary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.h3, { color: colors.textPrimary }]}>{document.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>{document.category} · {document.fileName} · {document.fileSize}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
                <Lock size={12} color={colors.primary} />
                <Text style={[typography.caption, { color: colors.primary }]}>{document.isEncrypted ? 'AES-256-GCM Encrypted' : 'Unencrypted'}</Text>
              </View>
            </View>
          </View>

          {previewLoading ? (
            <View style={{ height: 220, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceVariant, borderRadius: borderRadius.md, marginBottom: spacing.lg }}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>Decrypting preview…</Text>
            </View>
          ) : previewUri ? (
            <Pressable
              onPress={() => {
                setZoomScale(1);
                setZoomModalVisible(true);
              }}
              accessibilityLabel="Tap to zoom image"
              style={{ marginBottom: spacing.lg }}
            >
              <Image
                source={{ uri: previewUri }}
                style={{ width: '100%', height: 320, borderRadius: borderRadius.md, backgroundColor: colors.surfaceVariant }}
                resizeMode="contain"
              />
              <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center', marginTop: 6 }]}>
                Tap image to zoom in / out
              </Text>
            </Pressable>
          ) : previewError ? (
            <Text style={[typography.caption, { color: colors.danger, marginBottom: spacing.lg }]}>{previewError}</Text>
          ) : document.fileType === 'pdf' || document.mimeType === 'application/pdf' ? (
            <Button
              title="Open Decrypted PDF"
              onPress={openPdf}
              loading={openingPdf}
              leftIcon={<ExternalLink size={16} color="#FFFFFF" />}
              fullWidth
              style={{ marginBottom: spacing.lg }}
            />
          ) : null}

          {!!document.issueDate && (
            <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.xs }]}>
              Issue date: {formatDateOnly(document.issueDate)}
            </Text>
          )}
          {!!document.notes && (
            <Text style={[typography.body, { color: colors.textPrimary, marginBottom: spacing.md }]}>
              {document.notes}
            </Text>
          )}
          <Text style={[typography.captionMedium, { color: colors.textSecondary, marginBottom: spacing.xs }]}>Expiry date (YYYY-MM-DD)</Text>
          <TextInput value={expiryDate} onChangeText={setExpiryDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.textMuted} keyboardType="numbers-and-punctuation" maxLength={10} style={{ minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: borderRadius.md, paddingHorizontal: spacing.md, color: colors.textPrimary }} />
          {!!document.expiryDate && <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>Current date: {formatDateOnly(document.expiryDate)}</Text>}
          <Button title="Save Expiry Date" onPress={saveExpiryDate} loading={saving} fullWidth style={{ marginTop: spacing.md }} />
        </View>}
      </View>

      <Modal
        visible={zoomModalVisible && Boolean(previewUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 48, paddingHorizontal: 16, paddingBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Pressable
                onPress={() => setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))))}
                style={{ padding: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)' }}
                accessibilityLabel="Zoom out"
              >
                <ZoomOut size={20} color="#FFFFFF" />
              </Pressable>
              <Text style={{ color: '#FFFFFF', fontWeight: '600', minWidth: 42, textAlign: 'center' }}>{zoomScale.toFixed(1)}x</Text>
              <Pressable
                onPress={() => setZoomScale((s) => Math.min(4, Number((s + 0.5).toFixed(1))))}
                style={{ padding: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)' }}
                accessibilityLabel="Zoom in"
              >
                <ZoomIn size={20} color="#FFFFFF" />
              </Pressable>
            </View>
            <Pressable
              onPress={() => setZoomModalVisible(false)}
              style={{ padding: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)' }}
              accessibilityLabel="Close image viewer"
            >
              <X size={22} color="#FFFFFF" />
            </Pressable>
          </View>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
            maximumZoomScale={4}
            minimumZoomScale={1}
            horizontal={zoomScale > 1}
          >
            {previewUri ? (
              <Image
                source={{ uri: previewUri }}
                style={{ width: 360 * zoomScale, height: 520 * zoomScale }}
                resizeMode="contain"
              />
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
