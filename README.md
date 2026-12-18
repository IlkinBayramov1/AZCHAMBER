# AZCHAM — Macarıstanda Azərbaycan Ticarət Palatası

**AZCHAM** layihəsi ictimai informasiya saytı, onlayn üzvlük müraciət sistemi, **Üzv Portalı (Member Portal)** və **Admin İdarəetmə Panelindən (Secretariat Console)** ibarət tam funksional veb platformadır.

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
│   ├── public/                # Loqolar (brand/, logos/), PDF sənədlər (documents/), og-image.png
│   └── src/
│       ├── middleware.ts      # /portal/* və /admin/* səhifələri üçün giriş (cookie) qoruması
│       ├── app/               # Səhifə marşrutları (App Router), layout-lar və AuthProvider
│       ├── api/               # Backend ilə əlaqə funksiyaları (auth, forms, portal, admin, public)
│       ├── components/        # Ortaq UI komponentləri (Header, Footer, HomeHero, Blocks və s.)
│       ├── data/              # Tədbirlər, məqalələr, üzv şirkətlər, ölkələr, şəkillər
│       ├── features/          # Üzv Portalı və Admin Panel ekranları
│       ├── layouts/           # PublicLayout, PortalLayout, AdminLayout, PageLayout
│       ├── styles/            # theme.css (rənglər/şriftlər), base.css, dashboard.css
│       └── views/             # Səhifə görünüş komponentləri
│
└── back/                      # C# .NET 8 Backend API (http://localhost:4000)
    ├── Program.cs             # Server, CORS, Cookie JWT, Rate Limiting, Swagger
    ├── appsettings.json       # Ümumi ayarlar (şifrəsiz şablon)
    ├── appsettings.Development.json  # Lokal PostgreSQL və JWT ayarları (git-ə düşmür)
    ├── Config/                # JWT ayar sinfi
    ├── Data/                  # AppDbContext (cədvəllər) və DbSeeder (varsayılan Admin)
    ├── Models/                # Verilənlər bazası modelləri (User, Company, FormSubmission, Event, NewsletterSubscriber)
    ├── DTOs/                  # API Request / Response modelləri
    ├── Services/              # TokenService (azc_token cookie) və FileStorageService (fayl yükləmə)
    ├── Middlewares/           # GlobalExceptionMiddleware (vahid xəta cavabları)
    ├── Controllers/           # Health, Auth, Forms, Portal, Admin, Public API-ləri
    ├── Tests/                 # xUnit avtomatik API testləri
    └── uploads/               # Formalardan yüklənən fayllar
```

---

## 3. Tələb Olunan Proqramlar

1. **Node.js** (v20 və ya yuxarı)
2. **.NET 8 SDK (x64)** — [Yüklə](https://dotnet.microsoft.com/download/dotnet/8.0)
3. **PostgreSQL 16 / 17** — [Yüklə](https://www.postgresql.org/download/windows/) (`5432` portunda işləməlidir)

---

## 4. Layihəni İşə Salmaq (Addım-addım)

### Addım 1 — PostgreSQL Bazasını Hazırlayın
PostgreSQL servisinin işlədiyindən əmin olun və `azchamber_db` adlı baza yaradın (pgAdmin və ya `psql` ilə):
```sql
CREATE DATABASE azchamber_db;
```

Sonra `back/appsettings.Development.json` faylında PostgreSQL şifrənizin düzgün yazıldığını yoxlayın:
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
  ]
}
```

### Addım 2 — Backend-i (`.NET 8`) İşə Salın (1-ci Terminal)
> Server ilk dəfə açılanda bütün cədvəlləri PostgreSQL-də **avtomatik yaradacaq** və varsayılan Admin hesabını əlavə edəcək.

```cmd
cd back
dotnet watch run
```
*(Əgər `dotnet` əmri köhnə versiyanı göstərirsə, tam yolu yazın: `"C:\Program Files\dotnet\dotnet.exe" watch run`)*

Backend işə düşdükdə:
* **API ünvanı:** `http://localhost:4000/api/v1`
* **Baza statusu:** `http://localhost:4000/api/v1/health`
* **Swagger (API test səhifəsi):** `http://localhost:4000/swagger`

### Addım 3 — Frontend-i (`Next.js`) İşə Salın (2-ci Terminal)
```cmd
cd front
npm install
npm run dev
```
*(Əgər paketlər artıq quraşdırılıbsa, birbaşa `npm run dev` kifayətdir.)*

Sayt **`http://localhost:3000`** ünvanında açılacaq.

---

## 5. Əsas Səhifələr və Giriş Məlumatları

| Bölmə | Ünvan | Qeyd |
| :--- | :--- | :--- |
| **Ana səhifə** | `http://localhost:3000/` | İctimai sayt |
| **Üzvlük müraciəti** | `http://localhost:3000/apply` | 6 addımlı müraciət (fayl yükləmə ilə) |
| **Üzv Qeydiyyatı** | `http://localhost:3000/register` | Yeni üzv hesabı yaratmaq |
| **Üzv Girişi** | `http://localhost:3000/member-portal` | Girişdən sonra `/portal`-a yönləndirir |
| **Üzv Portalı** | `http://localhost:3000/portal` | Dashboard, Şirkət Profili, Üzv Kataloqu, Ayarlar |
| **Admin Girişi** | `http://localhost:3000/admin/login` | Gizli/ayrı idarəçi girişi |
| **Admin Paneli** | `http://localhost:3000/admin` | Müraciətlər, Şirkətlər, Tədbirlər, Bülleten |

**Varsayılan Admin Hesabı:**
* **Email:** `admin@azchamber.az`
* **Şifrə:** `Admin12345!`
*(Production mühitində `SEED_ADMIN_EMAIL` və `SEED_ADMIN_PASSWORD` environment dəyişənləri ilə dəyişin.)*

---

## 6. Test və Production Build Əmrləri

* **Backend testlərini işlətmək (`.NET` xUnit):**
  ```cmd
  cd back\Tests
  "C:\Program Files\dotnet\dotnet.exe" test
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
