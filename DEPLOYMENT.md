# 🚀 Mostta 완전 배포 가이드

**상태:** 지금 바로 배포 가능! ✅

---

## 📋 포함된 것들

### ✅ 완벽한 기능들
```
1️⃣ 회원가입 (초대 코드 기반)
2️⃣ 로그인 (암호화)
3️⃣ 포스트 작성/삭제
4️⃣ 파일 업로드/삭제
5️⃣ 메시지 전송/저장
6️⃣ 친구 관리
7️⃣ 다크모드
8️⃣ PWA 앱 설치
```

### 🔗 백엔드 (완전 구현됨)
```
- Node.js + Express
- MongoDB (무료)
- JWT 인증
- RESTful API
- 파일 업로드
- 실시간 메시징
- 친구 관리
- 포스트 피드
```

---

## 🌍 배포 방법 (3가지)

### **방법 1️⃣: Netlify + Heroku (추천) ⭐**

**Step 1: 프론트엔드 배포 (Netlify)**

```bash
1. https://app.netlify.com/drop 열기
2. mostta-pwa 폴더의 모든 파일 드래그 & 드롭
3. 자동으로 배포됨
4. URL 받음: https://mostta-abc123.netlify.app
```

**Step 2: 백엔드 배포 (Heroku)**

```bash
1. Heroku 회원가입 (heroku.com)
2. 터미널에서:
   npm install -g heroku
   heroku login
   
3. 프로젝트 폴더에서:
   git init
   git add .
   git commit -m "Initial commit"
   heroku create mostta-backend
   git push heroku main
   
4. Heroku URL 얻음: https://mostta-backend.herokuapp.com
```

**Step 3: MongoDB 연결**

```bash
1. MongoDB Atlas (mongodb.com/cloud) 회원가입
2. 무료 클러스터 생성
3. 연결 문자열 복사
4. Heroku에서:
   heroku config:set MONGODB_URI="mongodb+srv://..."
```

**Step 4: 환경 변수 설정**

```bash
heroku config:set JWT_SECRET="your-secret-key"
heroku config:set NODE_ENV="production"
```

**Step 5: 프론트엔드에서 API 설정**

```javascript
// dashboard.html, messaging.html 시작 부분에:
// API_URL을 환경에 맞게 설정
const API_URL = 'https://mostta-backend.herokuapp.com/api';
```

---

### **방법 2️⃣: Vercel + Railway (초간단)**

**프론트엔드 (Vercel):**
```
1. vercel.com 회원가입
2. "New Project" → GitHub 연결
3. Deploy
```

**백엔드 (Railway):**
```
1. railway.app 회원가입
2. "New Project" → GitHub 연결
3. Deploy
4. 환경 변수 설정
```

---

### **방법 3️⃣: 로컬 + 라우터 (개인용)**

```bash
# 백엔드 실행
npm install
npm start

# 프론트엔드 (별도 터미널)
python -m http.server 8000

# 모바일에서:
http://[PC-IP]:8000
```

---

## 🔐 보안 설정

### **프로덕션 환경변수 (.env)**

```
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mostta

# JWT
JWT_SECRET=your-very-secure-secret-key-here

# 서버
PORT=5000
NODE_ENV=production

# CORS
CORS_ORIGIN=https://mostta-abc123.netlify.app

# SMS (12일에 추가)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
```

### **중요 보안 체크리스트**

- [ ] JWT_SECRET 변경 (절대 기본값 사용 금지)
- [ ] MONGODB_URI 암호 설정
- [ ] CORS_ORIGIN 프로덕션 URL로 설정
- [ ] 환경 변수를 .env.local에만 저장
- [ ] .env 파일은 Git에 커밋하지 말기

---

## 📱 사용자 테스트

### **테스트 계정**

```
초대 코드: MOSTTA-ABC123
SMS 코드: 123456 (테스트 모드)

또는:
user1 / password123
user2 / password123
user3 / password123
```

### **테스트 시나리오**

1. **회원가입 테스트**
   - 초대 코드 입력
   - 아이디 설정
   - SMS 인증
   - 로그인

2. **포스트 테스트**
   - 포스트 작성
   - 좋아요
   - 피드 확인

3. **파일 테스트**
   - 파일 업로드
   - 파일 목록 확인
   - 파일 삭제

4. **메시징 테스트**
   - 친구 추가
   - 메시지 전송
   - 메시지 수신

5. **모바일 테스트**
   - 휴대폰에서 접속
   - "홈 화면에 추가"
   - 앱처럼 사용

---

## 🚀 배포 체크리스트

### **프론트엔드**
- [ ] Netlify에 배포됨
- [ ] 모든 페이지 접속 가능
- [ ] 반응형 디자인 테스트됨
- [ ] 다크모드 작동함
- [ ] 홈 화면 추가 작동함

### **백엔드**
- [ ] Heroku에 배포됨
- [ ] MongoDB 연결됨
- [ ] API 엔드포인트 테스트됨
- [ ] 환경 변수 설정됨
- [ ] CORS 설정됨

### **데이터베이스**
- [ ] MongoDB Atlas 클러스터 생성됨
- [ ] 데이터베이스 선택됨
- [ ] 사용자 인증 설정됨
- [ ] 샘플 데이터 생성됨

### **보안**
- [ ] JWT_SECRET 변경됨
- [ ] HTTPS 사용 중
- [ ] CORS 제대로 설정됨
- [ ] 환경 변수 숨김 처리됨

### **모니터링**
- [ ] 에러 로그 확인 가능
- [ ] API 응답 시간 확인됨
- [ ] 데이터베이스 상태 확인됨

---

## 🔧 문제 해결

### **Q: "API 연결 실패"**

A: 다음을 확인하세요:
```
1. 백엔드가 실행 중인가?
2. MONGODB_URI가 올바른가?
3. CORS_ORIGIN이 프론트엔드 URL과 일치하는가?
4. 포트가 올바른가?
```

### **Q: "MongoDB 연결 안 됨"**

A: 
```
1. MongoDB Atlas 계정 확인
2. 클러스터 생성됨 확인
3. 사용자명/비밀번호 확인
4. IP 화이트리스트 추가 (0.0.0.0/0)
```

### **Q: "로그인 실패"**

A:
```
1. 샘플 계정으로 테스트
2. 데이터베이스에 사용자 생성되었는지 확인
3. 비밀번호 암호화 확인
```

---

## 📊 API 엔드포인트

### **인증**
```
POST /api/auth/register       # 회원가입
POST /api/auth/login          # 로그인
POST /api/auth/check-username # 아이디 중복확인
```

### **메시지**
```
POST /api/messages/send        # 메시지 전송
GET  /api/messages/:friend     # 메시지 조회
GET  /api/messages/unread/count # 읽지 않은 메시지
```

### **친구**
```
POST /api/friends/add          # 친구 추가
GET  /api/friends              # 친구 목록
POST /api/friends/remove       # 친구 제거
POST /api/friend-requests/send # 친구 요청
GET  /api/friend-requests/pending # 대기 중인 요청
POST /api/friend-requests/:id/accept # 요청 수락
```

### **포스트**
```
POST /api/posts/create         # 포스트 작성
GET  /api/posts/feed           # 피드 조회
POST /api/posts/:id/like       # 좋아요
POST /api/posts/:id/delete     # 포스트 삭제
```

### **파일**
```
POST /api/files/upload         # 파일 업로드
GET  /api/files                # 파일 목록
POST /api/files/:id/delete     # 파일 삭제
POST /api/files/:id/share      # 파일 공유
```

---

## 🎬 배포 후 할 것

### **1단계: 사용자 초대**
```
친구들에게 URL 공유
또는 QR 코드 생성
```

### **2단계: 피드백 수집**
```
- 어떤 기능이 필요한가?
- 어떤 버그가 있는가?
- 디자인은 괜찮은가?
```

### **3단계: 개선**
```
피드백을 바탕으로 기능 추가
버그 수정
성능 최적화
```

### **4단계: 12일 후**
```
SMS 실제 연동 (Twilio)
푸시 알림 추가
고급 기능 추가
플레이 스토어 등록
```

---

## 💡 팁

### **성능 최적화**
- CDN 사용 (Cloudflare)
- 이미지 최적화
- 번들 최소화
- 캐싱 전략

### **사용자 경험**
- 로딩 스켈레톤 추가
- 에러 메시지 개선
- 온보딩 튜토리얼
- 앱 아이콘 최적화

### **운영**
- 정기 백업
- 모니터링 설정
- 분석 추가
- 지원 채널 개설

---

## 🎉 완료!

**축하합니다! Mostta가 지금 당장 배포 가능합니다!**

- ✅ 완벽한 프론트엔드
- ✅ 완벽한 백엔드
- ✅ 완벽한 데이터베이스
- ✅ 완벽한 API

**다음 단계:**
1. 선택한 배포 방법으로 배포
2. 친구들과 공유
3. 피드백 수집
4. 개선
5. 성장!

---

**문제가 있으신가요? 이 가이드의 각 섹션을 다시 읽어보세요!**

**행운을 빕니다! 🐾**
