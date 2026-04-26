# 🚀 Quick Start Guide - Todo List App

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 1.1 Configure Firebase Web env (required for `npm run web`)
Create `.env` in project root:

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

Firebase is split by platform:
- `src/firebase/firebase.native.ts` for Android/iOS (`@react-native-firebase/*`)
- `src/firebase/firebase.web.ts` for Web (`firebase` SDK)
- `src/firebase/firebase.ts` as shared bridge used by app code

### 2. Deploy Firestore Security Rules
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

Or manually via [Firebase Console](https://console.firebase.google.com/):
- Go to Firestore → Rules
- Copy content from `firestore.rules` file
- Paste and Publish

### 3. Run the App
```bash
npm start
# Then select:
# - Android: press 'a'
# - iOS: press 'i'
# - Web: press 'w'
```

---

## 👥 Usage

### Login
1. Click "Login with Google"
2. Select your Google account
3. Your user profile is automatically created

### Create a Todo
1. Click the **+** button (Floating Action Button)
2. Enter todo title (required)
3. Enter description (optional)
4. Click "Create"

### Manage Todos
- **Mark Complete**: Click the checkbox
- **Edit**: Click "Edit" button
- **Delete**: Click "Delete" button and confirm

### Logout
1. Click "Logout" button in header
2. Confirm logout

---

## 📊 Database Schema

### Users Collection
```
users/{userId}
├── displayName: string
├── email: string
├── createdAt: timestamp
└── updatedAt: timestamp
```

### Todos Collection
```
todos/{todoId}
├── title: string (1-100 chars)
├── description: string (0-500 chars)
├── completed: boolean
├── userId: string (who owns this todo)
├── createdAt: timestamp
└── updatedAt: timestamp
```

---

## 🔒 Security Features

✅ **User Authentication** - Google OAuth 2.0
✅ **Data Isolation** - Each user sees only their todos
✅ **Firestore Rules** - Server-side security validation
✅ **Input Validation** - Client-side checks before sending
✅ **Ownership Verification** - Users can't access others' todos

---

## 📝 File Structure

```
connectfirebase/
├── App.tsx                    ← Main app with auth flow
├── services/
│   └── todoService.ts        ← Firestore CRUD operations
├── screens/
│   └── TodoListScreen.tsx    ← UI for todo list
├── firestore.rules           ← Security rules (deploy to Firebase)
├── SETUP_AND_SECURITY.md     ← Full documentation
└── QUICK_START.md            ← This file
```

---

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| Google Sign-In fails | Verify `FIREBASE_WEB_CLIENT_ID` in `src/firebase/config.ts` |
| Web Firebase init fails | Verify all `EXPO_PUBLIC_FIREBASE_*` values in `.env` |
| Todos not showing | Check Firestore security rules |
| Real-time sync not working | Ensure network connection |
| "Unauthorized" error | Don't try to access others' todos |

---

## 📚 Learn More

- [Firebase Setup Guide](SETUP_AND_SECURITY.md)
- [TodoService API Reference](SETUP_AND_SECURITY.md#-api-reference)
- [Firestore Security Rules](firestore.rules)

---

Enjoy your secure todo app! 🎉
