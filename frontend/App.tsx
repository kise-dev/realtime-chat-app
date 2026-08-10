import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ChatScreen } from './src/screens/ChatScreen';
import { LoginScreen } from './src/screens/LoginScreen';

export default function App() {
  const [username, setUsername] = useState('');

  return (
    <>
      <StatusBar style="dark" />
      {username ? (
        <ChatScreen username={username} onLeave={() => setUsername('')} />
      ) : (
        <LoginScreen onJoin={setUsername} />
      )}
    </>
  );
}
