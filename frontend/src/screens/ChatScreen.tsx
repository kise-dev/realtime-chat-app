import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import type { Socket } from 'socket.io-client';
import { MessageBubble } from '../components/MessageBubble';
import { fetchMessages } from '../services/api';
import { createChatSocket } from '../services/socket';
import type { Message, Presence } from '../types/chat';

type Props = {
  username: string;
  onLeave: () => void;
};

type Ack = { ok: boolean; data?: Message; error?: string };

function mergeMessages(current: Message[], incoming: Message[]) {
  const map = new Map<number, Message>();
  [...current, ...incoming].forEach((message) => map.set(message.id, message));
  return [...map.values()].sort((a, b) => a.id - b.id);
}

export function ChatScreen({ username, onLeave }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [presence, setPresence] = useState<Presence>({ onlineCount: 1, users: [username] });
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    let active = true;
    const socket = createChatSocket(username);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError('');
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setError('Cannot connect to chat server. Check API URL and network.'));
    socket.on('message:new', (message: Message) => {
      if (active) setMessages((current) => mergeMessages(current, [message]));
    });
    socket.on('presence:update', (nextPresence: Presence) => {
      if (active) setPresence(nextPresence);
    });
    socket.on('typing:update', ({ username: typingName, isTyping }: { username: string; isTyping: boolean }) => {
      if (!active || typingName === username) return;
      setTypingUsers((current) => {
        if (isTyping) return current.includes(typingName) ? current : [...current, typingName];
        return current.filter((name) => name !== typingName);
      });
    });

    fetchMessages()
      .then((history) => {
        if (active) setMessages((current) => mergeMessages(current, history));
      })
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      socket.emit('typing:stop');
      socket.disconnect();
    };
  }, [username]);

  useEffect(() => {
    if (messages.length) {
      const timer = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
      return () => clearTimeout(timer);
    }
  }, [messages.length]);

  const typingText = useMemo(() => {
    if (typingUsers.length === 0) return '';
    if (typingUsers.length === 1) return `${typingUsers[0]} is typing...`;
    return `${typingUsers.slice(0, 2).join(' & ')} are typing...`;
  }, [typingUsers]);

  function handleTyping(nextText: string) {
    setText(nextText);
    const socket = socketRef.current;
    if (!socket) return;

    if (nextText.trim()) socket.emit('typing:start');
    else socket.emit('typing:stop');

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket.emit('typing:stop'), 1000);
  }

  function handleSend() {
    const body = text.trim();
    const socket = socketRef.current;
    if (!body || !socket || !connected || sending) return;

    setSending(true);
    setError('');
    setText('');
    socket.emit('typing:stop');

    socket.timeout(5000).emit('message:send', { text: body }, (timeoutError: Error | null, response: Ack) => {
      setSending(false);
      if (timeoutError) {
        setText(body);
        setError('Message timed out. Please try again.');
        return;
      }
      if (!response?.ok) {
        setText(body);
        setError(response?.error || 'Unable to send message.');
      }
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={8}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>General Chat</Text>
            <Text style={styles.status}>{connected ? `● ${presence.onlineCount} online` : '○ Reconnecting...'}</Text>
          </View>
          <Pressable onPress={onLeave} style={styles.leaveButton}>
            <Text style={styles.leaveText}>Leave</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {loading ? (
          <View style={styles.loadingWrap}><ActivityIndicator size="large" /></View>
        ) : (
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => <MessageBubble message={item} isMine={item.username === username} />}
            ListEmptyComponent={<Text style={styles.empty}>No messages yet. Say hello 👋</Text>}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          />
        )}

        <View style={styles.typingRow}>
          <Text numberOfLines={1} style={styles.typingText}>{typingText}</Text>
        </View>

        <View style={styles.composer}>
          <TextInput
            value={text}
            onChangeText={handleTyping}
            placeholder={connected ? 'Type a message...' : 'Waiting for connection...'}
            editable={connected}
            multiline
            maxLength={1000}
            style={styles.input}
          />
          <Pressable
            onPress={handleSend}
            disabled={!text.trim() || !connected || sending}
            style={({ pressed }) => [styles.sendButton, (!text.trim() || !connected || sending) && styles.sendDisabled, pressed && styles.sendPressed]}
          >
            <Text style={styles.sendText}>{sending ? '...' : 'Send'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3F6FB' },
  container: { flex: 1 },
  header: { minHeight: 72, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 20, fontWeight: '800', color: '#111827' },
  status: { marginTop: 3, fontSize: 12, color: '#16A34A' },
  leaveButton: { backgroundColor: '#F3F4F6', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  leaveText: { fontWeight: '700', color: '#374151' },
  error: { backgroundColor: '#FEF2F2', color: '#B91C1C', paddingHorizontal: 16, paddingVertical: 9, fontSize: 13 },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { flexGrow: 1, padding: 16, justifyContent: 'flex-end' },
  empty: { textAlign: 'center', color: '#9CA3AF', marginVertical: 40 },
  typingRow: { height: 22, paddingHorizontal: 18, justifyContent: 'center' },
  typingText: { color: '#6B7280', fontSize: 12, fontStyle: 'italic' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, gap: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  input: { flex: 1, minHeight: 44, maxHeight: 110, borderWidth: 1, borderColor: '#D1D5DB', backgroundColor: '#F9FAFB', borderRadius: 16, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 11, fontSize: 16 },
  sendButton: { height: 44, minWidth: 68, borderRadius: 14, backgroundColor: '#2563EB', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 14 },
  sendDisabled: { opacity: 0.4 },
  sendPressed: { opacity: 0.8 },
  sendText: { color: '#FFFFFF', fontWeight: '800' },
});
