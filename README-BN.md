# BilliFind — শুরু করার নিয়ম

## ১) কম্পিউটার বা Android-এর Termux-এ
এই ZIP extract করে project folder-এ terminal খুলে চালাও:

```bash
npm install
npm run dev
```

Live website build করতে:
```bash
npm run build
```

## ২) Firebase Authentication
Firebase Console → Authentication → Sign-in method:
- Email/Password Enabled থাকতে হবে।

## ৩) Firestore Rules
Firebase Console → Firestore Database → Rules-এ নিচের rules বসিয়ে Publish করো।
এগুলো signed-in user-কে post পড়তে ও post তৈরি করতে দেয়। Public visitor-ও post পড়তে পারবে।

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.ownerUid == request.auth.uid;
      allow update, delete: if request.auth != null
        && resource.data.ownerUid == request.auth.uid;
    }
  }
}
```

## ৪) গুরুত্বপূর্ণ সীমাবদ্ধতা
- এই প্রথম version-এ pet photo upload সরাসরি Firebase Storage-এ করা হয়নি। আপাতত publicly accessible Photo URL ব্যবহার করা যায়। Firebase Storage-এর billing/plan requirement আগে যাচাই করে পরে নিরাপদ upload যুক্ত করা হবে।
- Phone OTP ইচ্ছাকৃতভাবে বাদ।
- Admin moderation, private chat, district dropdown, and verified rescue workflows পরের ধাপে যোগ করতে হবে।
- Firestore Rules-এর এই starter version owner-কে নিজের post update/delete করতে দেয়; production-এ stricter field validation ও moderation rules দরকার।
- Firebase Web API key browser code-এ থাকা স্বাভাবিক, তবে Firebase Console-এ API key restriction এবং Authentication authorized domains ঠিক করে নিও।
