import React, { useState } from 'react';
import { View, Text, Button, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { wrapMasterKey, unwrapMasterKey, type WrappedMasterKeyRecord } from '../../src/services/encryption/masterKeyWrapping';
import { randomBytes } from 'react-native-quick-crypto';

const toHex = (bytes: Uint8Array): string => {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const MasterKeyWrapTestScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [record, setRecord] = useState<WrappedMasterKeyRecord | null>(null);

  const appendLog = (msg: string) => {
    setLog((prev) => [...prev, msg]);
  };

  const runTests = async () => {
    setLoading(true);
    setLog([]);
    try {
      // 1. Generate a synthetic 32‑byte master key
      const masterKeyBytes = randomBytes(32);
      const masterKeyHex = toHex(masterKeyBytes);
      appendLog('Generated a synthetic test key.');

      const testPin = '123456';

      // 2. Wrap the master key
      const wrapped = await wrapMasterKey(masterKeyHex, testPin);
      setRecord(wrapped);
      appendLog('Wrapped master key successfully.');

      // 3. Unwrap with correct PIN
      const unwrappedHex = await unwrapMasterKey(wrapped, testPin);
      appendLog(`Round‑trip ${unwrappedHex === masterKeyHex ? 'SUCCESS' : 'FAIL'}`);

      // 4. Unwrap with wrong PIN – should throw
      try {
        await unwrapMasterKey(wrapped, '000000');
        appendLog('ERROR: Wrong PIN did not reject.');
      } catch (e) {
        appendLog('Correctly rejected wrong PIN.');
      }

      // 5. Tamper with ciphertext
      const tamperedCipher: WrappedMasterKeyRecord = {
        ...wrapped,
        cipher: { ...wrapped.cipher, ciphertextHex: '00' + wrapped.cipher.ciphertextHex.slice(2) },
      };
      try {
        await unwrapMasterKey(tamperedCipher, testPin);
        appendLog('ERROR: Tampered ciphertext was accepted.');
      } catch (e) {
        appendLog('Ciphertext tampering correctly rejected.');
      }

      // 6. Tamper with authentication tag
      const tamperedTag: WrappedMasterKeyRecord = {
        ...wrapped,
        cipher: { ...wrapped.cipher, tagHex: '00' + wrapped.cipher.tagHex.slice(2) },
      };
      try {
        await unwrapMasterKey(tamperedTag, testPin);
        appendLog('ERROR: Tampered tag was accepted.');
      } catch (e) {
        appendLog('Tag tampering correctly rejected.');
      }

      // 7. Tamper with IV
      const tamperedIv: WrappedMasterKeyRecord = {
        ...wrapped,
        cipher: { ...wrapped.cipher, ivHex: '00' + wrapped.cipher.ivHex.slice(2) },
      };
      try {
        await unwrapMasterKey(tamperedIv, testPin);
        appendLog('ERROR: Tampered IV was accepted.');
      } catch (e) {
        appendLog('IV tampering correctly rejected.');
      }

      // 8. Verify fresh salt/IV on a second wrap
      const secondWrapped = await wrapMasterKey(masterKeyHex, testPin);
      const saltsEqual = wrapped.kdf.saltHex === secondWrapped.kdf.saltHex;
      const ivsEqual = wrapped.cipher.ivHex === secondWrapped.cipher.ivHex;
      appendLog(`Fresh salt? ${!saltsEqual}, Fresh IV? ${!ivsEqual}`);
    } catch {
      appendLog('Unexpected error during the synthetic key test.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Button title="Run Master‑Key Wrap Tests" onPress={runTests} disabled={loading} />
      {loading && <ActivityIndicator size="large" style={styles.spinner} />}
      <View style={styles.logBox}>
        {log.map((line, idx) => (
          <Text key={idx} style={styles.logText}>• {line}</Text>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  spinner: {
    marginVertical: 20,
  },
  logBox: {
    marginTop: 20,
    backgroundColor: '#f0f0f0',
    padding: 10,
    borderRadius: 4,
  },
  logText: {
    fontSize: 12,
    marginBottom: 4,
  },
});

export default MasterKeyWrapTestScreen;