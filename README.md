# Realtime Chat App

A small real-time chat application built for a 24-hour technical challenge.

## Stack

- **Mobile frontend:** React Native with Expo + TypeScript
- **Backend:** Node.js + Express
- **Realtime:** Socket.io
- **Persistence:** SQLite via Node.js built-in `node:sqlite`

## Features

## Live Backend

The backend is deployed on Render:

https://realtime-chat-api-uyqv.onrender.com

Health check:

https://realtime-chat-api-uyqv.onrender.com/api/health

The mobile application uses this deployed backend for REST API and Socket.io communication.

## Demo Features

- Real-time messaging using Socket.io
- Message history persistence with SQLite
- Message timestamps
- Dummy username authentication
- Typing indicator
- Online user count
- React Native mobile client
- Web client for real-time testing
- Public backend deployment on Render

### Required
- Send messages
- Receive messages instantly with Socket.io
- Fetch previous messages after reload/restart
- Message timestamps
- REST API to send messages
- REST API to fetch chat history
- Graceful Socket.io connect/disconnect handling
- Input validation and user-friendly error states

### Bonus implemented
- Dummy username login
- Typing indicator
- Online user count
- SQLite persistence

## Project structure

```text
realtime-chat-app/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── socket/
│   │   └── utils/
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── config/
│   │   ├── screens/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   └── eas.json
└── README.md
```

## Prerequisites

- Node.js 24.15+ recommended (Node 22.13+ also works; `node:sqlite` is available without a flag)
- npm
- Expo Go for quick device testing, or Android Studio emulator

## Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:4000
```

Health check:

```text
GET http://localhost:4000/api/health
```

### Backend environment variables

```env
PORT=4000
CLIENT_ORIGIN=*
DB_PATH=./data/chat.db
```

For a production deployment, replace `CLIENT_ORIGIN=*` with the frontend origin when applicable.

## Frontend setup

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Then scan the QR code with Expo Go or launch an Android emulator.

### Important API URL configuration

Android emulator:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:4000
```

Physical Android/iPhone on the same Wi-Fi as your computer:

```env
EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:4000
```

Example:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:4000
```

Do **not** use `localhost` from a physical phone; it refers to the phone itself.

After changing `.env`, restart Expo.

## REST API

### Fetch chat history

```http
GET /api/messages?limit=100
```

Response:

```json
{
  "data": [
    {
      "id": 1,
      "username": "Andi",
      "text": "Hello",
      "createdAt": "2026-08-10T06:00:00.000Z"
    }
  ]
}
```

### Send a message over REST

```http
POST /api/messages
Content-Type: application/json
```

```json
{
  "username": "Andi",
  "text": "Hello from REST"
}
```

A message created by REST is also emitted to connected Socket.io clients through `message:new`.

## Socket.io events

### Client -> server

- `message:send` `{ text }`
- `typing:start`
- `typing:stop`

### Server -> client

- `message:new` `Message`
- `typing:update` `{ username, isTyping }`
- `presence:update` `{ onlineCount, users }`

The Socket.io username is supplied during the handshake in `socket.auth`.

## How to verify real-time behavior

1. Start the backend.
2. Start the Expo app.
3. Open the app on two devices/emulators.
4. Join using two different usernames.
5. Send a message from device A.
6. Confirm it appears instantly on device B without refreshing.
7. Close/reload one app and confirm previous messages are fetched from SQLite.
8. Type on one device and verify the typing indicator on the other.

## APK build

This project includes an EAS `preview` profile configured to produce an APK.

```bash
cd frontend
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

After the build finishes, EAS provides an APK download page. Upload the APK to Google Drive if the submission specifically requires a Drive link.

## Design decisions

1. **Socket.io is the primary chat transport** for interactive message sending because the challenge explicitly requires real-time messaging.
2. **REST remains available** for history and message creation, satisfying the requested API surface. REST-created messages are broadcast through Socket.io as well.
3. **SQLite** was selected to keep the project self-contained while still preserving messages across application/server restarts.
4. **Repository/service/controller separation** keeps database, business logic, HTTP, and socket concerns independent.
5. **Message IDs are database-generated** and the frontend merges by ID to reduce duplicate messages when history loading and real-time delivery overlap.
6. **Socket acknowledgements and timeouts** provide a clear send failure path instead of silently dropping messages.

## Assumptions

- This is a single public chat room, not one-to-one messaging.
- Authentication is intentionally dummy username-based authentication because production auth is outside the requested scope.
- Read/delivered receipts are not implemented because they are optional and require additional per-user/per-message state.
- The online count represents active Socket.io connections. The same user on multiple devices can count as multiple connections.
- SQLite is appropriate for the assessment/demo scope. A production horizontally scaled deployment would use a shared database plus a Socket.io adapter such as Redis.

## Suggested submission checklist

- [ ] Push this project to GitHub
- [ ] Add screenshots/screen recording to the repository or Drive
- [ ] Test two simultaneous clients
- [ ] Verify history survives refresh
- [ ] Verify typing indicator
- [ ] Build APK with EAS, or record a demonstration if APK is not available
- [ ] Add deployed backend URL to this README if deployed

## Deployment note

For Render/Railway, set the backend start command to:

```bash
npm start
```

and configure environment variables from `backend/.env.example`.

If the mobile app uses a deployed backend, set:

```env
EXPO_PUBLIC_API_URL=https://realtime-chat-api-uyqv.onrender.com
```
