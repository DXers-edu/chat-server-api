# AWS를 이용한 시스템 설계 및 구축과 배포

## 🏁 채팅 서버
**소스코드**: NestJS (REST) 소스코드

---

## 📖 프로젝트 소개
이 저장소에는 NestJS를 활용한 REST API 애플리케이션 샘플 소스코드를 포함하고 있습니다.  
강의를 통해 AWS 환경에 시스템을 설계, 구축, 배포하는 과정을 채팅 서버에서의 실행 방식을 체험할 수 있습니다.

---

## 🛠️ 사용 기술
- nestjs 10.0.0
- passport 0.7.0
- bcrypt 6.0.0
- jsonwebtoken 9.0.2
- mongoose 9.1.5
- dotenv 16.5.0
- MongoDB

---

## 🚀 빌드 및 실행
1. 저장소 클론  
```bash
git clone https://github.com/DXers-edu/chat-server-api.git
cd chat-server-api
```

2. 애플리케이션 실행  
```bash
npm run dev
```

---

## ⚙️ 설정 변경 (중요!)

`.env` 파일

```properties
MONGODB_URI=mongodb://데이터베이스프라이빗IP:27017/chat_mvp
JWT_SECRET=super-secret-key
JWT_EXPIRES_IN=7d
```

`ecosystem.config.js` 파일

```javascript
module.exports = {
   apps : [{
        name: 'chat-server-api',
        script: 'node chat-server-api/src/server.js',
        watch: 'chat-server-api/',
        env: {
          MONGODB_URI: 'mongodb://데이터베이스프라이빗IP:27017/chat_mvp',
          JWT_SECRET: 'super-secret-key',
          JWT_EXPIRES_IN: '7d'
        }
   }]
};
```

---

## 📜 라이선스
MIT License  
