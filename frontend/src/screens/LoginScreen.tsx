import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  onJoin: (username: string) => void;
};

export function LoginScreen({ onJoin }: Props) {
  const [username, setUsername] = useState('');
  const canJoin = username.trim().length > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>C</Text>
          </View>
          <Text style={styles.title}>Realtime Chat</Text>
          <Text style={styles.subtitle}>Enter a display name to join the room.</Text>

          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Your name"
            maxLength={30}
            autoCapitalize="words"
            style={styles.input}
            returnKeyType="go"
            onSubmitEditing={() => canJoin && onJoin(username.trim())}
          />

          <Pressable
            disabled={!canJoin}
            onPress={() => onJoin(username.trim())}
            style={({ pressed }) => [styles.button, !canJoin && styles.buttonDisabled, pressed && canJoin && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Join Chat</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3F6FB' },
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 24, elevation: 4 },
  logo: { width: 58, height: 58, borderRadius: 18, backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  logoText: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 8, marginBottom: 24, color: '#6B7280', fontSize: 15, lineHeight: 21 },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, backgroundColor: '#F9FAFB' },
  button: { marginTop: 14, backgroundColor: '#2563EB', borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  buttonDisabled: { opacity: 0.4 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
});
