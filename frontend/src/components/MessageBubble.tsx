import { StyleSheet, Text, View } from 'react-native';
import type { Message } from '../types/chat';

type Props = {
  message: Message;
  isMine: boolean;
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MessageBubble({ message, isMine }: Props) {
  return (
    <View style={[styles.row, isMine ? styles.mineRow : styles.theirRow]}>
      <View style={[styles.bubble, isMine ? styles.mineBubble : styles.theirBubble]}>
        {!isMine && <Text style={styles.username}>{message.username}</Text>}
        <Text style={[styles.text, isMine && styles.mineText]}>{message.text}</Text>
        <Text style={[styles.time, isMine && styles.mineTime]}>{formatTime(message.createdAt)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', marginBottom: 10 },
  mineRow: { alignItems: 'flex-end' },
  theirRow: { alignItems: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  mineBubble: { backgroundColor: '#2563EB', borderBottomRightRadius: 5 },
  theirBubble: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 5, borderWidth: 1, borderColor: '#E5E7EB' },
  username: { fontSize: 12, fontWeight: '700', color: '#2563EB', marginBottom: 4 },
  text: { fontSize: 16, lineHeight: 22, color: '#111827' },
  mineText: { color: '#FFFFFF' },
  time: { fontSize: 11, color: '#6B7280', alignSelf: 'flex-end', marginTop: 5 },
  mineTime: { color: '#DBEAFE' },
});
