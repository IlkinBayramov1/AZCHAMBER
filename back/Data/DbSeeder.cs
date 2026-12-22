using AzChamber.Api.DTOs;
using AzChamber.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AzChamber.Api.Data;

public static class DbSeeder
{
    private static readonly (string PageKey, string Question, string Answer)[] InitialFaqs =
    [
        ("home", "What is AZCHAM?", "AZCHAM, the Azerbaijan Chamber of Commerce in Hungary, is an independent, non-profit business association registered in Hungary with an office in Budapest. It works on trade and investment between Hungary and Azerbaijan in both directions."),
        ("home", "Is AZCHAM a government body?", "No. AZCHAM is a private membership association. It is not affiliated with the Hungarian Chamber of Commerce and Industry, the Azerbaijan Chamber of Commerce and Industry, either embassy or any state institution. We can refer members to official bodies such as HIPA, HEPA or AZPROMO."),
        ("home", "Who can become a member?", "Hungarian and Azerbaijani companies of any size, companies from other countries active in this corridor, individual professionals, and institutions such as associations and universities. Each category has its own benefits."),
        ("home", "Can companies from other countries join?", "Yes. International membership is for companies outside Hungary and Azerbaijan that trade, invest or plan to work between the two countries."),
        ("home", "Are services included in membership?", "The member directory, networking and many events are included. Services such as market briefings or matchmaking programmes are quoted separately, usually at member rates."),
        ("home", "Which languages do you work in?", "English, Hungarian and Azerbaijani. Ask us about the language of a particular event, and we can help members find interpreters for meetings."),

        ("about", "What is AZCHAM?", "The Azerbaijan Chamber of Commerce in Hungary: an independent, non-profit business association based in Budapest that supports trade and investment between Hungary and Azerbaijan in both directions."),
        ("about", "Is AZCHAM a government body?", "No. It is a private association registered in Hungary. It is not affiliated with MKIK, the Azerbaijan Chamber of Commerce and Industry, either embassy or any state institution."),
        ("about", "Who can become a member?", "Hungarian and Azerbaijani companies, companies from other countries active between the two, individual professionals and institutions such as universities and associations."),
        ("about", "How does membership work?", "You apply online. We review and verify the application. Approved applicants sign a membership agreement, pay the fee and get access to the Member Portal."),
        ("about", "Are services paid?", "Some services are included in membership. Others, such as organising a programme of meetings, are quoted separately."),
        ("about", "Can my organisation become a partner?", "Yes. Associations, universities and companies can propose a partnership through the Partnerships page."),

        ("membership", "How long does approval take?", "The timeline will be confirmed at launch. We review complete applications as quickly as we can and tell you at each step where things stand."),
        ("membership", "Can an Azerbaijani company join without a Hungarian entity?", "Yes. Companies registered in Azerbaijan or elsewhere can join without a company in Hungary."),
        ("membership", "Can several employees use one membership?", "Company memberships allow several users in the Member Portal. The number depends on the category."),
        ("membership", "Can my application be rejected?", "Yes, for example if we cannot verify the information or the applicant does not meet the code of conduct. We will tell you the reason."),
        ("membership", "How are fees set?", "The Board sets the fees, in EUR or HUF, and publishes them in the Membership Fee Policy. They are not yet announced."),
        ("membership", "How long does membership last?", "Membership runs for twelve months from activation and is renewed annually."),
        ("membership", "How does renewal work?", "We send reminders by email and in the Member Portal before expiry. You can choose automatic or manual renewal in the Billing section."),
        ("membership", "Can I change category later?", "Yes. You can move to a higher category at any time from the Billing section of the Member Portal."),

        ("services", "Do I need to be a member to use services?", "No. Services are open to members and non-members. Members pay member rates and their requests are handled first."),
        ("services", "How is pricing determined?", "Each request receives its own quotation based on scope, effort and timing. Fees are to be announced."),
        ("services", "Does AZCHAM register companies?", "No. We explain the general steps and refer you to licensed lawyers and accountants in Hungary or Azerbaijan who carry out the registration."),
        ("services", "Can AZCHAM get me a visa?", "No. We can issue an invitation letter for our own events and trade missions. The visa itself is decided by the consular authorities of the country you are travelling to."),
        ("services", "Can you guarantee a partner or investor?", "No. We find and introduce suitable companies. Whether a deal follows depends on the parties."),
        ("services", "Is my information confidential?", "Yes. We handle what you tell us confidentially and in line with our Privacy Policy."),

        ("trade", "Can AZCHAM clear my goods through customs?", "No. Customs clearance in Hungary or Azerbaijan is done by licensed customs brokers. We give general guidance and refer you to brokers we know."),
        ("trade", "How are opportunity listings checked?", "Our team checks the company and the content of each listing before it is published."),
        ("trade", "Can non-members post opportunities?", "Posting is planned mainly for members. Non-members may be able to post for a fee, to be announced."),
        ("trade", "Do you issue Certificates of Origin?", "No. AZCHAM is a private association and does not issue them. We can tell you which authority issues them in Hungary or Azerbaijan."),

        ("invest", "Does AZCHAM invest itself?", "No. AZCHAM gives information and makes introductions. It does not invest or manage funds."),
        ("invest", "Are projects checked?", "We look at projects before we pass them on, but this is not due diligence. Investors should still have their own advisers check every project."),
        ("invest", "Do you charge investors?", "Fees for members and non-members are to be announced. Ask us about your case."),
        ("invest", "Can foreign investors own companies in Azerbaijan?", "Generally yes, but some sectors have their own rules. Confirm your case with a qualified lawyer in Azerbaijan."),
        ("invest", "I am an Azerbaijani investor. Can you help me in Hungary?", "Yes. We give general information about Hungary, introduce you to Hungarian companies and advisers, and refer you to HIPA for official investment information. A company in Hungary can sell across the EU single market."),
        ("invest", "What does a project profile contain?", "A project profile gives the project name, sector and location, a description, the estimated investment and model, its stage (concept, feasibility, permitting, construction or operation), a contact person and supporting documents."),

        ("doing-business", "Can a foreigner own 100% of a company?", "In most sectors, yes. Some regulated activities have their own rules, so check with a lawyer."),
        ("doing-business", "How long does registration take?", "Registering a commercial entity is fairly quick, especially online. The total setup time depends on documents, banking and licences."),
        ("doing-business", "Do I need a local director?", "It depends on the structure and the activity. A lawyer can confirm this for your case."),
        ("doing-business", "Which language are documents filed in?", "Official filings are in Azerbaijani. Foreign documents usually need an apostille or legalisation and a certified translation."),
        ("doing-business", "We are an Azerbaijani company. Can you help us set up in Hungary?", "We can explain the general steps, introduce you to Hungarian lawyers, accountants and possible partners, and point you to HIPA and HEPA for official information. A Hungarian lawyer must handle the company registration itself."),
        ("doing-business", "Can AZCHAM register my company?", "No. We refer you to licensed professionals who do the registration, in Azerbaijan or in Hungary."),

        ("partnerships", "Is there a fee to become a partner?", "Institutional partnerships are expected to have no fee. Terms for corporate partnership and sponsorship are to be announced."),
        ("partnerships", "Can an organisation outside Hungary and Azerbaijan become a partner?", "Yes. Chambers, associations and companies from other countries can propose cooperation if it helps business between Hungary and Azerbaijan."),
        ("partnerships", "How long does it take?", "It depends on the type of agreement. A simple MoU usually takes less time than a detailed programme."),

        ("sectors", "Where does sector data come from?", "From official sources such as the Hungarian Central Statistical Office and the State Statistics Committee of Azerbaijan, always with source and date."),
        ("sectors", "Can my company be listed on a sector page?", "Member companies can appear on sector pages. Listing criteria will be published."),
        ("sectors", "Can I join a sector committee?", "Yes. Members will be able to join committees once they are formed, according to their membership category."),

        ("resources", "How do I get members-only documents?", "Log in to the Member Portal. Members-only documents are marked in the library."),
        ("resources", "How often are guides updated?", "We review guides regularly, and each shows the date it was last updated."),
        ("resources", "Are the guides legal advice?", "No. They give general information. For your own case, ask a licensed adviser in the country concerned."),

        ("country-network", "Where is AZCHAM's office?", "In Budapest. The address will be published on the Contact page."),
        ("country-network", "Is there an office in Baku?", "Not yet. A contact point in Baku is planned. Until it opens, the Budapest office supports members in both countries."),
        ("country-network", "Can my organisation host a contact point?", "Yes. Write to us through the Contact page. We look for organisations with good local business contacts and experience with Hungary and Azerbaijan."),
    ];

    private static readonly (string Title, string Category, string StaticUrl, bool ShowInFooter)[] InitialDocuments =
    [
        ("Annual Activity Report", "Report", "/documents/annual-activity-report.pdf", false),
        ("Financial Report", "Report", "/documents/financial-report.pdf", false),
        ("Membership Report", "Report", "/documents/membership-report.pdf", false),
        ("Business Environment Report", "Report", "/documents/business-environment-report.pdf", false),
        ("Strategic Development Report", "Report", "/documents/strategic-development-report.pdf", false),
        ("Charter & Articles of Association", "Governance", "/documents/charter-articles-of-association.pdf", false),
        ("Code of Conduct", "Governance", "/documents/code-of-conduct.pdf", false),
        ("Conflict of Interest Policy", "Policy", "/documents/conflict-of-interest-policy.pdf", false),
        ("Privacy Policy", "Policy", "/documents/privacy-policy.pdf", true),
        ("Complaints and Dispute Resolution Policy", "Policy", "/documents/complaints-dispute-resolution-policy.pdf", false),
        ("Membership Fee Policy", "Policy", "/documents/membership-fee-policy.pdf", false),
        ("Terms of Use", "Policy", "/documents/terms-of-use.pdf", true),
        ("Membership Terms", "Policy", "/documents/membership-terms.pdf", true),
        ("Accessibility Statement", "Policy", "/documents/accessibility-statement.pdf", true),
    ];

    public static async Task SeedAsync(IServiceProvider services, IConfiguration config)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        if (db.Database.IsRelational())
        {
            await db.Database.EnsureCreatedAsync();

            // Ensure FaqItems table exists on databases created before FaqItem was added
            await db.Database.ExecuteSqlRawAsync("""
                CREATE TABLE IF NOT EXISTS "FaqItems" (
                    "Id" text NOT NULL,
                    "PageKey" character varying(64) NOT NULL,
                    "Question" character varying(500) NOT NULL,
                    "Answer" character varying(4000) NOT NULL,
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_FaqItems" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_FaqItems_PageKey_SortOrder" ON "FaqItems" ("PageKey", "SortOrder");

                CREATE TABLE IF NOT EXISTS "PolicyDocuments" (
                    "Id" text NOT NULL,
                    "Title" character varying(200) NOT NULL,
                    "Category" character varying(64) NOT NULL,
                    "FilePath" character varying(260),
                    "StaticUrl" character varying(260),
                    "FileSizeBytes" bigint NOT NULL DEFAULT 0,
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_PolicyDocuments" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_PolicyDocuments_SortOrder_CreatedAt" ON "PolicyDocuments" ("SortOrder", "CreatedAt");

                CREATE TABLE IF NOT EXISTS "Partners" (
                    "Id" text NOT NULL,
                    "Name" character varying(200) NOT NULL,
                    "Category" character varying(80) NOT NULL,
                    "Country" character varying(80) NOT NULL,
                    "AgreementType" character varying(80),
                    "SignedDate" timestamp with time zone,
                    "Website" character varying(255),
                    "Description" character varying(600),
                    "LogoPath" character varying(260),
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_Partners" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_Partners_SortOrder_Name" ON "Partners" ("SortOrder", "Name");

                CREATE TABLE IF NOT EXISTS "MembershipPlans" (
                    "Id" text NOT NULL,
                    "Name" character varying(80) NOT NULL,
                    "Tag" character varying(120) NOT NULL,
                    "Audience" character varying(500) NOT NULL,
                    "Benefits" text[] NOT NULL,
                    "PriceLabel" character varying(80),
                    "IconName" character varying(40) NOT NULL,
                    "Featured" boolean NOT NULL DEFAULT FALSE,
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_MembershipPlans" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_MembershipPlans_SortOrder_CreatedAt" ON "MembershipPlans" ("SortOrder", "CreatedAt");

                ALTER TABLE "Companies" ALTER COLUMN "UserId" DROP NOT NULL;
                ALTER TABLE "Companies" ADD COLUMN IF NOT EXISTS "City" character varying(100);
                ALTER TABLE "Companies" ADD COLUMN IF NOT EXISTS "LogoPath" character varying(260);
                ALTER TABLE "Companies" ADD COLUMN IF NOT EXISTS "StaticLogoUrl" character varying(260);
                ALTER TABLE "Companies" ADD COLUMN IF NOT EXISTS "MemberSince" integer NOT NULL DEFAULT 2026;
                ALTER TABLE "Companies" ADD COLUMN IF NOT EXISTS "Published" boolean NOT NULL DEFAULT TRUE;

                CREATE TABLE IF NOT EXISTS "ServiceItems" (
                    "Id" text NOT NULL,
                    "Label" character varying(120) NOT NULL,
                    "Title" character varying(200) NOT NULL,
                    "Tag" character varying(80),
                    "Description" character varying(2000) NOT NULL,
                    "Points" text[] NOT NULL,
                    "CtaLabel" character varying(80),
                    "CtaHref" character varying(255),
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_ServiceItems" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_ServiceItems_SortOrder_CreatedAt" ON "ServiceItems" ("SortOrder", "CreatedAt");

                CREATE TABLE IF NOT EXISTS "InsightArticles" (
                    "Id" text NOT NULL,
                    "Slug" character varying(200) NOT NULL,
                    "Title" character varying(240) NOT NULL,
                    "Category" character varying(40) NOT NULL,
                    "PublishedDate" timestamp with time zone NOT NULL,
                    "ImageKey" character varying(40) NOT NULL,
                    "CoverImagePath" character varying(260),
                    "BodyJson" jsonb NOT NULL,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_InsightArticles" PRIMARY KEY ("Id")
                );
                CREATE UNIQUE INDEX IF NOT EXISTS "IX_InsightArticles_Slug" ON "InsightArticles" ("Slug");
                CREATE INDEX IF NOT EXISTS "IX_InsightArticles_PublishedDate_CreatedAt" ON "InsightArticles" ("PublishedDate", "CreatedAt");

                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "Slug" character varying(200) NOT NULL DEFAULT '';
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "EndDate" timestamp with time zone;
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "TimeRange" character varying(40) NOT NULL DEFAULT '10:00–12:00';
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "City" character varying(100) NOT NULL DEFAULT 'Budapest';
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "Venue" character varying(200);
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "ImageKey" character varying(40) NOT NULL DEFAULT 'conference';
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "CoverImagePath" character varying(260);
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "BodyJson" jsonb NOT NULL DEFAULT '[]'::jsonb;
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "UpdatedAt" timestamp with time zone NOT NULL DEFAULT NOW();

                UPDATE "Events"
                SET "Slug" = COALESCE(NULLIF(TRIM(BOTH '-' FROM LOWER(REGEXP_REPLACE("Title", '[^a-zA-Z0-9]+', '-', 'g'))), ''), 'event') || '-' || LEFT("Id", 8),
                    "City" = COALESCE(NULLIF(TRIM("Location"), ''), 'Budapest'),
                    "BodyJson" = CASE WHEN NULLIF(TRIM("Summary"), '') IS NOT NULL THEN jsonb_build_array("Summary") ELSE '[]'::jsonb END,
                    "EventDate" = COALESCE("EventDate", "CreatedAt")
                WHERE "Slug" = '';

                CREATE UNIQUE INDEX IF NOT EXISTS "IX_Events_Slug" ON "Events" ("Slug");
                CREATE INDEX IF NOT EXISTS "IX_Events_EventDate_CreatedAt" ON "Events" ("EventDate", "CreatedAt");

                CREATE TABLE IF NOT EXISTS "GalleryItems" (
                    "Id" text NOT NULL,
                    "Title" character varying(200) NOT NULL,
                    "Category" character varying(60) NOT NULL,
                    "Caption" character varying(600),
                    "Location" character varying(120),
                    "TakenDate" timestamp with time zone NOT NULL,
                    "ImageKey" character varying(40) NOT NULL,
                    "ImagePath" character varying(260),
                    "SortOrder" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_GalleryItems" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_GalleryItems_SortOrder_TakenDate_CreatedAt" ON "GalleryItems" ("SortOrder", "TakenDate", "CreatedAt");

                CREATE TABLE IF NOT EXISTS "ContactSettings" (
                    "Id" character varying(40) NOT NULL,
                    "LeadText" character varying(600) NOT NULL,
                    "Address" character varying(240) NOT NULL,
                    "Phone" character varying(60),
                    "Email" character varying(160),
                    "WorkingHours" character varying(120) NOT NULL,
                    "Languages" character varying(160) NOT NULL,
                    "MapQuery" character varying(240),
                    "Latitude" double precision,
                    "Longitude" double precision,
                    "MapZoom" integer NOT NULL DEFAULT 16,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_ContactSettings" PRIMARY KEY ("Id")
                );

                ALTER TABLE "FormSubmissions" ADD COLUMN IF NOT EXISTS "AdminNote" character varying(2000);
                ALTER TABLE "FormSubmissions" ADD COLUMN IF NOT EXISTS "UserId" character varying(64);
                CREATE INDEX IF NOT EXISTS "IX_FormSubmissions_UserId" ON "FormSubmissions" ("UserId");

                ALTER TABLE "InsightArticles" ADD COLUMN IF NOT EXISTS "AuthorUserId" character varying(64);
                ALTER TABLE "InsightArticles" ADD COLUMN IF NOT EXISTS "AuthorName" character varying(160);
                CREATE INDEX IF NOT EXISTS "IX_InsightArticles_AuthorUserId" ON "InsightArticles" ("AuthorUserId");

                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "AuthorUserId" character varying(64);
                ALTER TABLE "Events" ADD COLUMN IF NOT EXISTS "AuthorName" character varying(160);
                CREATE INDEX IF NOT EXISTS "IX_Events_AuthorUserId" ON "Events" ("AuthorUserId");

                ALTER TABLE "PolicyDocuments" ADD COLUMN IF NOT EXISTS "ShowInFooter" boolean NOT NULL DEFAULT FALSE;
                ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "PasswordSetupTokenHash" character varying(128);
                ALTER TABLE "Users" ADD COLUMN IF NOT EXISTS "PasswordSetupExpiresAt" timestamp with time zone;
                CREATE INDEX IF NOT EXISTS "IX_Users_PasswordSetupTokenHash" ON "Users" ("PasswordSetupTokenHash");

                CREATE TABLE IF NOT EXISTS "MemberTenders" (
                    "Id" text NOT NULL,
                    "AuthorUserId" character varying(64) NOT NULL,
                    "CompanyId" character varying(64),
                    "CompanyName" character varying(160) NOT NULL,
                    "Title" character varying(200) NOT NULL,
                    "RequestType" character varying(60) NOT NULL,
                    "TargetSectors" text[] NOT NULL DEFAULT ARRAY[]::text[],
                    "Description" character varying(4000) NOT NULL,
                    "BudgetOrScale" character varying(120),
                    "Deadline" timestamp with time zone,
                    "ContactEmail" character varying(160) NOT NULL,
                    "Status" character varying(24) NOT NULL DEFAULT 'OPEN',
                    "NotifiedCount" integer NOT NULL DEFAULT 0,
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_MemberTenders" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_MemberTenders_AuthorUserId" ON "MemberTenders" ("AuthorUserId");
                CREATE INDEX IF NOT EXISTS "IX_MemberTenders_Published_CreatedAt" ON "MemberTenders" ("Published", "CreatedAt");

                CREATE TABLE IF NOT EXISTS "MemberOffers" (
                    "Id" text NOT NULL,
                    "AuthorUserId" character varying(64) NOT NULL,
                    "CompanyId" character varying(64),
                    "CompanyName" character varying(160) NOT NULL,
                    "Title" character varying(200) NOT NULL,
                    "ProductOrService" character varying(160) NOT NULL,
                    "DiscountLabel" character varying(80) NOT NULL,
                    "PromoCode" character varying(60),
                    "Description" character varying(2000) NOT NULL,
                    "ValidUntil" timestamp with time zone,
                    "Website" character varying(255),
                    "ImagePath" character varying(260),
                    "Published" boolean NOT NULL DEFAULT TRUE,
                    "CreatedAt" timestamp with time zone NOT NULL,
                    "UpdatedAt" timestamp with time zone NOT NULL,
                    CONSTRAINT "PK_MemberOffers" PRIMARY KEY ("Id")
                );
                CREATE INDEX IF NOT EXISTS "IX_MemberOffers_AuthorUserId" ON "MemberOffers" ("AuthorUserId");
                CREATE INDEX IF NOT EXISTS "IX_MemberOffers_Published_CreatedAt" ON "MemberOffers" ("Published", "CreatedAt");
                """);
        }

        var email = config["SEED_ADMIN_EMAIL"] ?? "admin@azchamber.az";
        var password = config["SEED_ADMIN_PASSWORD"] ?? "Admin12345!";

        var existing = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
        var hash = BCrypt.Net.BCrypt.HashPassword(password, 12);

        if (existing is null)
        {
            db.Users.Add(new User
            {
                Email = email,
                PasswordHash = hash,
                Role = UserRole.ADMIN,
                Status = UserStatus.ACTIVE,
            });
        }
        else
        {
            existing.PasswordHash = hash;
            existing.Role = UserRole.ADMIN;
            existing.Status = UserStatus.ACTIVE;
            existing.UpdatedAt = DateTime.UtcNow;
        }

        await SeedFaqsAsync(db);
        await SeedPolicyDocumentsAsync(db);
        await SeedMembershipPlansAsync(db);
        await SeedServiceItemsAsync(db);
        await SeedInsightsAsync(db);
        await SeedEventsAsync(db);
        await SeedGalleryAsync(db);
        await SeedContactSettingsAsync(db);
        await db.SaveChangesAsync();
    }

    public static async Task SeedFaqsAsync(AppDbContext db)
    {
        if (await db.FaqItems.AnyAsync()) return;

        var orderByPage = new Dictionary<string, int>();
        foreach (var (pageKey, question, answer) in InitialFaqs)
        {
            var next = orderByPage.GetValueOrDefault(pageKey, 0) + 1;
            orderByPage[pageKey] = next;
            db.FaqItems.Add(new FaqItem
            {
                PageKey = pageKey,
                Question = question,
                Answer = answer,
                SortOrder = next,
                Published = true,
            });
        }
    }

    public static async Task SeedPolicyDocumentsAsync(AppDbContext db)
    {
        if (!await db.PolicyDocuments.AnyAsync())
        {
            var order = 0;
            foreach (var (title, category, staticUrl, showInFooter) in InitialDocuments)
            {
                order++;
                db.PolicyDocuments.Add(new PolicyDocument
                {
                    Title = title,
                    Category = category,
                    StaticUrl = staticUrl,
                    SortOrder = order,
                    Published = true,
                    ShowInFooter = showInFooter,
                });
            }
            return;
        }

        if (!await db.PolicyDocuments.AnyAsync(d => d.ShowInFooter))
        {
            var existingDocs = await db.PolicyDocuments.ToListAsync();
            var nextOrder = existingDocs.Count;
            foreach (var (title, category, staticUrl, showInFooter) in InitialDocuments.Where(x => x.ShowInFooter))
            {
                var match = existingDocs.FirstOrDefault(d =>
                    string.Equals(d.Title, title, StringComparison.OrdinalIgnoreCase)
                    || (!string.IsNullOrWhiteSpace(d.StaticUrl) && string.Equals(d.StaticUrl, staticUrl, StringComparison.OrdinalIgnoreCase)));
                if (match is not null)
                {
                    match.ShowInFooter = true;
                }
                else
                {
                    nextOrder++;
                    db.PolicyDocuments.Add(new PolicyDocument
                    {
                        Title = title,
                        Category = category,
                        StaticUrl = staticUrl,
                        SortOrder = nextOrder,
                        Published = true,
                        ShowInFooter = true,
                    });
                }
            }
        }
    }

    private static readonly (string Name, string Tag, string Audience, string IconName, string[] Benefits)[] InitialMembershipPlans =
    [
        (
            "Individual",
            "Professionals",
            "Entrepreneurs, consultants, interpreters and other professionals working with both countries.",
            "users",
            ["Networking events", "Seminars and briefings", "Member community", "Member newsletter"]
        ),
        (
            "SME",
            "Small and medium-sized companies",
            "Hungarian and Azerbaijani SMEs looking for partners or customers in the other country.",
            "briefcase",
            ["Company profile and directory listing", "B2B introductions", "Networking events", "Information for first-time exporters"]
        ),
        (
            "Corporate",
            "Larger companies",
            "Medium and large companies already active in Hungary or Azerbaijan, or planning to be.",
            "building",
            ["All SME benefits", "Industry committee seats", "Priority introductions", "Places on trade missions"]
        ),
        (
            "International",
            "Third countries",
            "Companies from other countries doing business between Hungary and Azerbaijan, with or without an entity in either.",
            "globe",
            ["Market information on both countries", "Introductions in Hungary and Azerbaijan", "Networking events", "Referrals to service providers"]
        ),
        (
            "Institutional",
            "Organisations",
            "Universities, associations, chambers and other organisations with ties to both countries.",
            "handshake",
            ["Joint events and projects", "Contact with member companies", "Speaking at forums", "Committee participation"]
        ),
    ];

    public static async Task SeedMembershipPlansAsync(AppDbContext db)
    {
        if (await db.MembershipPlans.AnyAsync()) return;

        var order = 0;
        foreach (var (name, tag, audience, iconName, benefits) in InitialMembershipPlans)
        {
            order++;
            db.MembershipPlans.Add(new MembershipPlan
            {
                Name = name,
                Tag = tag,
                Audience = audience,
                IconName = iconName,
                Benefits = benefits.ToList(),
                SortOrder = order,
                Published = true,
            });
        }
    }

    private static readonly (string Label, string Description, string[] Points)[] InitialServices =
    [
        (
            "Market briefings",
            "Short written or spoken briefings on Azerbaijan for Hungarian companies, and on Hungary and the EU market for Azerbaijani companies. We focus on the questions you need answered first.",
            ["Country briefing on Azerbaijan or Hungary", "Sector overview", "Main competitors and price levels", "Rules and permits to check before entry", "Business customs and meeting etiquette", "Sources for further reading"]
        ),
        (
            "Partner search & B2B introductions",
            "We look for suitable companies in the other country, ask whether they are interested and set up meetings. You receive a shortlist, not a list of addresses.",
            ["Distributor and agent search", "Supplier search", "Buyer search", "Joint venture partner search", "Checking the counterpart's interest", "One-to-one meetings in person or online", "Introductions within the member network"]
        ),
        (
            "Trade missions & delegations",
            "Group visits between Budapest and Baku for companies in one or more sectors, with a meetings programme prepared in advance.",
            ["Outgoing missions from Hungary to Azerbaijan", "Incoming delegations from Azerbaijan to Hungary", "Pre-arranged B2B meetings", "Company and site visits", "Briefing before departure", "Follow-up after the mission"]
        ),
        (
            "Event participation",
            "Help to take part in business forums, trade fairs and sector events in Hungary and Azerbaijan, including our own events in Budapest, some in Baku and some online.",
            ["Places at AZCHAM events", "Speaking and panel opportunities", "Trade fair participation in either country", "Meeting arrangements at fairs", "Event information for members"]
        ),
        (
            "Investment enquiries",
            "First orientation for companies considering an investment in Hungary or Azerbaijan. Where official support is relevant, we refer you to HIPA in Hungary or AZPROMO in Azerbaijan.",
            ["Initial information on the investment climate", "Questions to clarify before a site visit", "Introductions to possible local partners", "Site visit programme", "Referral to official investment promotion bodies"]
        ),
        (
            "Company setup referrals",
            "AZCHAM does not register companies. We explain the general steps in Hungary or Azerbaijan and refer you to lawyers and accountants who do the registration.",
            ["Overview of the registration steps", "Referral to registration lawyers", "Referral to accountants", "Information on Azerbaijan's ASAN service centres", "Office space contacts in Budapest or Baku"]
        ),
        (
            "Interpreter & translation referrals",
            "We refer you to interpreters and translators working between Hungarian, Azerbaijani and English, for meetings, documents and visits.",
            ["Meeting and negotiation interpreters", "Document translation", "Certified translation through authorised providers", "Interpreters for missions and site visits"]
        ),
        (
            "Legal & tax adviser referrals",
            "We refer you to licensed lawyers, tax advisers and accountants in Hungary or Azerbaijan. They contract with you directly; AZCHAM does not give legal or tax advice.",
            ["Lawyers for contracts and disputes", "Tax advisers", "Accountants and payroll providers", "Notaries", "Advisers on employment and residence permits"]
        ),
        (
            "Invitation letters for business trips",
            "For an AZCHAM event or trade mission, we can issue an invitation letter confirming your participation. AZCHAM does not issue visas. Visa decisions are made only by the consular authorities of the country concerned.",
            ["Invitation letter for a chamber event", "Invitation letter for a trade mission", "Programme confirmation for the visit", "General information on where to apply for a visa"]
        ),
        (
            "Member promotion",
            "Members can present their company, products and news to the chamber's audience in both countries.",
            ["Member profile in the directory", "Member news in the newsletter", "Member spotlight articles", "Presentation slots at events", "Posts on AZCHAM's social media", "Event sponsorship"]
        ),
    ];

    public static async Task SeedServiceItemsAsync(AppDbContext db)
    {
        if (await db.ServiceItems.AnyAsync()) return;

        var order = 0;
        foreach (var (label, description, points) in InitialServices)
        {
            order++;
            db.ServiceItems.Add(new ServiceItem
            {
                Label = label,
                Title = label,
                Description = description,
                Points = points.ToList(),
                SortOrder = order,
                Published = true,
            });
        }
    }

    private static readonly (string Slug, string Title, string Date, string Category, string ImageKey, object[] Body)[] InitialInsights =
    [
        (
            "az-chamber-opens-membership-applications",
            "AZCHAM opens membership applications",
            "2026-12-08",
            "News",
            "team",
            [
                "AZCHAM has opened applications for all five membership categories: Individual, SME, Corporate, International and Institutional. Companies and professionals in Hungary, Azerbaijan and other countries can apply online and track their application through the Member Portal.",
                "Each application is reviewed by the membership team in Budapest, which checks the company's registration and main details before a decision is made. Approved members receive a directory profile, access to events and introductions to other members.",
                new { img = "meeting", caption = "Applications are reviewed by the membership team." },
                "Companies unsure which category fits them can contact the secretariat in English, Hungarian or Azerbaijani. The team will advise on the right option and the documents needed.",
            ]
        ),
        (
            "middle-corridor-what-it-means-for-exporters",
            "The Middle Corridor: what it means for exporters",
            "2026-11-27",
            "Analysis",
            "ship",
            [
                "The Middle Corridor links Central Asia and the Caspian region with Europe through Azerbaijan, Georgia and Türkiye. For companies trading between Hungary and Azerbaijan it is one of the main overland and sea routes for goods.",
                "For exporters in both countries, the practical questions are reliability, transit time and the number of handovers between rail, ferry and road. Goods entering Hungary also cross the EU customs border, so documents need to be ready before the shipment leaves. Planning the route with an experienced forwarder reduces delays at each border.",
                new { img = "port", caption = "Caspian ports connect rail and ferry services on the route." },
                "AZCHAM can introduce members to logistics companies working on the corridor and point them to guidance on customs procedures in Hungary and Azerbaijan.",
            ]
        ),
        (
            "doing-business-guide-published",
            "New guides to doing business in Azerbaijan and Hungary",
            "2026-11-18",
            "News",
            "boulevard",
            [
                "A new Doing Business section on the AZCHAM website gives companies an overview of both markets. Hungarian companies can read about starting a business in Azerbaijan, and Azerbaijani companies about setting up in Hungary and selling into the EU.",
                "The guides cover company registration, taxation, banking, employment, customs and visas. Each topic is general orientation only. Readers should confirm details with official bodies, such as HIPA in Hungary or AZPROMO in Azerbaijan, or with licensed advisers before acting.",
                new { img = "skyline" },
                "The guides will be updated as rules change. Members can suggest topics they would like to see covered.",
            ]
        ),
        (
            "regions-in-focus-ganja",
            "Regions in focus: Ganja and its business community",
            "2026-11-06",
            "Analysis",
            "industry",
            [
                "Most Hungarian companies that look at Azerbaijan start in Baku. This first article in the Regions in focus series looks at Ganja, Azerbaijan's second-largest city, and what it offers companies looking beyond the capital.",
                "The city and its surroundings combine industry, food processing and farming, which creates demand for machinery, water management, agricultural know-how and logistics services. These are areas where Hungarian suppliers already have experience. Universities in the city supply graduates for local employers.",
                new { img = "factory", caption = "Processing and manufacturing are part of the region's economy." },
                "Future articles in the series will cover other economic regions of Azerbaijan, and Hungarian regions outside Budapest for Azerbaijani investors.",
            ]
        ),
        (
            "business-confidence-survey-launch",
            "Business confidence survey: call for participants",
            "2026-10-22",
            "Research",
            "office",
            [
                "AZCHAM is preparing its first business confidence survey. It will ask member companies how they assess current conditions for doing business between Hungary and Azerbaijan, and what they expect in the coming months.",
                "The survey will take around ten minutes to complete and will be available in English, Hungarian and Azerbaijani. Answers are confidential and results will be published only in aggregate, with the methodology explained alongside them.",
                "Members who would like to take part can register their interest through the Member Portal.",
            ]
        ),
        (
            "agri-food-exports-opportunities",
            "Agri-food trade between Hungary and Azerbaijan: where to start",
            "2026-10-09",
            "Analysis",
            "agriculture",
            [
                "Agriculture and food processing are sectors where both countries have something to offer. Azerbaijani producers grow fruit, hazelnuts, tea and vegetables. Hungarian companies bring experience in seeds, animal breeding, food processing equipment and irrigation.",
                "Buyers in Hungary and the rest of the EU ask for certification, traceability and consistent quality. Azerbaijani producers who prepare these early find it easier to work with EU distributors. Hungarian suppliers entering Azerbaijan need local partners who know the regions and the registration rules for their products.",
                new { img = "wind" },
                "AZCHAM is planning an agri-food matchmaking day in Baku as part of its Budapest–Baku trade mission. Members interested in taking part can contact the secretariat.",
            ]
        ),
        (
            "statement-on-editorial-standards",
            "Our editorial standards",
            "2026-09-30",
            "Press",
            "stage",
            [
                "AZCHAM publishes news, analysis and research for companies working between Hungary and Azerbaijan. Every statistic we publish shows its source and the period it covers.",
                "AZCHAM is an independent business association, not a government body, and its analysis does not speak for either government. Sponsored content is always clearly labelled. Content is reviewed before publication, and corrections are published openly.",
                "Journalists can contact the secretariat in Budapest for statements, interviews and background information.",
            ]
        ),
        (
            "trade-mission-programme-announced",
            "Trade mission programme in preparation",
            "2026-09-15",
            "News",
            "conference",
            [
                "AZCHAM is preparing a programme of trade missions between Budapest and Baku. Hungarian companies will travel to Azerbaijan, and Azerbaijani delegations will be received in Hungary.",
                "Each mission will include a market briefing, company visits and pre-arranged one-to-one meetings, with interpreters where needed. Participating companies will receive a mission report and help with follow-up.",
                new { img = "team" },
                "The mission calendar will be published on the website and in the newsletter as dates are confirmed.",
            ]
        ),
        (
            "logistics-sector-study",
            "Logistics study: scope and approach",
            "2026-08-28",
            "Research",
            "containers",
            [
                "A planned AZCHAM study will look at how goods move between Hungary and Azerbaijan: the main routes, transit times, border procedures and the services companies use along the way.",
                "The study will draw on official sources from both countries, interviews with logistics companies and shippers, and a review of existing research. Every figure will be published with its source and date.",
                "Logistics companies and shippers who would like to contribute can contact the research team through the secretariat.",
            ]
        ),
    ];

    public static async Task SeedInsightsAsync(AppDbContext db)
    {
        if (await db.InsightArticles.AnyAsync()) return;

        foreach (var (slug, title, date, category, imageKey, body) in InitialInsights)
        {
            var publishedDate = DateTime.SpecifyKind(DateTime.Parse(date).Date, DateTimeKind.Utc);
            db.InsightArticles.Add(new InsightArticle
            {
                Slug = slug,
                Title = title,
                Category = category,
                PublishedDate = publishedDate,
                ImageKey = imageKey,
                BodyJson = System.Text.Json.JsonSerializer.Serialize(body),
                Published = true,
            });
        }
    }

    private static readonly (string Slug, string Title, string Date, string? End, string Time, string City, string? Venue, string Type, string ImageKey, object[] Body)[] InitialEvents =
    [
        (
            "members-networking-evening-december",
            "Members' networking evening",
            "2026-12-18",
            null,
            "18:30–21:00",
            "Budapest",
            "Venue to be confirmed",
            "Networking",
            "team",
            [
                "An informal evening in Budapest for members and guests to meet, exchange contacts and hear short presentations from three member companies working between Hungary and Azerbaijan.",
                "The evening is open to members and invited guests. Places are limited, so please register in advance.",
            ]
        ),
        (
            "doing-business-in-azerbaijan-webinar",
            "Doing business in Azerbaijan: online briefing",
            "2027-01-14",
            null,
            "11:00–12:30",
            "Online",
            null,
            "Webinar",
            "boulevard",
            [
                "An online briefing for Hungarian companies considering Azerbaijan. The session covers company registration, taxation, banking in AZN, employment and customs in plain language, and explains where official bodies such as AZPROMO and the ASAN service centres fit in.",
                new { img = "skyline" },
                "The briefing ends with questions from participants. It is general orientation, not legal or tax advice.",
            ]
        ),
        (
            "exporting-to-azerbaijan-workshop",
            "Exporting to Azerbaijan: practical workshop",
            "2027-01-27",
            null,
            "10:00–15:00",
            "Budapest",
            "Venue to be confirmed",
            "Workshop",
            "meeting",
            [
                "A practical workshop for Hungarian producers preparing to sell in Azerbaijan. Sessions cover finding buyers and distributors, export documents, certification, pricing and payment terms.",
                "Participants work through their own products in small groups and leave with a short action plan. An interpreter can be arranged for participants who prefer to work in Hungarian.",
            ]
        ),
        (
            "b2b-matchmaking-day-agri-food",
            "B2B matchmaking day in Baku: agri-food",
            "2027-02-10",
            null,
            "09:30–17:00",
            "Baku",
            "Venue to be confirmed",
            "Matchmaking",
            "agriculture",
            [
                "Pre-arranged one-to-one meetings in Baku between Hungarian agri-food and food processing companies and Azerbaijani buyers, distributors and producers. The day is part of AZCHAM's Budapest–Baku trade mission.",
                "Participants submit a short company profile in advance. The AZCHAM team matches companies, arranges interpreters where needed and shares the meeting schedule before the mission leaves Budapest.",
                new { img = "containers", caption = "Meetings focus on supply, distribution and processing partnerships." },
            ]
        ),
        (
            "investment-roundtable-renewable-energy",
            "Investment roundtable: renewable energy",
            "2027-02-24",
            null,
            "14:00–17:00",
            "Budapest",
            "Venue to be confirmed",
            "Roundtable",
            "wind",
            [
                "A closed-door discussion in Budapest between investors, project owners, engineering firms and professional advisers on solar and wind projects in Azerbaijan and on the planned Black Sea electricity cable linking Azerbaijan, Georgia, Romania and Hungary.",
                "Places are limited to keep the discussion focused. Participation is confirmed by the AZCHAM team after registration.",
            ]
        ),
        (
            "logistics-and-corridors-conference",
            "Middle Corridor logistics conference",
            "2027-03-11",
            null,
            "09:00–17:30",
            "Budapest",
            "Venue to be confirmed",
            "Conference",
            "port",
            [
                "A one-day conference in Budapest on moving goods between Central Europe and the Caspian region along the Middle Corridor. It is aimed at logistics companies, shippers, forwarders and manufacturers in Hungary and Azerbaijan.",
                new { img = "ship" },
                "Panels will cover routes through Georgia and Türkiye, transit and customs procedures at the EU border, rail and ferry connections across the Caspian Sea, and the services companies need along the way.",
            ]
        ),
        (
            "annual-business-forum-2027",
            "AZCHAM annual business forum",
            "2027-04-20",
            "2027-04-21",
            "09:00–18:00",
            "Budapest",
            "Venue to be confirmed",
            "Forum",
            "conference",
            [
                "The main yearly meeting of AZCHAM members and guests in Budapest. Companies from Hungary, Azerbaijan and other countries meet to discuss trade and investment between the two countries.",
                new { img = "stage", caption = "Plenary sessions, sector panels and B2B meetings over two days." },
                "The programme will include plenary sessions, panels on energy, agriculture, ICT and logistics, a B2B meeting area and an evening reception. The full agenda will be published here.",
            ]
        ),
        (
            "international-business-breakfast-december",
            "Business breakfast in Budapest",
            "2026-12-03",
            null,
            "08:30–10:00",
            "Budapest",
            null,
            "Networking",
            "office",
            [
                "A morning meeting for Azerbaijani companies and representatives already working in Hungary, with a short briefing on registering a company in Hungary and selling into the EU single market, followed by time for networking.",
                "Materials from the briefing are available to members in the Member Portal.",
            ]
        ),
        (
            "eu-sustainability-requirements-workshop",
            "EU sustainability requirements for suppliers",
            "2026-11-19",
            null,
            "10:00–13:00",
            "Online",
            null,
            "Workshop",
            "wind",
            [
                "An online introduction for Azerbaijani companies that supply, or plan to supply, buyers in Hungary and other EU countries. It explained the sustainability information EU buyers increasingly ask their suppliers for.",
                "The workshop covered typical buyer questionnaires, simple first steps for small companies and where to find official guidance.",
            ]
        ),
        (
            "members-networking-evening-november",
            "Members' networking evening",
            "2026-11-05",
            null,
            "18:30–21:00",
            "Budapest",
            null,
            "Networking",
            "team",
            [
                "An informal evening in Budapest for members and guests, with short presentations from member companies.",
            ]
        ),
        (
            "agri-food-export-roundtable",
            "Agri-food roundtable: Hungary and Azerbaijan",
            "2026-10-15",
            null,
            "14:00–16:30",
            "Budapest",
            null,
            "Roundtable",
            "agriculture",
            [
                "A discussion in Budapest between Hungarian and Azerbaijani producers, food processors, exporters and logistics companies on certification, cold chain transport and finding partners in each other's markets.",
                new { img = "industry" },
                "Points raised in the discussion will shape the programme of the agri-food matchmaking day planned for the Budapest–Baku trade mission.",
            ]
        ),
        (
            "launch-reception",
            "AZCHAM launch reception",
            "2026-09-24",
            null,
            "19:00–21:30",
            "Budapest",
            null,
            "Forum",
            "hero2",
            [
                "A reception in Budapest to introduce AZCHAM to Hungarian and Azerbaijani companies, professionals and guests, with an overview of the membership programme and services.",
            ]
        ),
    ];

    public static async Task SeedEventsAsync(AppDbContext db)
    {
        if (await db.Events.AnyAsync()) return;

        foreach (var (slug, title, date, end, time, city, venue, type, imageKey, body) in InitialEvents)
        {
            var startUtc = DateTime.SpecifyKind(DateTime.Parse(date).Date, DateTimeKind.Utc);
            DateTime? endUtc = end is not null ? DateTime.SpecifyKind(DateTime.Parse(end).Date, DateTimeKind.Utc) : null;
            var bodyJson = System.Text.Json.JsonSerializer.Serialize(body);
            db.Events.Add(new Event
            {
                Slug = slug,
                Title = title,
                Category = type,
                Summary = body[0]?.ToString() ?? title,
                Location = city,
                EventDate = startUtc,
                EndDate = endUtc,
                TimeRange = time,
                City = city,
                Venue = venue,
                ImageKey = imageKey,
                BodyJson = bodyJson,
                Published = true,
            });
        }
    }

    private static readonly (string Title, string Category, string? Location, string TakenDate, string ImageKey, string? Caption)[] InitialGallery =
    [
        ("AZCHAM launch plenary in Budapest", "Conferences", "Budapest", "2026-09-24", "conference", "Chamber members and invited speakers gathered for the launch programme in Budapest."),
        ("Keynote address on Hungary–Azerbaijan corridor", "Conferences", "Budapest", "2026-09-24", "stage", "Overview of trade, logistics and sector cooperation priorities for 2026–2027."),
        ("Members' networking roundtable", "Events", "Budapest", "2026-11-05", "team", "Informal discussions between Hungarian and Azerbaijani member company representatives."),
        ("Middle Corridor maritime & rail logistics briefing", "Trade Missions", "Baku", "2026-10-15", "port", "Visiting freight, shipping and port capacity infrastructure along the Caspian route."),
        ("B2B executive meeting session", "Meetings", "Budapest", "2026-12-03", "meeting", "Structured bilateral meetings hosted by AZCHAM in central Budapest."),
        ("Baku Flame Towers & Caspian waterfront", "Baku & Budapest", "Baku", "2026-10-09", "hero1", "Baku skyline along the Caspian Sea promenade."),
        ("Renewable energy and industrial cooperation visit", "Trade Missions", "Ganja", "2026-11-19", "wind", "Exploring regional energy and industrial opportunities for partner companies."),
        ("Secretariat workspace in Budapest", "Meetings", "Budapest", "2026-12-08", "office", "Day-to-day coordination for member introductions and trade enquiries."),
        ("Agri-food & export container terminal inspection", "Trade Missions", "Baku", "2026-10-15", "containers", "Logistics and cold-chain discussions during the agri-food trade exchange."),
    ];

    public static async Task SeedGalleryAsync(AppDbContext db)
    {
        if (await db.GalleryItems.AnyAsync()) return;

        var order = 0;
        foreach (var (title, category, location, takenDate, imageKey, caption) in InitialGallery)
        {
            order++;
            var dateUtc = DateTime.SpecifyKind(DateTime.Parse(takenDate).Date, DateTimeKind.Utc);
            db.GalleryItems.Add(new GalleryItem
            {
                Title = title,
                Category = category,
                Location = location,
                TakenDate = dateUtc,
                ImageKey = imageKey,
                Caption = caption,
                SortOrder = order,
                Published = true,
            });
        }
    }

    public static async Task SeedContactSettingsAsync(AppDbContext db)
    {
        if (await db.ContactSettings.AnyAsync()) return;
        db.ContactSettings.Add(ContactSettingsConstants.CreateDefault());
    }
}
