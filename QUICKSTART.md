# ⚡ Mostta 빠른 시작 (5분)

## 🎯 지금 당장 배포하기

### **방법 1: 가장 간단 (Netlify Drop)**

```
1. https://app.netlify.com/drop 열기
2. 모든 파일 드래그 & 드롭
3. 10초 기다리기
4. URL 받기 ✅
```

**끝!** 브라우저로 즉시 사용 가능!

---

### **방법 2: 완전한 백엔드 포함 (권장)**

#### **1단계: 프론트엔드 배포**

```bash
# Netlify CLI 사용
npm install -g netlify-cli
netlify deploy

# 또는 Vercel
npm install -g vercel
vercel
```

#### **2단계: MongoDB 준비**

```
1. mongodb.com/cloud 접속
2. 무료 계정 생성
3. 클러스터 생성
4. 연결 문자열 복사
```

#### **3단계: 백엔드 배포**

```bash
# Heroku 설치
npm install -g heroku

# 로그인
heroku login

# 배포
heroku create mostta-api
heroku config:set MONGODB_URI="YOUR_CONNECTION_STRING"
heroku config:set JWT_SECRET="your-secret"
git push heroku main
```

#### **4단계: 연결**

```javascript
// api.js에서
const API_BASE_URL = 'https://mostta-api.herokuapp.com/api';
```

---

## 📱 사용해보기

### **테스트 계정**

```
초대 코드: MOSTTA-ABC123
SMS 코드: 123456
```

### **직접 가입**

```
1. "회원가입" 탭 선택
2. 초대 코드 입력 (MOSTTA-ABC123)
3. 아이디/비밀번호 설정
4. 이메일/휴대폰 입력
5. SMS 인증 (123456)
6. 완료! ✅
```

---

## 🎉 이미 배포 가능한 것들

✅ 회원가입 & 로그인
✅ 포스트 작성
✅ 파일 업로드
✅ 메시지 전송
✅ 친구 관리
✅ 다크모드
✅ 모바일 앱 설치
✅ PWA 오프라인 지원

---

## 🚀 다음 단계

1. **배포** → 선택한 방법으로 배포
2. **공유** → URL을 친구들과 공유
3. **피드백** → 사용자 피드백 수집
4. **개선** → 버그 수정 및 기능 추가
5. **성장** → 사용자 증가

---

## 💡 팁

**프론트엔드만 배포하려면:**
```
data는 로컬 브라우저에 저장됨
각 사용자가 독립적인 데이터를 가짐
```

**완전한 백엔드와 함께 배포하려면:**
```
data는 MongoDB에 저장됨
모든 기기에서 동기화됨
더 많은 기능 사용 가능
```

---

## 🔗 참고 링크

- Netlify: https://netlify.com
- Heroku: https://heroku.com
- MongoDB Atlas: https://mongodb.com/cloud
- Vercel: https://vercel.com
- Railway: https://railway.app

---

**준비됐나요? 지금 바로 배포하세요!** 🚀
