# 📊 User Login Tracking - Hướng Dẫn Chi Tiết

## 📋 Tổng Quan

Hệ thống tự động tracking mỗi lần user login vào app:
- ✅ Tạo user profile lần đầu tiên (countLogin = 1)
- ✅ Update countLogin + lastLogin cho mỗi lần login tiếp theo
- ✅ Không tạo trùng user - chỉ update dữ liệu
- ✅ Lưu các thông tin cơ bản: displayName, email, photoURL

---

## 📁 Users Collection Structure

### Firestore Collection: `/users/{userId}`

```json
{
  "userId": {
    "displayName": "Nguyễn Văn A",
    "email": "user@gmail.com",
    "photoURL": "https://lh3.googleusercontent.com/...",
    "countLogin": 5,
    "lastLogin": "2026-04-26T10:30:00Z",
    "createdAt": "2026-04-20T08:15:00Z",
    "updatedAt": "2026-04-26T10:30:00Z"
  }
}
```

### Mô Tả Fields

| Field | Kiểu | Bắt Buộc | Giải Thích |
|-------|------|----------|-----------|
| `displayName` | String | ✅ | Tên người dùng từ Google |
| `email` | String | ✅ | Email từ Google |
| `photoURL` | String | ⚠️ | Avatar URL (có thể trống) |
| `countLogin` | Number | ✅ | Số lần đăng nhập thành công |
| `lastLogin` | Timestamp | ✅ | Thời gian đăng nhập cuối cùng |
| `createdAt` | Timestamp | ✅ | Thời gian tạo profile (lần login đầu) |
| `updatedAt` | Timestamp | ✅ | Thời gian cập nhật gần nhất |

---

## 🔄 User Login Flow

### Lần Đăng Nhập Thứ 1

```
User Click Login with Google
    ↓
Google OAuth Dialog
    ↓
Firebase Auth Validates
    ↓
App calls: todoService.initializeUserProfile(displayName, email, photoURL)
    ↓
Check: Does user document exist?
    NO ✅
    ↓
CREATE user document:
{
  displayName: "John Doe",
  email: "john@gmail.com",
  photoURL: "https://...",
  countLogin: 1              ← Lần login đầu tiên
  lastLogin: 2026-04-20T08:15:00Z
  createdAt: 2026-04-20T08:15:00Z
  updatedAt: 2026-04-20T08:15:00Z
}
    ↓
console.log("✅ New user profile created: user_001")
    ↓
User enters TodoListScreen
```

---

### Lần Đăng Nhập Thứ 2, 3, ... (Tiếp Theo)

```
User Click Login with Google
    ↓
Google OAuth Dialog
    ↓
Firebase Auth Validates
    ↓
App calls: todoService.initializeUserProfile(displayName, email, photoURL)
    ↓
Check: Does user document exist?
    YES ✅
    ↓
GET current document:
{
  countLogin: 1,
  lastLogin: 2026-04-20T08:15:00Z,
  ...
}
    ↓
UPDATE user document:
{
  countLogin: 2,              ← Increment từ 1 → 2
  lastLogin: 2026-04-22T14:45:00Z  ← Update thời gian hiện tại
  updatedAt: 2026-04-22T14:45:00Z
  // Giữ các fields khác như cũ
}
    ↓
console.log("✅ User login tracked: user_001 Count: 2")
    ↓
User enters TodoListScreen
```

---

## 💻 Code Implementation

### 1. File: `services/todoService.ts`

#### Method: `initializeUserProfile()`

```typescript
async initializeUserProfile(
  displayName?: string,
  email?: string,
  photoURL?: string
): Promise<void> {
  const userId = this.getCurrentUserId();

  try {
    const userDocRef = firestore()
      .collection(this.USERS_COLLECTION)
      .doc(userId);
    
    const userDoc = await userDocRef.get();

    // FIRST TIME LOGIN
    if (!userDoc.exists) {
      await userDocRef.set({
        displayName: displayName || 'User',
        email: email || '',
        photoURL: photoURL || '',
        countLogin: 1,  // ← Lần login đầu = 1
        lastLogin: firestore.FieldValue.serverTimestamp(),
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      console.log('✅ New user profile created:', userId);
    }
    // RETURNING USER (Lần login thứ 2+)
    else {
      const currentData = userDoc.data();
      const currentCount = currentData?.countLogin || 0;
      
      await userDocRef.update({
        countLogin: currentCount + 1,  // ← Increment count
        lastLogin: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        displayName: displayName || currentData?.displayName || 'User',
        photoURL: photoURL || currentData?.photoURL || '',
      });
      console.log(
        '✅ User login tracked:',
        userId,
        'Count:',
        currentCount + 1
      );
    }
  } catch (error) {
    console.error('Error initializing user profile:', error);
    throw error;
  }
}
```

**Chi Tiết:**
- ✅ Kiểm tra user document tồn tại không
- ✅ Lần 1: tạo mới với `countLogin = 1`
- ✅ Lần 2+: increment `countLogin` và update `lastLogin`
- ✅ Timestamps từ server (không fake được)

---

#### Method: `getUserLoginStats()`

```typescript
async getUserLoginStats(
  userId?: string
): Promise<{
  displayName: string;
  email: string;
  photoURL: string;
  countLogin: number;
  lastLogin: number;
  createdAt: number;
} | null> {
  const targetUserId = userId || this.getCurrentUserId();

  try {
    const userDoc = await firestore()
      .collection(this.USERS_COLLECTION)
      .doc(targetUserId)
      .get();

    if (!userDoc.exists) {
      return null;
    }

    const data = userDoc.data();
    return {
      displayName: data?.displayName || 'User',
      email: data?.email || '',
      photoURL: data?.photoURL || '',
      countLogin: data?.countLogin || 0,
      lastLogin: data?.lastLogin?.toMillis() || Date.now(),
      createdAt: data?.createdAt?.toMillis() || Date.now(),
    };
  } catch (error) {
    console.error('Error getting user login stats:', error);
    throw error;
  }
}
```

**Dùng để:**
- Lấy thông tin login stats của 1 user
- Hiển thị trong profile/dashboard

---

#### Method: `getAllUsersStats()`

```typescript
async getAllUsersStats(): Promise<Array<{
  userId: string;
  displayName: string;
  email: string;
  countLogin: number;
  lastLogin: number;
  createdAt: number;
}>> {
  try {
    const snapshot = await firestore()
      .collection(this.USERS_COLLECTION)
      .orderBy('lastLogin', 'desc')
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        userId: doc.id,
        displayName: data?.displayName || 'User',
        email: data?.email || '',
        countLogin: data?.countLogin || 0,
        lastLogin: data?.lastLogin?.toMillis() || Date.now(),
        createdAt: data?.createdAt?.toMillis() || Date.now(),
      };
    });
  } catch (error) {
    console.error('Error getting all users stats:', error);
    throw error;
  }
}
```

**Dùng để:**
- Lấy danh sách tất cả users
- Sắp xếp theo `lastLogin` (người vừa login gần đây nhất trước)
- Hiển thị trong Analytics/Admin panel

---

### 2. File: `App.tsx`

#### Updated useEffect - Initialization

```typescript
useEffect(() => {
  if (user && !userInitialized) {
    const initializeUser = async () => {
      try {
        // ✅ Pass displayName, email, photoURL
        await todoService.initializeUserProfile(
          user.displayName || undefined,
          user.email || undefined,
          user.photoURL || undefined  // ← Added photoURL
        );
        setUserInitialized(true);
      } catch (error) {
        console.error('Error initializing user profile:', error);
        setUserInitialized(true);
      }
    };

    initializeUser();
  }

  if (!user) {
    setUserInitialized(false);
  }
}, [user]);
```

---

### 3. File: `firestore.rules`

#### Users Collection Rules

```firestore
match /users/{userId} {
  // Read own profile
  allow read: if isAuthenticated() && isOwner(userId);
  
  // Create profile (first time login)
  allow create: if isAuthenticated() && 
                   isOwner(userId) &&
                   request.resource.data.displayName is string &&
                   request.resource.data.email is string &&
                   request.resource.data.photoURL is string &&
                   request.resource.data.countLogin is number &&
                   request.resource.data.countLogin == 1 &&  // ← Must be 1
                   request.resource.data.lastLogin is timestamp &&
                   request.resource.data.createdAt is timestamp &&
                   request.resource.data.updatedAt is timestamp;
  
  // Update profile (subsequent logins)
  allow update: if isAuthenticated() && 
                   isOwner(userId) &&
                   request.resource.data.countLogin is number &&
                   request.resource.data.countLogin > resource.data.countLogin &&  // ← Prevent decrease
                   request.resource.data.lastLogin is timestamp &&
                   request.resource.data.updatedAt is timestamp;
  
  // Never delete user profile (preserve history)
  allow delete: if false;
}
```

**Security Validations:**
- ✅ `countLogin == 1` khi create (chỉ lần login đầu)
- ✅ `countLogin > resource.data.countLogin` khi update (chỉ tăng, không giảm)
- ✅ `lastLogin` phải là timestamp (không thể fake)
- ✅ Không thể delete user profile

---

## 📊 Các API Methods Có Sẵn

### Get Current User Stats
```typescript
const stats = await todoService.getUserLoginStats();
console.log(stats);
// {
//   displayName: "John Doe",
//   email: "john@gmail.com",
//   photoURL: "https://...",
//   countLogin: 5,
//   lastLogin: 1713872400000,
//   createdAt: 1713610200000
// }
```

### Get All Users (for admin/analytics)
```typescript
const allUsers = await todoService.getAllUsersStats();
console.log(allUsers);
// [
//   {
//     userId: "user_001",
//     displayName: "John Doe",
//     email: "john@gmail.com",
//     countLogin: 5,
//     lastLogin: 1713872400000,
//     createdAt: 1713610200000
//   },
//   {
//     userId: "user_002",
//     displayName: "Jane Smith",
//     email: "jane@gmail.com",
//     countLogin: 3,
//     lastLogin: 1713785000000,
//     createdAt: 1713520800000
//   }
// ]
```

---

## 🎯 Ví Dụ Thực Tế

### Scenario 1: User A Login Lần 1

```
Time: 2026-04-20 08:15:00
User: John Doe (uid: user_001)

Firestore tạo:
{
  userId: "user_001",
  displayName: "John Doe",
  email: "john@gmail.com",
  photoURL: "https://lh3.googleusercontent.com/...",
  countLogin: 1,
  lastLogin: 2026-04-20T08:15:00Z,
  createdAt: 2026-04-20T08:15:00Z,
  updatedAt: 2026-04-20T08:15:00Z
}

Console output:
✅ New user profile created: user_001
```

---

### Scenario 2: User A Login Lần 2

```
Time: 2026-04-22 14:45:00 (2 ngày sau)
User: John Doe (uid: user_001)

Firestore cập nhật:
{
  userId: "user_001",
  displayName: "John Doe",
  email: "john@gmail.com",
  photoURL: "https://...",
  countLogin: 2,              ← Tăng từ 1 → 2
  lastLogin: 2026-04-22T14:45:00Z,  ← Update
  createdAt: 2026-04-20T08:15:00Z,  ← Không thay
  updatedAt: 2026-04-22T14:45:00Z   ← Update
}

Console output:
✅ User login tracked: user_001 Count: 2
```

---

### Scenario 3: User A Login Lần 5

```
Time: 2026-04-26 10:30:00 (6 ngày sau)
User: John Doe (uid: user_001)

Firestore cập nhật:
{
  ...
  countLogin: 5,              ← Tăng từ 4 → 5
  lastLogin: 2026-04-26T10:30:00Z,  ← Update
  updatedAt: 2026-04-26T10:30:00Z   ← Update
}

Console output:
✅ User login tracked: user_001 Count: 5
```

---

## 📈 Phân Tích Dữ Liệu

### Get All Users Sorted by Last Login

```typescript
const users = await todoService.getAllUsersStats();

// Hiển thị users đã login gần đây nhất
users.forEach((user) => {
  const lastLoginDate = new Date(user.lastLogin);
  const totalDays = Math.floor(
    (Date.now() - user.createdAt) / (1000 * 60 * 60 * 24)
  );
  
  console.log(`
    ${user.displayName}
    - Email: ${user.email}
    - Total Logins: ${user.countLogin}
    - Last Login: ${lastLoginDate.toLocaleString()}
    - Member for: ${totalDays} days
  `);
});
```

### Calculate Analytics

```typescript
const users = await todoService.getAllUsersStats();

const analytics = {
  totalUsers: users.length,
  totalLogins: users.reduce((sum, u) => sum + u.countLogin, 0),
  avgLoginsPerUser: users.length > 0 
    ? (users.reduce((sum, u) => sum + u.countLogin, 0) / users.length).toFixed(2)
    : 0,
  activeToday: users.filter(u => {
    const today = new Date();
    const lastLogin = new Date(u.lastLogin);
    return lastLogin.toDateString() === today.toDateString();
  }).length,
};

console.log('📊 Analytics:', analytics);
// {
//   totalUsers: 150,
//   totalLogins: 523,
//   avgLoginsPerUser: 3.49,
//   activeToday: 25
// }
```

---

## ⚠️ Important Notes

### Không Tạo Trùng User
```
Vì sao không tạo trùng:
  ↓
Kiểm tra: userDocRef.get()
  ↓
Nếu tồn tại: UPDATE (increment countLogin)
Nếu không: CREATE (set countLogin = 1)
  ↓
Không bao giờ tạo trùng ✅
```

### Timestamps Từ Server
```
KHÔNG TỪ CLIENT:
  ❌ new Date().toISOString()
  ❌ Date.now()

TỪ FIRESTORE SERVER:
  ✅ firestore.FieldValue.serverTimestamp()
  
Lý do: Tránh client-side manipulation
```

### Security Rules
```
- countLogin khi create: phải = 1
- countLogin khi update: phải > current value
- Không thể delete user profile
- Chỉ user mình mới có thể update profile
```

---

## 🔍 Verify Tracking trong Firebase Console

1. Vào [Firebase Console](https://console.firebase.google.com/)
2. Chọn project → **Firestore Database**
3. Xem collection **`users`**
4. Kiểm tra:
   - ✅ Có user documents được tạo
   - ✅ `countLogin` tăng mỗi khi user login
   - ✅ `lastLogin` được update
   - ✅ Không có trùng user (userId duy nhất)

---

## 📝 Giám Sát Logs

Mở console của app để xem logs:

```
✅ New user profile created: user_001
✅ User login tracked: user_001 Count: 2
✅ User login tracked: user_001 Count: 3
...
```

---

## 🚀 Tiếp Theo (Optional)

- [ ] Hiển thị user stats trong profile screen
- [ ] Tạo admin dashboard để xem analytics
- [ ] Export CSV report của users
- [ ] Gửi email summary về login activity
- [ ] Tạo leaderboard (most active users)

---

**Cập Nhật:** April 26, 2026  
**Version:** 1.0.0
