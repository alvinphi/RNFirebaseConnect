// Testing Firestore Rules for Users Collection
// Run this in Firebase Console > Firestore > Rules > Test mode

// Test Case 1: Authenticated user can create own profile
match /users/{uid} {
  allow read, write: if request.auth.uid == uid;
}

// Test Data:
{
  "user_id": "firebase_uid_123",
  "displayName": "John Doe",
  "email": "john@gmail.com",
  "photoURL": "https://...",
  "countLogin": 1,
  "lastLogin": timestamp,
  "createdAt": timestamp,
  "updatedAt": timestamp
}

// Expected: ✅ ALLOW

// ===== DIRECT TEST IN FIREBASE CONSOLE =====

1. Go to Firebase Console > Firestore
2. Click "Rules" tab
3. Click "Test mode"
4. Select operation: create
5. Enter path: /users/{current_user_uid}
6. Enter data: { displayName: "...", countLogin: 1, ... }
7. Click "Test"
8. Expected: ✅ ALLOW

// If DENY, check:
// - Is request.auth.uid populated?
// - Does path match current user UID?
// - Are any field validations blocking?
