# 📋 Hướng Dẫn Hoàn Chỉnh: Todo List App với Firebase

## 📖 Mục Lục
1. [Giới Thiệu](#giới-thiệu)
2. [Cài Đặt Thư Viện](#cài-đặt-thư-viện)
3. [Cấu Hình Firebase](#cấu-hình-firebase)
4. [Đăng Nhập Google](#đăng-nhập-google)
5. [Cấu Hình Firestore](#cấu-hình-firestore)
6. [Các Lỗi Thường Gặp](#các-lỗi-thường-gặp)
7. [Test Ứng Dụng](#test-ứng-dụng)

---

## 🎯 Giới Thiệu

Ứng dụng này cho phép:
- ✅ Đăng nhập bằng Google OAuth 2.0
- ✅ Tạo danh sách việc (Todo List) riêng cho mỗi user
- ✅ Thực hiện CRUD (Create, Read, Update, Delete) với Firestore
- ✅ Real-time sync tự động
- ✅ Bảo mật dữ liệu user

**Công nghệ:**
- React Native + Expo
- Firebase Authentication
- Firestore Database
- TypeScript

---

## 📦 Cài Đặt Thư Viện

### 1. Kiểm Tra `package.json`

File `package.json` phải có các thư viện sau:

```json
{
  "dependencies": {
    "@react-native-firebase/app": "^24.0.0",
    "@react-native-firebase/auth": "^24.0.0",
    "@react-native-firebase/firestore": "^24.0.0",
    "@react-native-google-signin/google-signin": "^16.1.2",
    "expo": "~54.0.33",
    "expo-status-bar": "~3.0.9",
    "react": "19.1.0",
    "react-native": "0.81.5"
  }
}
```

### 2. Cài Đặt Dependencies

```bash
npm install
```

hoặc

```bash
yarn install
```

### 3. Thư Viện Bắt Buộc

| Thư Viện | Mục Đích | Version |
|---------|----------|---------|
| `@react-native-firebase/app` | Firebase Core | ^24.0.0 |
| `@react-native-firebase/auth` | Authentication | ^24.0.0 |
| `@react-native-firebase/firestore` | Database | ^24.0.0 |
| `@react-native-google-signin/google-signin` | Google Sign-In | ^16.1.2 |
| `expo` | Framework | ~54.0.33 |
| `react` | UI Library | 19.1.0 |
| `react-native` | Mobile Framework | 0.81.5 |

---

## 🔧 Cấu Hình Firebase

### Bước 1: Tạo Firebase Project

1. Vào [Firebase Console](https://console.firebase.google.com/)
2. Click **"Tạo dự án mới"** hoặc **"Add project"**
3. Điền tên project (ví dụ: `my-todo-app`)
4. Chọn **"Tiếp tục"**
5. Tắt Google Analytics (tuỳ chọn)
6. Click **"Tạo dự án"**

### Bước 2: Lấy Cấu Hình Firebase

1. Vào **Project Settings** (biểu tượng ⚙️)
2. Tab **"Chung"** → Tìm phần **"Ứng dụng của bạn"**
3. Chọn **"Android"** icon
4. Điền:
   - Package name: `com.example.todoapp` (hoặc theo `app.json`)
   - Tên ứng dụng: `Todo App`
5. Download file `google-services.json`
6. Đặt vào thư mục: `android/app/`

### Bước 3: Kích Hoạt Google Sign-In

1. Vào **Authentication** → **Sign-in method**
2. Click **"Google"**
3. Bật **"Kích hoạt"**
4. Chọn email support project
5. Click **"Lưu"**

### Bước 4: Tạo Firestore Database

1. Vào **Firestore Database**
2. Click **"Tạo cơ sở dữ liệu"**
3. Chọn vị trí (ví dụ: `us-central1`)
4. Chọn **"Chế độ kiểm tra"** (test mode)
   - ⚠️ **Sau này phải cập nhật security rules!**
5. Click **"Tạo"**

### Bước 5: Lấy Web Client ID

1. Vào **Project Settings** → **Ứng dụng của bạn**
2. Chọn **"Web"** (hoặc tạo nếu chưa có)
3. Sao chép **Web Client ID**
4. Cập nhật vào file `App.tsx`:

```typescript
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID_HERE',
});
```

### Bước 6: Lấy Project ID

1. Vào **Project Settings** → **Chung**
2. Sao chép **Project ID** (ví dụ: `loginfirebase-590ad`)
3. Cập nhật vào file `.firebaserc`:

```json
{
  "projects": {
    "default": "loginfirebase-590ad"
  }
}
```

---

## 🔑 Đăng Nhập Google

### Cấu Hình Google OAuth 2.0

#### 1. Lấy Google OAuth 2.0 Credentials

**Cho Android:**
1. Vào [Google Cloud Console](https://console.cloud.google.com/)
2. Chọn project của bạn
3. Vào **APIs & Services** → **Credentials**
4. Click **"Tạo Thông tin Xác Thực"** → **"OAuth 2.0 Client ID"**
5. Chọn **"Android"**
6. Nhập:
   - Package name: `com.example.todoapp`
   - SHA-1 fingerprint (xem bên dưới)
7. Copy **Client ID**

**Cách lấy SHA-1 Fingerprint:**
```bash
cd android
./gradlew signingReport
```

Hoặc:
```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

#### 2. Cập Nhật Web Client ID trong Code

File: `App.tsx`

```typescript
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
});
```

#### 3. Cấu Hình Firebase Authentication

Đã hoàn thành ở **Bước 3: Kích Hoạt Google Sign-In**

---

## 🗄️ Cấu Hình Firestore

### Bước 1: Khởi Tạo Firebase CLI

```bash
npm install -g firebase-tools
firebase login
firebase init firestore
```

Trả lời các câu hỏi:
- Use `firestore.rules` (mặc định)
- Use `firestore.indexes.json` (mặc định)

### Bước 2: Cấu Hình `.firebaserc`

File: `.firebaserc`

```json
{
  "projects": {
    "default": "loginfirebase-590ad"
  }
}
```

Thay `loginfirebase-590ad` bằng **Project ID** thực tế của bạn.

### Bước 3: Cấu Hình `firebase.json`

File: `firebase.json`

```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

### Bước 4: Tạo Composite Index

File: `firestore.indexes.json`

```json
{
  "indexes": [
    {
      "collectionGroup": "todos",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "userId",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        }
      ]
    }
  ],
  "fieldOverrides": []
}
```

### Bước 5: Deploy Indexes

```bash
firebase deploy --only firestore:indexes
```

### Bước 6: Cấu Hình Security Rules

File: `firestore.rules`

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }

    function isOwner(userId) {
      return request.auth.uid == userId;
    }

    // Users collection - riêng tư
    match /users/{userId} {
      allow read: if isAuthenticated() && isOwner(userId);
      allow create, update: if isAuthenticated() && isOwner(userId);
      allow delete: if false;
    }

    // Todos collection - riêng tư cho mỗi user
    match /todos/{todoId} {
      allow read: if isAuthenticated() && isOwner(resource.data.userId);
      
      allow create: if isAuthenticated() && 
                       request.resource.data.userId == request.auth.uid &&
                       request.resource.data.title is string &&
                       request.resource.data.title.size() > 0 &&
                       request.resource.data.title.size() <= 100;
      
      allow update: if isAuthenticated() && 
                       isOwner(resource.data.userId) &&
                       request.resource.data.userId == resource.data.userId;
      
      allow delete: if isAuthenticated() && isOwner(resource.data.userId);
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

### Bước 7: Deploy Security Rules

```bash
firebase deploy --only firestore:rules
```

### Bước 8: Kiểm Tra Deployment

```bash
firebase firestore:indexes
```

Kết quả mong muốn:
```
Index Status: ENABLED
Collection: todos
Fields: userId (ASC), createdAt (DESC)
```

---

## 📊 Cấu Trúc Database

### Collection: `users`
Lưu trữ thông tin user

```json
{
  "userId": {
    "displayName": "Tên Người Dùng",
    "email": "email@example.com",
    "createdAt": "Timestamp",
    "updatedAt": "Timestamp"
  }
}
```

### Collection: `todos`
Lưu trữ danh sách việc của mỗi user

```json
{
  "todoId": {
    "title": "Tiêu đề công việc",
    "description": "Mô tả chi tiết",
    "completed": false,
    "userId": "uid_của_user",
    "createdAt": "Timestamp",
    "updatedAt": "Timestamp"
  }
}
```

**Quan Trọng:** Mỗi todo có `userId` để xác định chủ sở hữu!

---

## ⚠️ Các Lỗi Thường Gặp

### 1. "Not in a Firebase app directory (could not locate firebase.json)"

**Nguyên Nhân:** Thiếu file `firebase.json`

**Cách Khắc Phục:**
```bash
# Tạo file firebase.json
firebase init firestore
```

Hoặc tạo thủ công:
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

---

### 2. "The query requires an index"

**Nguyên Nhân:** Firestore cần composite index cho query `where` + `orderBy`

**Cách Khắc Phục:**

**Cách 1 - Tự động (nhanh nhất):**
- Sao chép link trong error message
- Dán vào trình duyệt
- Click "Create Index" trên Firebase Console
- Đợi 1-3 phút

**Cách 2 - Manual:**
1. Vào https://console.firebase.google.com/
2. Chọn project → **Firestore** → **Indexes**
3. Click **"Create Index"**
4. Điền:
   - Collection: `todos`
   - Field 1: `userId` (Ascending)
   - Field 2: `createdAt` (Descending)
5. Click **"Create"**
6. Đợi status thành "ENABLED"

**Cách 3 - Qua CLI:**
```bash
firebase deploy --only firestore:indexes
```

---

### 3. "Request had invalid authentication credentials" (Error 401)

**Nguyên Nhân:** Firebase CLI chưa đăng nhập hoặc token hết hạn

**Cách Khắc Phục:**
```bash
firebase logout
firebase login
```

Hoặc:
```bash
firebase login --reauth
```

---

### 4. "Cannot find namespace 'firestore'"

**Nguyên Nhân:** Import TypeScript không đúng

**Cách Khắc Phục:**

File: `services/todoService.ts`

```typescript
import firestore, { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

// Sử dụng:
private mapTodoFromFirestore(doc: FirebaseFirestoreTypes.DocumentSnapshot): Todo {
  // ...
}
```

---

### 5. "Google Sign-In not working"

**Nguyên Nhân:** Web Client ID sai hoặc chưa cấu hình

**Cách Khắc Phục:**

1. **Kiểm tra Web Client ID:**
   - Vào Firebase Console → Project Settings
   - Copy Web Client ID đúng
   - Cập nhật `App.tsx`:

```typescript
GoogleSignin.configure({
  webClientId: 'CORRECT_WEB_CLIENT_ID.apps.googleusercontent.com',
});
```

2. **Kiểm tra Android Config:**
   - Đảm bảo `google-services.json` trong `android/app/`
   - Rebuild: `npm run android`

3. **Kiểm tra Google Cloud Console:**
   - Vào https://console.cloud.google.com/
   - Chọn project
   - **APIs & Services** → **Credentials**
   - Kiểm tra OAuth 2.0 Client IDs

---

### 6. "User is not authenticated"

**Nguyên Nhân:** User chưa login nhưng đang cố tạo todo

**Cách Khắc Phục:**
- Đảm bảo user đã login thành công trước
- Kiểm tra auth state trong `App.tsx`

---

### 7. "Unauthorized: You do not own this todo"

**Nguyên Nhân:** Cố gắng truy cập todo của user khác

**Giải Thích:** Đây là tính năng **bảo mật** - mục đích là để ngăn user xem/sửa/xóa todo của người khác. Hoàn toàn bình thường!

---

### 8. "File firestore.indexes.json does not exist"

**Nguyên Nhân:** Thiếu file indexes

**Cách Khắc Phục:**
```bash
firebase init firestore
```

Hoặc tạo thủ công:
```json
{
  "indexes": [],
  "fieldOverrides": []
}
```

---

### 9. "Firestore is not initialized"

**Nguyên Nhân:** Firebase chưa khởi tạo

**Cách Khắc Phục:**
- Đảm bảo `google-services.json` trong `android/app/`
- Rebuild app: `npm run android`
- Kiểm tra `App.tsx` import Firebase đúng

---

### 10. "Todos không sync real-time"

**Nguyên Nhân:** 
- Internet connection bị mất
- Security rules không đúng
- Listener bị unsubscribe

**Cách Khắc Phục:**
1. Kiểm tra kết nối internet
2. Kiểm tra Firestore Rules:
```bash
firebase deploy --only firestore:rules
```
3. Restart app
4. Kiểm tra console logs

---

## 🧪 Test Ứng Dụng

### Test Scenario 1: Login Google

**Bước:**
1. Chạy app: `npm start`
2. Click "Login with Google"
3. Chọn Google account
4. Xác nhận

**Kết Quả Mong Muốn:**
- ✅ Hiển thị avatar
- ✅ Hiển thị tên user
- ✅ Hiển thị email
- ✅ User document tạo trong Firestore

---

### Test Scenario 2: Tạo Todo

**Bước:**
1. Click nút "+" (FAB)
2. Nhập title: "Mua đồ"
3. Nhập description: "Sữa, trứng, bánh"
4. Click "Create"

**Kết Quả Mong Muốn:**
- ✅ Todo xuất hiện ngay lập tức
- ✅ Có timestamp tạo
- ✅ Status count cập nhật

---

### Test Scenario 3: Update Todo

**Bước:**
1. Click "Edit" trên todo
2. Sửa title hoặc description
3. Click "Update"

**Kết Quả Mong Muốn:**
- ✅ Todo cập nhật ngay lập tức
- ✅ Updated timestamp thay đổi

---

### Test Scenario 4: Toggle Completion

**Bước:**
1. Click checkbox bên cạnh todo

**Kết Quả Mong Muốn:**
- ✅ Todo có strikethrough
- ✅ Status count cập nhật
- ✅ Pending count giảm

---

### Test Scenario 5: Delete Todo

**Bước:**
1. Click "Delete"
2. Xác nhận "Delete"

**Kết Quả Mong Muốn:**
- ✅ Todo biến mất ngay lập tức
- ✅ Status count cập nhật

---

### Test Scenario 6: Data Security

**Bước:**
1. Login user A → tạo todo
2. Logout
3. Login user B
4. Kiểm tra danh sách todos

**Kết Quả Mong Muốn:**
- ✅ User B KHÔNG thấy todo của user A
- ✅ Mỗi user chỉ thấy todo của họ
- ✅ Bảo mật dữ liệu hoạt động

---

### Test Scenario 7: Real-time Sync

**Bước:**
1. Mở app trên 2 device (hoặc emulator)
2. Login cùng account trên cả 2
3. Tạo todo trên device 1
4. Observe device 2

**Kết Quả Mong Muốn:**
- ✅ Todo xuất hiện trên device 2 trong <1 giây
- ✅ Real-time listener hoạt động

---

## 🚀 Lệnh Hữu Ích

### Start App
```bash
npm start
# Chọn: a (Android), i (iOS), w (Web)
```

### Build Android
```bash
npm run android
```

### Deploy Firestore
```bash
firebase deploy --only firestore:rules,firestore:indexes
```

### Kiểm tra Status
```bash
firebase firestore:indexes
firebase status
```

### Xem Logs
```bash
firebase functions:log
```

### Clear Firebase Cache
```bash
firebase logout
firebase login
firebase projects:list
```

---

## 📝 Checklist Deploy

Trước khi deploy lên production:

- [ ] ✅ Đã tạo Firebase project
- [ ] ✅ Đã lấy Web Client ID
- [ ] ✅ Đã cập nhật `App.tsx` với Web Client ID
- [ ] ✅ Đã đặt `google-services.json` trong `android/app/`
- [ ] ✅ Đã cấu hình `.firebaserc` với Project ID
- [ ] ✅ Đã deploy Firestore rules
- [ ] ✅ Đã deploy Firestore indexes
- [ ] ✅ Đã kiểm tra index status "ENABLED"
- [ ] ✅ Đã test login Google
- [ ] ✅ Đã test CRUD todos
- [ ] ✅ Đã test data security
- [ ] ✅ Đã test real-time sync

---

## 📞 Liên Hệ & Hỗ Trợ

### Tài Liệu Chính Thức
- [Firebase Docs](https://firebase.google.com/docs)
- [React Native Firebase](https://rnfirebase.io/)
- [Firestore Rules Guide](https://firebase.google.com/docs/firestore/security/get-started)

### Kiểm Tra Lỗi
1. Mở Firebase Console
2. Vào **Firestore** → **Logs**
3. Kiểm tra các lỗi gần đây

### Tìm Kiếm Lỗi
1. Google: `firebase {error message}`
2. Stack Overflow: Tag `firebase` + `firestore`
3. GitHub Issues: `react-native-firebase`

---

## ✨ Tính Năng Nâng Cao (Tuỳ Chọn)

### Thêm Features:
- [ ] Todo categories/tags
- [ ] Priority levels
- [ ] Due dates & reminders
- [ ] Recurring todos
- [ ] Sharing todos
- [ ] Dark mode
- [ ] Offline support
- [ ] Todo search
- [ ] Cloud backup

### Cải Thiện Bảo Mật:
- [ ] Enable Firestore backup
- [ ] Rate limiting
- [ ] Logging & monitoring
- [ ] Error tracking
- [ ] Data encryption

---

## 🎉 Hoàn Thành!

Ứng dụng của bạn giờ đã:
✅ Hỗ trợ login Google  
✅ Có Firestore database  
✅ Hỗ trợ CRUD todos  
✅ Có real-time sync  
✅ Có bảo mật dữ liệu  

**Chúc mừng! 🚀 Ứng dụng đã sẵn sàng sử dụng.**

---

## 📋 Vấn Đề Gặp Phải và Cách Xử Lý

### **Lỗi 1: [firestore/not-found] Some requested document was not found**

**Triệu chứng:**
- User login thành công vào Firebase Authentication
- Nhưng `trackUserLogin()` lỗi với "not-found"
- Firestore console không có collection `/users`

**Nguyên nhân:**
- Method `.get()` trên document reference trong Firestore Rules lỗi
- Có thể do `userId` không valid hoặc timing issue

**Cách xử lý:**
1. **Refactor `trackUserLogin()` logic:**
   - Thay vì check `.exists()` trước, dùng try-catch fallback
   - Try `set()` trước (tạo user mới)
   - Nếu fail, fallback sang `update()` (returning user)

2. **Thêm validation chi tiết:**
   ```typescript
   // Validate userId trước khi dùng
   if (!userId || typeof userId !== 'string' || userId.length === 0) {
     throw new Error(`Invalid userId format: ${userId}`);
   }
   ```

3. **Sử dụng `increment()` cho countLogin:**
   ```typescript
   countLogin: firestore.FieldValue.increment(1)
   ```
   Thay vì `currentCount + 1` để tránh race condition

4. **Deploy Firestore Rules đơn giản hóa:**
   ```firestore
   match /users/{userId} {
     allow read: if request.auth != null && request.auth.uid == userId;
     allow create: if request.auth != null && request.auth.uid == userId;
     allow update: if request.auth != null && request.auth.uid == userId;
     allow delete: if false;
   }
   ```

**Kết quả:**
✅ User login tracking hoạt động  
✅ Document `/users/{userId}` được tạo thành công  
✅ countLogin được increment đúng

---

## 📁 Gitignore Configuration

Tạo file `.gitignore` ở root project với nội dung sau:

```gitignore
# Node modules
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Expo
.expo/
.expo-shared/
dist/
*.jks
*.p8
*.p12
*.key
*.mobileprovision
*.orig.*
web-build/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Environment variables
.env
.env.local
.env.*.local
.firebaserc

# Build outputs
android/build/
android/app/build/
android/.gradle/
ios/build/
build/
.gradle/

# Firebase
firebase-debug.log
.firebase/
.runtimeconfig.json

# OS
.DS_Store
Thumbs.db

# Testing
coverage/
.nyc_output/

# Temporary files
*.log
temp/
tmp/
```

**Lý do bao gồm các thư mục:**
| File/Folder | Lý do |
|---|---|
| `node_modules/` | Package dependencies (quá lớn, có thể reinstall) |
| `.expo/`, `.expo-shared/` | Expo cache, không cần commit |
| `android/build/`, `android/.gradle/` | Build artifacts, tự generate |
| `.env`, `.env.local` | Credentials, API keys - KHÔNG public |
| `.firebaserc`, `firebase-debug.log` | Firebase config sensitive |
| `.idea/`, `.vscode/` | IDE settings personal |
| `ios/build/`, `build/` | Build output |
| `.DS_Store`, `Thumbs.db` | OS files |
| `coverage/`, `.nyc_output/` | Test coverage output |

---

## 🚀 Quy Trình Upload GitHub

### 1. **Tạo `.gitignore`:**
```bash
# Từ root folder d:\2026_Project\connectfirebase
echo "# Gitignore created" > .gitignore
# Copy nội dung trên vào file .gitignore
```

### 2. **Initialize Git:**
```bash
git init
git add .
git commit -m "Initial commit: Todo app with Google OAuth and Firestore"
```

### 3. **Create GitHub Repository:**
- Vào https://github.com/new
- Tạo repo `connectfirebase` (hoặc tên khác)
- Copy URL (https hoặc SSH)

### 4. **Push to GitHub:**
```bash
git remote add origin https://github.com/YOUR_USERNAME/connectfirebase.git
git branch -M main
git push -u origin main
```

### 5. **Verify:**
- Vào repo trên GitHub.com
- Check xem files có đúng không
- Verify `.gitignore` working (không thấy `node_modules/`, `.env`, etc)

---

## ✅ Checklist Trước Push

- [x] `.gitignore` tạo xong
- [x] `node_modules/` sẽ bị ignore
- [x] `.env` hoặc `.firebaserc` không upload
- [x] All source files (`.ts`, `.tsx`, `.json`) được commit
- [x] Documentation files committed (`*.md`)
- [x] `package.json` và `package-lock.json` committed
- [x] `android/`, `app/` source files committed (chỉ build/ bị ignore)

---

## 🔄 Cập Nhật Tái Cấu Trúc Dự Án (Phase mới)

### **1) Luồng màn hình mới theo kiến trúc `src/`**

- App khởi động vào `IntroScreen` tại `src/screens/IntroScreen/IntroScreen.tsx`
- Sau 5 giây tự động điều hướng sang `HomeScreen` tại `src/screens/HomeScreen/HomeScreen.tsx`
- Từ Home, bấm mục `Todo App` sẽ mở module tại `src/screens/GameContent/index.tsx`
- Navigation stack mới đặt tại `src/navigation/AppNavigator.tsx`
- `App.tsx` đã rút gọn, chỉ còn `AppProvider` + `AppNavigator`

---

### **2) Chuyển Todo App vào `GameContent`**

- Chức năng CRUD Todo đã chuyển sang:
  - `src/screens/GameContent/index.tsx`
- Vẫn dùng service gốc để đảm bảo tương thích dữ liệu và rules hiện tại:
  - `services/todoService.ts`
- Tạo adapter tại `src/services/todoService.ts` để đồng bộ import theo cấu trúc `src/`

---

### **3) Đăng nhập/Đăng xuất trong Slide Bar**

- Sidebar mới tại `src/components/SlideBar/SlideBar.tsx`
- Chức năng gồm:
  - Login với Google
  - Logout
  - Toggle theme dark/light
  - Hiển thị user profile và lỗi auth

---

### **4) ContextAPI quản lý state toàn cục**

- Đã chuẩn hóa context tại `src/context/AppContext.tsx`
- Quản lý các state chính:
  - `user`, `isAuthenticated`
  - `isAuthInitializing`, `isAuthLoading`, `authError`
  - `loginWithGoogle()`, `logout()`, `clearAuthError()`
  - `themeMode`, `isDark`, `toggleTheme()`, `theme`

---

### **5) Gom cấu hình Firebase về `src/firebase`**

- Tạo `src/firebase/config.ts` chứa hằng số cấu hình dùng chung
- Chuẩn hóa helper Firebase tại `src/firebase/firebase.ts`
- Export collections qua `src/firebase/fileStore.ts`
- Service auth mới tương thích React Native Firebase tại `src/services/authService.ts`

---

### **6) Thư viện đã cài thêm**

Đã bổ sung dependencies cho navigation:

```json
"@react-navigation/native": "^7.2.2",
"@react-navigation/native-stack": "^7.14.12",
"react-native-safe-area-context": "^5.7.0",
"react-native-screens": "^4.24.0"
```

---

### **7) Theme Home làm chủ đạo cho toàn app mới**

- Palette chủ đạo được quản lý tập trung trong `AppContext`
- Các màn đã dùng cùng ngôn ngữ thiết kế:
  - Intro
  - Home
  - GameContent (Todo)
  - SlideBar

---

### **8) Kiểm tra kỹ thuật sau refactor**

- `npx tsc --noEmit`: ✅ pass sau khi cập nhật scope trong `tsconfig.json`
- `npx expo run:android`: hiện đang có lần chạy fail gần nhất (cần chạy lại sau khi đồng bộ native cache/deps nếu cần)

---

### **9) Ghi chú quan trọng**

- Dự án hiện có một số file legacy cũ (component/screen/theme cũ) không thuộc luồng mới.
- Để tránh ảnh hưởng build/typecheck, `tsconfig.json` đã được giới hạn `include/exclude` cho kiến trúc mới.
- Có thể thực hiện thêm 1 phase cleanup để xóa file cũ không còn sử dụng trước khi release/public repo.

---

**Cập nhật lần cuối:** April 26, 2026  
**Phiên bản:** 1.2.0 (Architecture Refactor: Intro → Home → GameContent Todo)  
**Tác giả:** Development Team
