# 🎓 Zamonaviy LMS Ta'lim Platformasi - Arxitektura va Dizayn Hujjati

Ushbu hujjat RESTful tamoyillari asosida mikroservis arxitekturasini modellashtirish va joriy etish mavzusidagi "LMS Platformasi" loyihasining to'liq texnik xususiyatlari va dizaynini o'z ichiga oladi.

## 1. To'liq loyiha tavsifi

Loyiha — Udemy, Coursera va Skillshare kabi yirik platformalar standartida, to'liq o'zbek tilida ishlaydigan zamonaviy Learning Management System (LMS) hisoblanadi. Tizim o'quvchilarga online kurslarni izlash, sotib olish, video darslarni ko'rish, test ishlash va sertifikat olish imkoniyatlarini taqdim etadi. Mentorlar o'z kurslarini yuklashi va sotuvlar tahlilini kuzatishi mumkin. Loyiha yuqori darajadagi yuklanishlarga bardosh bera oladigan **Mikroservis arxitekturasi** asosida PHP (Laravel) orqali ishlab chiqiladi. Frontend qismi esa React/Next.js yordamida "Glassmorphism" va "Soft shadows" uslubidagi premium UI/UX dizayniga ega bo'ladi.

## 2. Mikroservis arxitekturasi diagrammasi

Quyida platformaning REST API asosida bog'langan mustaqil mikroservislari arxitekturasi keltirilgan:

```mermaid
graph TD
    Client[Frontend: React/Next.js] -->|HTTPS / REST| Gateway[API Gateway / Nginx]
    
    Gateway -->|/api/auth| Auth[Auth Service]
    Gateway -->|/api/users| User[User Service]
    Gateway -->|/api/courses| Course[Course Service]
    Gateway -->|/api/videos| Video[Video Service]
    Gateway -->|/api/payments| Payment[Payment Service]
    Gateway -->|/api/tests| Test[Test Service]
    Gateway -->|/api/certs| Cert[Certificate Service]
    Gateway -->|/api/notifications| Notif[Notification Service]
    Gateway -->|WebSocket| Chat[Chat Service - Node.js]
    
    Auth --> DB1[(Auth DB)]
    User --> DB2[(User DB)]
    Course --> DB3[(Course DB)]
    Video --> DB4[(Video DB / Cloudinary)]
    Payment --> DB5[(Payment DB)]
    Test --> DB6[(Test DB)]
    Cert --> DB7[(Cert DB)]
    
    Auth -.-> Redis[(Redis Cache)]
    Course -.-> Redis
    
    Notif -.-> MQ[RabbitMQ / Queue]
    Payment -.-> MQ
```

## 3. REST API Structure

API xavfsizligi va qulayligi uchun barcha so'rovlar API Gateway orqali o'tadi va JSON formatida javob qaytaradi.
API versiyasi: `v1`

**Auth Service:**
- `POST /api/v1/auth/register` - Yangi user ro'yxatdan o'tishi
- `POST /api/v1/auth/login` - Tizimga kirish (qaytaradi: JWT Token)
- `POST /api/v1/auth/otp-verify` - OTP kodni tasdiqlash

**Course Service:**
- `GET /api/v1/courses` - Kurslar ro'yxati (Pagination, Filtering)
- `GET /api/v1/courses/{id}` - Kurs haqida to'liq ma'lumot
- `POST /api/v1/courses` - Yangi kurs yaratish (Mentor)
- `PUT /api/v1/courses/{id}` - Kursni tahrirlash

**Payment Service:**
- `POST /api/v1/payments/checkout` - Kursni sotib olish (Payme/Click url qaytaradi)
- `GET /api/v1/payments/history` - To'lovlar tarixi

## 4. Database Schema

Ma'lumotlar bazasi normalizatsiya qilingan bo'lib, har bir mikroservis o'zining mustaqil jadvallariga ega. Quyida umumiy relyatsion ko'rinish berilgan:

```mermaid
erDiagram
    USERS ||--o{ ROLES : has
    USERS {
        int id PK
        string full_name
        string email
        string password_hash
        int role_id FK
        boolean is_active
        datetime created_at
    }
    
    COURSES ||--o{ LESSONS : contains
    COURSES {
        int id PK
        int mentor_id FK
        string title
        string description
        float price
        string thumbnail
    }
    
    LESSONS ||--o{ VIDEOS : has
    LESSONS {
        int id PK
        int course_id FK
        string title
        int order_num
    }
    
    ENROLLMENTS }o--|| USERS : student
    ENROLLMENTS }o--|| COURSES : course
    ENROLLMENTS {
        int id PK
        int user_id FK
        int course_id FK
        string status
    }
    
    QUIZZES ||--o{ QUIZ_RESULTS : has
    QUIZZES {
        int id PK
        int course_id FK
        json questions
    }
    
    PAYMENTS {
        int id PK
        int user_id FK
        float amount
        string status
    }
    
    CERTIFICATES {
        int id PK
        int user_id FK
        int course_id FK
        string qr_code
    }
```

## 5. Folder Structure

Loyiha monorepo yoki polyrepo yondashuvida bo'lishi mumkin. Quyida bitta loyihaviy (Monorepo) arxitektura papkalar tuzilmasi ko'rsatilgan:

```text
teach_uz/
│
├── api-gateway/            # Nginx yoki Kong konfiguratsiyasi
├── docker-compose.yml      # Barcha servislarni bitta joyda ishga tushirish uchun
│
├── frontend/               # React / Next.js dasturi
│   ├── src/
│   │   ├── components/     # Reusable UI componentlar (Cards, Buttons, Modals)
│   │   ├── pages/          # Sahifalar (Home, Dashboard, CourseDetail)
│   │   ├── store/          # Redux Toolkit
│   │   └── styles/         # Tailwind CSS & Global CSS
│
└── services/               # Backend mikroservislar
    ├── auth-service/       # Laravel loyihasi (Login, Register, JWT)
    ├── user-service/       # Laravel loyihasi (Profil, Avatar)
    ├── course-service/     # Laravel loyihasi (Kurslar, Kategoriyalar)
    ├── video-service/      # Laravel loyihasi (Video upload, Streaming)
    ├── payment-service/    # Laravel loyihasi (Payme, Click)
    ├── test-service/       # Laravel loyihasi (Quiz tizimi)
    ├── certificate-service/# Laravel loyihasi (PDF, QR)
    └── notification-service/ # Laravel loyihasi (Email, SMS)
```

## 6. UI/UX Description

Platforma tashqi ko'rinishi bo'yicha "Dribbble" darajasida bo'lib, foydalanuvchida ishonch va professionallik hissini uyg'otishi kerak.
- **Asosiy uslublar:** Clean UI, Glassmorphism (shaffof fonlar blur effekti bilan), Soft shadows (mayin soyalar).
- **Ranglar palitrasi:** Asosiy rang — To'q ko'k (Trust) va Zumrad yashil (Growth). Dark mode va Light mode o'zgaruvchanligi ta'minlanadi.
- **Animatsiyalar:** Smooth hover animatsiyalari, sahifalararo o'tishda skeleton loading va progress barlar.
- **Shriftlar:** Inter yoki Roboto kabi zamonaviy Sans-Serif shriftlari.
- **Tuzilma:** Sticky navbar tepada doim ko'rinib turadi, o'quvchi va mentor dashboard'larida Sidebar panel bo'ladi.

## 7. User Flow

```mermaid
sequenceDiagram
    participant U as Foydalanuvchi
    participant F as Frontend
    participant API as API Gateway
    participant Auth as Auth Service
    participant C as Course Service
    participant P as Payment Service
    
    U->>F: Platformaga tashrif
    F->>API: GET /courses (Ommabop kurslar)
    API->>C: fetch()
    C-->>F: Kurslar ro'yxati (JSON)
    U->>F: Kursni xarid qilish tugmasi
    F->>U: Login sahifasiga yo'naltirish
    U->>F: Email va Parolni kiritish
    F->>API: POST /auth/login
    API->>Auth: validate()
    Auth-->>F: JWT Token qaytarish
    F->>API: POST /payments/checkout (with Token)
    API->>P: create_payment()
    P-->>F: Payme/Click url
    U->>F: To'lovni amalga oshirish
    F->>U: "Kurs muvaffaqiyatli xarid qilindi" va Video darsga o'tish
```

## 8. Deployment Architecture

Loyiha zamonaviy CI/CD quvurlaridan (GitHub Actions / GitLab CI) foydalanib VPS yoki Cloud (AWS/DigitalOcean) serverlarga deploy qilinadi.
- **Frontend:** Vercel yoki Nginx serverda host qilinadi.
- **Backend:** Har bir PHP/Laravel mikroservisi alohida Docker container ichida (PHP-FPM + Nginx) ishlaydi.
- **Database:** Barcha bazalar xavfsiz ichki tarmoqda (Private Network) joylashadi.
- **Media Storage:** Videolar va rasmlar AWS S3 yoki Cloudinary servislarida saqlanadi.

## 9. Docker Structure

`docker-compose.yml` orqali quyidagi container'lar ko'tariladi:
- `gateway`: Nginx container, barcha 80/443 portlarni qabul qiladi va mos mikroservisga yo'naltiradi.
- `auth_app`, `course_app`, `payment_app`: Laravel dasturlari.
- `postgres_db`: Barcha bazalar uchun yagona Postgres serveri (har bir servis o'z schemasiga ega).
- `redis`: Caching va Queue (navbat) tizimi uchun.

## 10. Security Architecture

- **Auth:** JWT (JSON Web Tokens) orqali state-less avtorizatsiya.
- **Protection:** API Gateway darajasida DDoS hujumlariga qarshi Rate Limiting.
- **Data Security:** Parollar `Bcrypt` yoki `Argon2` bilan heshlanadi. SQL Injection va XSS hujumlariga qarshi Laravel'ning ichki ORM va Blade/React himoyalari (sanitization) qo'llaniladi.
- **CORS:** Frontend domenidan tashqari boshqa joydan API chaqirish taqiqlanadi.

## 11. Admin Panel Structure

Admin paneli alohida `/admin` yo'nalishida ishlaydi.
- **Dashboard:** Kunlik tushumlar, yangi ro'yxatdan o'tganlar, mashhur kurslar statistikasi (Charts/Grafiklar).
- **User Management:** Mentorlar va o'quvchilarni bloklash, rolni o'zgartirish.
- **Course Moderation:** Yangi qo'shilgan kurslarni tekshirish va ommaga e'lon qilish uchun tasdiqlash.
- **Financial Reports:** To'lovlar tahlili va mentorlarga ulushni to'lab berish hisobotlari.

## 12. Responsive Design Structure

- **Mobile First:** Dizayn birinchi navbatda mobil qurilmalarga moslab chiziladi. 
- Telefonlarda Sidebar menyu "Hamburger" tugmali bottom-sheet tarzida ochiladi.
- Tablet va Desktop ekranlarida Grid (masalan 4 ta ustunli kurslar katalogi) tizimi qo'llaniladi. Tailwind CSS yordamida `sm:`, `md:`, `lg:` breakpoint'lari faol ishlatiladi.

## 13. API Documentation Examples

API hujjatlari Swagger / OpenAPI standarti asosida yoziladi.

**Swagger JSON misoli (Auth Login):**
```json
{
  "/api/v1/auth/login": {
    "post": {
      "summary": "Foydalanuvchi tizimga kirishi",
      "tags": ["Authentication"],
      "requestBody": {
        "required": true,
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "email": { "type": "string", "example": "user@mail.com" },
                "password": { "type": "string", "example": "secret123" }
              }
            }
          }
        }
      },
      "responses": {
        "200": {
          "description": "Muvaffaqiyatli login",
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "access_token": { "type": "string" },
                  "token_type": { "type": "string", "example": "Bearer" }
                }
              }
            }
          }
        },
        "401": { "description": "Email yoki parol noto'g'ri" }
      }
    }
  }
}
```

## 14. Professional Startup-level Recommendations

1. **Video Streaming Optimization:** Videolarni to'g'ridan-to'g'ri MP4 formatida bermasdan, HLS (HTTP Live Streaming) formatiga o'g'irish (masalan Cloudinary yoki FFmpeg orqali). Bu o'quvchining internet tezligiga qarab video sifatini avtomat o'zgartirish (360p, 720p, 1080p) imkonini beradi va o'g'irlashdan himoyalaydi.
2. **Caching Strategy:** Ko'p so'raladigan ma'lumotlarni (masalan: bosh sahifadagi ommabop kurslar) Redis'da saqlash, bazaga ortiqcha so'rovlar tushishini oldini oladi.
3. **Asynchronous Processing:** Email yuborish, videoni qayta ishlash kabi vaqt oladigan ishlarni darhol bajarish o'rniga navbatga (Queue/RabbitMQ) qo'yish kerak. Bu foydalanuvchiga kutib qolish hissiyotsiz tezkor javob berishni ta'minlaydi.
4. **Gamification:** O'quvchilarni jalb qilish uchun ball tizimi (XP), reytinglar (Leaderboard) va kichik muvaffaqiyat belgilari (Badges) joriy etish platformani yana-da qiziqarli qiladi.
