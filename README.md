# AZCHAM — Macarıstanda Azərbaycan Ticarət Palatası

**AZCHAM** layihəsi tam dinamik ictimai informasiya saytı, onlayn üzvlük müraciət və elektron təsdiq sistemi, **5 funksional modullu Üzv Portalı (Member Portal)** və **Admin İdarəetmə Panelindən (Secretariat Console)** ibarət tam funksional veb platformadır.

---

## 1. Texnologiyalar

| Qat | Texnologiya | Port |
| :--- | :--- | :--- |
| **Frontend** | Next.js 15 (App Router, TypeScript, Turbopack) | `3000` |
| **Backend** | C# / .NET 8 (ASP.NET Core Web API, Entity Framework Core) | `4000` |
| **Verilənlər Bazası** | PostgreSQL 17 (`Npgsql.EntityFrameworkCore.PostgreSQL`) | `5432` |

---

## 2. Qovluq Strukturu

```text
azchamber/
├── front/                     # Next.js 15 Frontend (http://localhost:3000)
│   ├── next.config.ts         # /api/* sorğularını avtomatik localhost:4000-ə yönləndirir
│   ├── public/                # Loqolar (brand/, logos/), PDF sənədlər (documents/), lokal fonts/, og-image.png
│   └── src/
│       ├── middleware.ts      # /portal/* və /admin/* səhifələri üçün giriş (cookie) qoruması
│       ├── app/               # App Router marşrutları (ictimai, /portal/*, /admin/*, /set-password)
│       ├── api/               # Backend ilə əlaqə funksiyaları (auth, forms, portal, admin, public)
│       ├── components/        # Ortaq UI komponentləri (Header, Footer, GalleryLightbox, Blocks, Share və s.)
│       ├── data/              # Şəkillər, ölkələr, FAQ səhifə açarları və fallback məlumatlar
│       ├── features/          # Üzv Portalı, Admin Paneli və şifrə yaratma ekranları
│       ├── layouts/           # PublicLayout, PortalLayout, AdminLayout, PageLayout
│       ├── styles/            # theme.css, base.css, fonts.css, dashboard.css
│       ├── utils/             # Google Maps link/embed helper-i (maps.ts) və zəngin mətn helper-i (richBody.ts)
│       └── views/             # İctimai səhifə görünüş komponentləri
│
└── back/                      # C# .NET 8 Backend API (http://localhost:4000)
    ├── Program.cs             # Server, CORS, Cookie JWT, Rate Limiting, Swagger
    ├── appsettings.json       # Ümumi ayarlar və SMTP şablonu (şifrəsiz)
    ├── appsettings.Development.json  # Lokal PostgreSQL, JWT və SMTP ayarları (git-ə düşmür)
    ├── Config/                # JwtSettings və SmtpSettings sinifləri
    ├── Data/                  # AppDbContext, DbSeeder (cədvəl miqrasiyası + ilkin seed) və FaqConstants
    ├── Models/                # EF Core modelləri (User, Company, FormSubmission, MemberTender, MemberOffer və s.)
    ├── DTOs/                  # API Request / Response DTO-ları
    ├── Services/              # TokenService, FileStorageService, EmailService, ContentService
    ├── Middlewares/           # GlobalExceptionMiddleware (vahid JSON xəta cavabları)
    ├── Controllers/           # Health, Auth, Forms, Portal, Admin, Public API-ləri
    ├── Tests/                 # 16 xUnit avtomatik API inteqrasiya testi
    └── uploads/               # Yüklənən fayllar, şəkillər, PDF-lər və dev e-poçt qutusu (outbox/)
```

---

## 3. Tələb Olunan Proqramlar

1. **Node.js** (v20 və ya yuxarı)
2. **.NET 8 SDK (x64)** — [Yüklə](https://dotnet.microsoft.com/download/dotnet/8.0)
3. **PostgreSQL 16 / 17** — [Yüklə](https://www.postgresql.org/download/windows/) (`5432` portunda işləməlidir)

---

## 4. Layihəni İşə Salmaq (Addım-addım)

### Addım 1 — PostgreSQL Bazasını Hazırlayın
PostgreSQL servisinin işlədiyindən əmin olun və `azchamber_db` adlı baza yaradın (`pgAdmin` və ya `psql` ilə):
```sql
CREATE DATABASE azchamber_db;
```

Sonra `back/appsettings.Development.json` faylını yaradıb PostgreSQL şifrənizi və istəyə bağlı SMTP ayarlarını yazın:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=azchamber_db;Username=postgres;Password=SIZIN_POSTGRES_SIFRENIZ"
  },
  "Jwt": {
    "Secret": "azchamber_super_secret_jwt_key_2026_safe_and_secure",
    "Issuer": "azchamber",
    "Audience": "azchamber-client",
    "ExpiresDays": 7
  },
  "CorsOrigins": [
    "http://localhost:3000",
    "http://localhost:5173"
  ],
  "Smtp": {
    "Host": "",
    "Port": 587,
    "EnableSsl": true,
    "Username": "",
    "Password": "",
    "FromEmail": "no-reply@azchamber.hu",
    "FromName": "AZCHAM Secretariat",
    "FrontendBaseUrl": "http://localhost:3000"
  }
}
```
> **Qeyd:** `Smtp.Host` boş olduqda yerli Development mühitində göndərilən bütün e-poçtlar (üzv şifrə yaratma linkləri, sektor tender bildirişləri və admin sorğu xəbərdarlıqları) avtomatik `back/uploads/outbox/` qovluğuna `.html` faylı kimi yazılır. Real SMTP məlumatları daxil edildikdə birbaşa e-poçtla göndərilir.

### Addım 2 — Backend-i (`.NET 8`) İşə Salın (1-ci Terminal)
> Server ilk dəfə açıldıqda PostgreSQL-də bütün cədvəlləri/sütunları **avtomatik yaradacaq** və varsayılan Admin hesabını + ilkin ictimai məlumatları (FAQ, Sənədlər, Üzvlük planları, Xidmətlər, Xəbərlər, Tədbirlər, Qalereya, Əlaqə ayarları) əlavə edəcək.

```cmd
cd back
dotnet watch run
```
*(Əgər `dotnet` əmri köhnə versiyanı göstərirsə, tam yolu yazın: `"C:\Program Files\dotnet\dotnet.exe" watch run`)*

Backend işə düşdükdə:
* **API ünvanı:** `http://localhost:4000/api/v1`
* **Baza statusu:** `http://localhost:4000/api/v1/health`
* **Swagger (API sənədləri):** `http://localhost:4000/swagger`

### Addım 3 — Frontend-i (`Next.js`) İşə Salın (2-ci Terminal)
```cmd
cd front
npm install
npm run dev
```

Sayt **`http://localhost:3000`** ünvanında açılacaq.

---

## 5. Əsas Funksionallıq və Səhifələr

### İctimai Sayt (Tam Dinamik — Admin / Üzv Panelindən İdarə Olunur)
| Səhifə | Ünvan | Funksionallıq |
| :--- | :--- | :--- |
| **Ana səhifə** | `/` | Dinamik Partnyor loqoları, qarşıdan gələn Tədbirlər və Qalereya bölmələri |
| **Haqqımızda** | `/about` | Dinamik *"Reports and policies"* PDF sənədləri (Footer-də seçilmiş sənədlər görünür) |
| **Üzvlük** | `/membership` | Dinamik *"Membership categories"* planları + Üzvlüyə müraciət axını |
| **Üzvlər** | `/members` | Admin tərəfindən təsdiqlənmiş dinamik şirkətlər kataloqu |
| **Xidmətlər** | `/services` | Dinamik *"Service directory"* siyahısı |
| **Xəbərlər** | `/insights`, `/insights/[slug]` | Admin və Üzvlərin paylaşdığı dinamik xəbərlər (müəllif şirkət nişanı ilə) |
| **Tədbirlər** | `/events`, `/events/[slug]` | Dinamik tədbirlər təqvimi, `.ics` yükləmə və şirkət ev sahibliyi nişanı |
| **Qalereya** | `/gallery` | Dinamik fotoqalereya və Lightbox baxışı |
| **Əlaqə** | `/contact` | Dinamik əlaqə məlumatları, Google Maps inteqrasiyası və əlaqə formu |
| **Üzvlük Müraciəti** | `/apply` | 6 addımlı müraciət + fayl yükləmə → Admin təsdiqi → e-poçtla `/set-password` → `/member-portal` |

* **Səhifə üzrə dinamik FAQ:** Bütün əsas bölmələrin (`/services`, `/membership`, `/apply`, `/trade`, `/invest`, `/doing-business` və s.) aşağısındakı FAQ sualları `/admin/faqs` bölməsindən səhifə açarına görə idarə olunur.

### Üzv Portalı (`/portal/*` — Daxil Olmuş Üzvlər Üçün)
| Bölmə | Ünvan | İmkanlar |
| :--- | :--- | :--- |
| **Dashboard** | `/portal` | Üzv statistikaları və bütün modullara sürətli keçidlər |
| **Şirkət Profili** | `/portal/company` | Şirkət məlumatlarının və sektorun redaktəsi |
| **Xəbər Paylaşımı** | `/portal/insights` | Xəbər əlavə etmə/redaktə/silmə (dərhal `/insights`-da şirkət adı ilə yayımlanır) |
| **Tender & Tərəfdaş Axtarışı** | `/portal/tenders` | Tender/RFP elanı yaratma; seçilmiş sektorlardakı aktiv üzvlərə toplu e-poçt bildirişi |
| **Tədbir Promote** | `/portal/events` | Şirkət tədbirlərinin tanıtımı (dərhal `/events`-də görünür) |
| **Eksklüziv Kampaniyalar** | `/portal/offers` | Yalnız üzvlərə özəl məhsul/xidmət endirimləri və promo kodlar |
| **Adminə Sorğular** | `/portal/inquiries` | AZCHAM Admininə fayllı sorğu göndərmək və admin cavablarını (`AdminNote`) izləmək |
| **Üzv Kataloqu & Ayarlar** | `/portal/directory`, `/portal/settings` | Təsdiqli üzv şirkətlər siyahısı və hesab parolunun dəyişdirilməsi |

### Admin İdarəetmə Paneli (`/admin/login` və `/admin/*`)
* **Müraciətlər (`/admin/submissions`):** Əlaqə, Xidmət, Üzvlük (`/apply` təsdiqi və parol linki göndərilməsi) və Üzv Sorğularının (`MEMBER_INQUIRY`) cavablandırılması.
* **Kontent və Üzv Moderasiyası:** `/admin/members`, `/admin/member-activity` (Üzv Tenderləri və Kampaniyaları), `/admin/membership-plans`, `/admin/services`, `/admin/insights`, `/admin/events`, `/admin/gallery`, `/admin/faqs`, `/admin/documents`, `/admin/partners`, `/admin/contact`, `/admin/newsletter`.

**Varsayılan Admin Hesabı:**
* **Email:** `admin@azchamber.az`
* **Şifrə:** `Admin12345!`
*(Production mühitində `SEED_ADMIN_EMAIL` və `SEED_ADMIN_PASSWORD` environment dəyişənləri ilə dəyişin.)*

---

## 6. Test və Production Build Əmrləri

* **Backend testlərini işlətmək (16/16 `.NET` xUnit inteqrasiya testi):**
  ```cmd
  cd back\Tests
  "C:\Program Files\dotnet\dotnet.exe" test -c Release
  ```
* **Frontend TypeScript yoxlaması və Production Build:**
  ```cmd
  cd front
  npm run typecheck
  npm run build
  npm run start
  ```

---

## 7. Tez-tez Rast Gəlinən Məsələlər

1. **`dotnet watch run` işləyəndə "compatible .NET SDK is not installed" xətası çıxırsa:**
   * Windows System `Path`-da `C:\Program Files (x86)\dotnet\` sətiri `C:\Program Files\dotnet\` sətirindən əvvəl gəlir.
   * Ya `C:\Program Files\dotnet\` sətrini *Environment Variables → System Path* bölməsində yuxarı qaldırın, ya da əmri `"C:\Program Files\dotnet\dotnet.exe" watch run` kimi yazın.
2. **Dev rejimində ilk səhifə açılışı biraz gecikirsə:**
   * `npm run dev` ilk klikləmədə səhifəni həmin anda compile edir (sonrakı açılışlar sürətlidir). Real sürəti yoxlamaq üçün `npm run build` sonrası `npm run start` istifadə edin.
