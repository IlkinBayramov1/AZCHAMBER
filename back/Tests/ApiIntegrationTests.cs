using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AzChamber.Api.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace AzChamber.Tests;

public sealed class ApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", "Host=localhost;Database=unused");
        builder.UseSetting("Jwt:Secret", "test_secret_key_for_integration_tests_only_1234");
        builder.ConfigureServices(services =>
        {
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<AppDbContext>));
            if (descriptor is not null) services.Remove(descriptor);
            services.AddDbContext<AppDbContext>(opt => opt.UseInMemoryDatabase("AzChamberTestDb"));
        });
    }
}

public sealed class ApiIntegrationTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Unknown_Api_Route_Returns_404_Json()
    {
        var res = await _client.GetAsync("/api/v1/nonexistent");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        var doc = await res.Content.ReadFromJsonAsync<JsonElement>();
        Assert.False(doc.GetProperty("ok").GetBoolean());
    }

    [Fact]
    public async Task Protected_Routes_Require_Auth()
    {
        var adminRes = await _client.GetAsync("/api/v1/admin/overview");
        Assert.Equal(HttpStatusCode.Unauthorized, adminRes.StatusCode);

        var portalRes = await _client.GetAsync("/api/v1/portal/dashboard");
        Assert.Equal(HttpStatusCode.Unauthorized, portalRes.StatusCode);
    }

    [Fact]
    public async Task Invalid_Login_Returns_400()
    {
        var res = await _client.PostAsJsonAsync("/api/v1/auth/login", new { email = "bad-email", password = "" });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Register_Login_And_Portal_Dashboard_Flow_Works()
    {
        var regRes = await _client.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email = "member@test.az",
            password = "Password123!",
            companyName = "Test Baku LLC"
        });
        Assert.Equal(HttpStatusCode.Created, regRes.StatusCode);

        var dashRes = await _client.GetAsync("/api/v1/portal/dashboard");
        Assert.Equal(HttpStatusCode.OK, dashRes.StatusCode);
        var doc = await dashRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(doc.GetProperty("ok").GetBoolean());
        Assert.Equal("Test Baku LLC", doc.GetProperty("company").GetProperty("name").GetString());
    }

    [Fact]
    public async Task Public_Faqs_Endpoint_Returns_Page_Filtered_Items()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            db.FaqItems.AddRange(
                new AzChamber.Api.Models.FaqItem { PageKey = "services", Question = "Service Q1", Answer = "Service A1", SortOrder = 1, Published = true },
                new AzChamber.Api.Models.FaqItem { PageKey = "services", Question = "Hidden Q", Answer = "Hidden A", SortOrder = 2, Published = false },
                new AzChamber.Api.Models.FaqItem { PageKey = "trade", Question = "Trade Q1", Answer = "Trade A1", SortOrder = 1, Published = true }
            );
            await db.SaveChangesAsync();
        }

        var res = await _client.GetAsync("/api/v1/public/faqs?pageKey=services");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var doc = await res.Content.ReadFromJsonAsync<JsonElement>();
        var faqs = doc.GetProperty("faqs");
        Assert.Equal(1, faqs.GetArrayLength());
        Assert.Equal("Service Q1", faqs[0].GetProperty("question").GetString());
    }

    [Fact]
    public async Task Admin_Can_Upload_Update_Download_And_Delete_Policy_Document()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "docadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "docadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "docadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject invalid non-PDF signature even with .pdf extension
        using (var badForm = new MultipartFormDataContent())
        {
            badForm.Add(new StringContent("Fake Report"), "title");
            badForm.Add(new StringContent("Report"), "category");
            var fakeBytes = new ByteArrayContent("NOT_A_PDF"u8.ToArray());
            fakeBytes.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/pdf");
            badForm.Add(fakeBytes, "file", "fake.pdf");

            var badRes = await adminClient.PostAsync("/api/v1/admin/documents", badForm);
            Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
        }

        // Upload valid PDF
        string docId;
        var pdfBytes = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"u8.ToArray();
        using (var uploadForm = new MultipartFormDataContent())
        {
            uploadForm.Add(new StringContent("Test Policy 2026"), "title");
            uploadForm.Add(new StringContent("Policy"), "category");
            uploadForm.Add(new StringContent("1"), "sortOrder");
            uploadForm.Add(new StringContent("true"), "published");
            uploadForm.Add(new StringContent("true"), "showInFooter");
            var content = new ByteArrayContent(pdfBytes);
            content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/pdf");
            uploadForm.Add(content, "file", "test-policy.pdf");

            var uploadRes = await adminClient.PostAsync("/api/v1/admin/documents", uploadForm);
            Assert.Equal(HttpStatusCode.Created, uploadRes.StatusCode);
            var uploadJson = await uploadRes.Content.ReadFromJsonAsync<JsonElement>();
            docId = uploadJson.GetProperty("document").GetProperty("id").GetString()!;
        }

        // Public list and download
        using var anonClient = factory.CreateClient();
        var pubListRes = await anonClient.GetAsync("/api/v1/public/documents");
        Assert.Equal(HttpStatusCode.OK, pubListRes.StatusCode);
        var pubJson = await pubListRes.Content.ReadFromJsonAsync<JsonElement>();
        var pubDocs = pubJson.GetProperty("documents");
        Assert.Equal(1, pubDocs.GetArrayLength());
        Assert.Equal("Test Policy 2026", pubDocs[0].GetProperty("title").GetString());
        Assert.True(pubDocs[0].GetProperty("showInFooter").GetBoolean());

        var footerListRes = await anonClient.GetAsync("/api/v1/public/documents?footer=true");
        Assert.Equal(HttpStatusCode.OK, footerListRes.StatusCode);
        var footerJson = await footerListRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, footerJson.GetProperty("documents").GetArrayLength());

        // Remove from footer while staying published on /about
        using (var unfooterForm = new MultipartFormDataContent())
        {
            unfooterForm.Add(new StringContent("Test Policy 2026"), "title");
            unfooterForm.Add(new StringContent("Policy"), "category");
            unfooterForm.Add(new StringContent("1"), "sortOrder");
            unfooterForm.Add(new StringContent("true"), "published");
            unfooterForm.Add(new StringContent("false"), "showInFooter");
            Assert.Equal(HttpStatusCode.OK, (await adminClient.PutAsync($"/api/v1/admin/documents/{docId}", unfooterForm)).StatusCode);
        }

        var footerAfterRemove = await (await anonClient.GetAsync("/api/v1/public/documents?footer=true")).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, footerAfterRemove.GetProperty("documents").GetArrayLength());

        var dlUrl = pubDocs[0].GetProperty("downloadUrl").GetString()!;
        var dlRes = await anonClient.GetAsync(dlUrl);
        Assert.Equal(HttpStatusCode.OK, dlRes.StatusCode);
        Assert.Equal("application/pdf", dlRes.Content.Headers.ContentType?.MediaType);
        var downloadedText = await dlRes.Content.ReadAsStringAsync();
        Assert.StartsWith("%PDF-1.4", downloadedText);

        // Hide document -> public download returns 404, admin download returns 200
        using (var hideForm = new MultipartFormDataContent())
        {
            hideForm.Add(new StringContent("Test Policy 2026 (Hidden)"), "title");
            hideForm.Add(new StringContent("Governance"), "category");
            hideForm.Add(new StringContent("2"), "sortOrder");
            hideForm.Add(new StringContent("false"), "published");
            var hideRes = await adminClient.PutAsync($"/api/v1/admin/documents/{docId}", hideForm);
            Assert.Equal(HttpStatusCode.OK, hideRes.StatusCode);
        }

        var hiddenPubDl = await anonClient.GetAsync(dlUrl);
        Assert.Equal(HttpStatusCode.NotFound, hiddenPubDl.StatusCode);

        var adminDl = await adminClient.GetAsync($"/api/v1/admin/documents/{docId}/download");
        Assert.Equal(HttpStatusCode.OK, adminDl.StatusCode);

        // Delete document cleans up record and physical file
        var delRes = await adminClient.DeleteAsync($"/api/v1/admin/documents/{docId}");
        Assert.Equal(HttpStatusCode.OK, delRes.StatusCode);

        var afterDelRes = await adminClient.GetAsync("/api/v1/admin/documents");
        var afterDelJson = await afterDelRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, afterDelJson.GetProperty("documents").GetArrayLength());
    }

    [Fact]
    public async Task Admin_Can_Create_Update_UploadLogo_And_Delete_Partner()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "partneradmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "partneradmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "partneradmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject unsafe website URL
        using (var badUrlForm = new MultipartFormDataContent())
        {
            badUrlForm.Add(new StringContent("Bad URL Org"), "name");
            badUrlForm.Add(new StringContent("University"), "category");
            badUrlForm.Add(new StringContent("Hungary"), "country");
            badUrlForm.Add(new StringContent("javascript:alert(1)"), "website");
            var badUrlRes = await adminClient.PostAsync("/api/v1/admin/partners", badUrlForm);
            Assert.Equal(HttpStatusCode.BadRequest, badUrlRes.StatusCode);
        }

        // Reject spoofed PNG signature
        using (var badImgForm = new MultipartFormDataContent())
        {
            badImgForm.Add(new StringContent("Fake PNG Org"), "name");
            badImgForm.Add(new StringContent("University"), "category");
            badImgForm.Add(new StringContent("Hungary"), "country");
            var fakePng = new ByteArrayContent("NOT_A_PNG_DATA"u8.ToArray());
            fakePng.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            badImgForm.Add(fakePng, "logo", "fake.png");
            var badImgRes = await adminClient.PostAsync("/api/v1/admin/partners", badImgForm);
            Assert.Equal(HttpStatusCode.BadRequest, badImgRes.StatusCode);
        }

        // Create Partner with valid PNG header
        string partnerId;
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var createForm = new MultipartFormDataContent())
        {
            createForm.Add(new StringContent("Budapest University of Economics"), "name");
            createForm.Add(new StringContent("University"), "category");
            createForm.Add(new StringContent("Hungary"), "country");
            createForm.Add(new StringContent("MoU"), "agreementType");
            createForm.Add(new StringContent("2026-11-20"), "signedDate");
            createForm.Add(new StringContent("uni-bge.hu"), "website");
            createForm.Add(new StringContent("Academic exchange and research partner."), "description");
            createForm.Add(new StringContent("1"), "sortOrder");
            createForm.Add(new StringContent("true"), "published");
            var img = new ByteArrayContent(pngHeader);
            img.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            createForm.Add(img, "logo", "bge.png");

            var createRes = await adminClient.PostAsync("/api/v1/admin/partners", createForm);
            Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
            var json = await createRes.Content.ReadFromJsonAsync<JsonElement>();
            var partner = json.GetProperty("partner");
            partnerId = partner.GetProperty("id").GetString()!;
            Assert.Equal("https://uni-bge.hu/", partner.GetProperty("website").GetString());
        }

        // Anon reads public partners and logo
        using var anonClient = factory.CreateClient();
        var pubRes = await anonClient.GetAsync("/api/v1/public/partners");
        Assert.Equal(HttpStatusCode.OK, pubRes.StatusCode);
        var pubJson = await pubRes.Content.ReadFromJsonAsync<JsonElement>();
        var partners = pubJson.GetProperty("partners");
        Assert.Equal(1, partners.GetArrayLength());
        Assert.Equal("2026-11-20", partners[0].GetProperty("signedDate").GetString());

        var logoUrl = partners[0].GetProperty("logoUrl").GetString()!;
        var logoRes = await anonClient.GetAsync(logoUrl);
        Assert.Equal(HttpStatusCode.OK, logoRes.StatusCode);
        Assert.Equal("image/png", logoRes.Content.Headers.ContentType?.MediaType);

        // Hide and remove logo
        using (var hideForm = new MultipartFormDataContent())
        {
            hideForm.Add(new StringContent("Budapest University of Economics"), "name");
            hideForm.Add(new StringContent("University"), "category");
            hideForm.Add(new StringContent("Hungary"), "country");
            hideForm.Add(new StringContent("1"), "sortOrder");
            hideForm.Add(new StringContent("false"), "published");
            hideForm.Add(new StringContent("true"), "removeLogo");
            var hideRes = await adminClient.PutAsync($"/api/v1/admin/partners/{partnerId}", hideForm);
            Assert.Equal(HttpStatusCode.OK, hideRes.StatusCode);
        }

        var pubAfterHide = await anonClient.GetAsync("/api/v1/public/partners");
        var pubAfterHideJson = await pubAfterHide.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, pubAfterHideJson.GetProperty("partners").GetArrayLength());

        var logoAfterRemove = await anonClient.GetAsync(logoUrl);
        Assert.Equal(HttpStatusCode.NotFound, logoAfterRemove.StatusCode);

        // Delete partner
        var delRes = await adminClient.DeleteAsync($"/api/v1/admin/partners/{partnerId}");
        Assert.Equal(HttpStatusCode.OK, delRes.StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Membership_Plans_And_Public_Endpoint_Returns_Published()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "planadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "planadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "planadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject empty benefits
        var badRes = await adminClient.PostAsJsonAsync("/api/v1/admin/membership-plans", new
        {
            name = "Startup",
            tag = "Early stage",
            audience = "New businesses.",
            benefits = Array.Empty<string>(),
            sortOrder = 1,
            published = true
        });
        Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);

        // Create plan
        var createRes = await adminClient.PostAsJsonAsync("/api/v1/admin/membership-plans", new
        {
            name = "Startup",
            tag = "Early-stage companies",
            audience = "Young companies expanding between Hungary and Azerbaijan.",
            benefits = new[] { "Networking events", "Founder briefings" },
            priceLabel = "EUR 150 / year",
            iconName = "star",
            featured = true,
            sortOrder = 1,
            published = true
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var createJson = await createRes.Content.ReadFromJsonAsync<JsonElement>();
        var planId = createJson.GetProperty("plan").GetProperty("id").GetString()!;

        // Unknown icon normalizes to briefcase
        Assert.Equal("briefcase", createJson.GetProperty("plan").GetProperty("iconName").GetString());

        // Public returns published plan
        using var anonClient = factory.CreateClient();
        var pubRes = await anonClient.GetAsync("/api/v1/public/membership-plans");
        Assert.Equal(HttpStatusCode.OK, pubRes.StatusCode);
        var pubJson = await pubRes.Content.ReadFromJsonAsync<JsonElement>();
        var plans = pubJson.GetProperty("plans");
        Assert.Equal(1, plans.GetArrayLength());
        Assert.Equal("Startup", plans[0].GetProperty("name").GetString());
        Assert.Equal("EUR 150 / year", plans[0].GetProperty("priceLabel").GetString());

        // Hide plan -> public returns empty
        var updateRes = await adminClient.PutAsJsonAsync($"/api/v1/admin/membership-plans/{planId}", new
        {
            name = "Startup Plus",
            tag = "Early-stage companies",
            audience = "Updated audience description.",
            benefits = new[] { "Networking events" },
            iconName = "globe",
            featured = false,
            sortOrder = 2,
            published = false
        });
        Assert.Equal(HttpStatusCode.OK, updateRes.StatusCode);

        var pubAfterHide = await anonClient.GetAsync("/api/v1/public/membership-plans");
        var pubAfterHideJson = await pubAfterHide.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, pubAfterHideJson.GetProperty("plans").GetArrayLength());

        // Delete plan
        var delRes = await adminClient.DeleteAsync($"/api/v1/admin/membership-plans/{planId}");
        Assert.Equal(HttpStatusCode.OK, delRes.StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Create_Update_UploadLogo_And_Delete_Public_Member()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "memberadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "memberadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "memberadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject bad URL
        using (var badForm = new MultipartFormDataContent())
        {
            badForm.Add(new StringContent("Bad URL Member"), "name");
            badForm.Add(new StringContent("Hungary"), "country");
            badForm.Add(new StringContent("javascript:alert(1)"), "website");
            var badRes = await adminClient.PostAsync("/api/v1/admin/companies", badForm);
            Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
        }

        // Create two Admin-managed companies without portal UserId (multiple nulls allowed)
        string companyId1;
        string companyId2;
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var createForm = new MultipartFormDataContent())
        {
            createForm.Add(new StringContent("Danube AgriTech Ltd"), "name");
            createForm.Add(new StringContent("Agriculture & Food"), "sector");
            createForm.Add(new StringContent("Hungary"), "country");
            createForm.Add(new StringContent("Budapest"), "city");
            createForm.Add(new StringContent("danubeagri.hu"), "website");
            createForm.Add(new StringContent("Corporate"), "membershipTier");
            createForm.Add(new StringContent("true"), "verified");
            createForm.Add(new StringContent("true"), "published");
            var img = new ByteArrayContent(pngHeader);
            img.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            createForm.Add(img, "logo", "logo.png");

            var createRes = await adminClient.PostAsync("/api/v1/admin/companies", createForm);
            Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
            var json = await createRes.Content.ReadFromJsonAsync<JsonElement>();
            var c = json.GetProperty("company");
            companyId1 = c.GetProperty("id").GetString()!;
            Assert.Equal("https://danubeagri.hu/", c.GetProperty("website").GetString());
        }

        using (var draftForm = new MultipartFormDataContent())
        {
            draftForm.Add(new StringContent("Draft Hidden LLC"), "name");
            draftForm.Add(new StringContent("Azerbaijan"), "country");
            draftForm.Add(new StringContent("true"), "verified");
            draftForm.Add(new StringContent("false"), "published");
            var draftRes = await adminClient.PostAsync("/api/v1/admin/companies", draftForm);
            Assert.Equal(HttpStatusCode.Created, draftRes.StatusCode);
            var json = await draftRes.Content.ReadFromJsonAsync<JsonElement>();
            companyId2 = json.GetProperty("company").GetProperty("id").GetString()!;
        }

        // Anon reads /api/v1/public/members (only verified & published)
        using var anonClient = factory.CreateClient();
        var pubRes = await anonClient.GetAsync("/api/v1/public/members");
        Assert.Equal(HttpStatusCode.OK, pubRes.StatusCode);
        var pubJson = await pubRes.Content.ReadFromJsonAsync<JsonElement>();
        var members = pubJson.GetProperty("members");
        Assert.Contains(members.EnumerateArray(), m => m.GetProperty("name").GetString() == "Danube AgriTech Ltd");
        Assert.DoesNotContain(members.EnumerateArray(), m => m.GetProperty("name").GetString() == "Draft Hidden LLC");

        var danube = members.EnumerateArray().First(m => m.GetProperty("name").GetString() == "Danube AgriTech Ltd");
        var logoUrl = danube.GetProperty("logoUrl").GetString()!;
        var logoRes = await anonClient.GetAsync(logoUrl);
        Assert.Equal(HttpStatusCode.OK, logoRes.StatusCode);
        Assert.Equal("image/png", logoRes.Content.Headers.ContentType?.MediaType);

        // Hide & remove logo -> dropped from public list & logo returns 404
        using (var hideForm = new MultipartFormDataContent())
        {
            hideForm.Add(new StringContent("Danube AgriTech Ltd"), "name");
            hideForm.Add(new StringContent("Hungary"), "country");
            hideForm.Add(new StringContent("true"), "verified");
            hideForm.Add(new StringContent("false"), "published");
            hideForm.Add(new StringContent("true"), "removeLogo");
            var hideRes = await adminClient.PutAsync($"/api/v1/admin/companies/{companyId1}", hideForm);
            Assert.Equal(HttpStatusCode.OK, hideRes.StatusCode);
        }

        var logoAfterRemove = await anonClient.GetAsync(logoUrl);
        Assert.Equal(HttpStatusCode.NotFound, logoAfterRemove.StatusCode);

        // Delete both test companies
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/companies/{companyId1}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/companies/{companyId2}")).StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Service_Items_And_Public_Returns_Published()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "serviceadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "serviceadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "serviceadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject unsafe CTA href
        var badRes = await adminClient.PostAsJsonAsync("/api/v1/admin/services", new
        {
            label = "Bad CTA",
            description = "Testing validation of unsafe script CTA URL.",
            ctaHref = "javascript:alert(1)"
        });
        Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);

        // Create service
        var createRes = await adminClient.PostAsJsonAsync("/api/v1/admin/services", new
        {
            label = "Customs Advisory",
            title = "Customs & Border Advisory",
            tag = "Trade Support",
            description = "Guidance on tariff classifications and border documentation.",
            points = new[] { "HS code guidance", "Broker introductions" },
            sortOrder = 1,
            published = true
        });
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var createdJson = await createRes.Content.ReadFromJsonAsync<JsonElement>();
        var serviceId = createdJson.GetProperty("service").GetProperty("id").GetString()!;

        // Public returns published service with default CTA
        using var anonClient = factory.CreateClient();
        var pubRes = await anonClient.GetAsync("/api/v1/public/services");
        Assert.Equal(HttpStatusCode.OK, pubRes.StatusCode);
        var pubJson = await pubRes.Content.ReadFromJsonAsync<JsonElement>();
        var services = pubJson.GetProperty("services");
        Assert.Equal(1, services.GetArrayLength());
        Assert.Equal("Customs Advisory", services[0].GetProperty("label").GetString());
        Assert.Equal("Request this service", services[0].GetProperty("ctaLabel").GetString());

        // Hide service -> public list becomes empty
        var hideRes = await adminClient.PutAsJsonAsync($"/api/v1/admin/services/{serviceId}", new
        {
            label = "Customs Advisory",
            description = "Guidance on tariff classifications and border documentation.",
            points = new[] { "HS code guidance" },
            sortOrder = 2,
            published = false
        });
        Assert.Equal(HttpStatusCode.OK, hideRes.StatusCode);

        var pubAfterHide = await anonClient.GetAsync("/api/v1/public/services");
        var pubAfterHideJson = await pubAfterHide.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, pubAfterHideJson.GetProperty("services").GetArrayLength());

        // Delete service
        var delRes = await adminClient.DeleteAsync($"/api/v1/admin/services/{serviceId}");
        Assert.Equal(HttpStatusCode.OK, delRes.StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Insights_And_Public_Slug_Detail_And_Image()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "insightadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "insightadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "insightadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        string articleId;
        string slug;
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var createForm = new MultipartFormDataContent())
        {
            createForm.Add(new StringContent("Budapest Baku Forum 2027"), "title");
            createForm.Add(new StringContent("News"), "category");
            createForm.Add(new StringContent("2026-12-20"), "date");
            createForm.Add(new StringContent("conference"), "imageKey");
            createForm.Add(new StringContent("First paragraph here.\n\nSecond paragraph here."), "body");
            createForm.Add(new StringContent("true"), "published");
            var img = new ByteArrayContent(pngHeader);
            img.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            createForm.Add(img, "image", "hero.png");

            var createRes = await adminClient.PostAsync("/api/v1/admin/insights", createForm);
            Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
            var json = await createRes.Content.ReadFromJsonAsync<JsonElement>();
            var article = json.GetProperty("article");
            articleId = article.GetProperty("id").GetString()!;
            slug = article.GetProperty("slug").GetString()!;
            Assert.Equal("budapest-baku-forum-2027", slug);
        }

        using var anonClient = factory.CreateClient();
        var listRes = await anonClient.GetAsync("/api/v1/public/insights");
        Assert.Equal(HttpStatusCode.OK, listRes.StatusCode);
        var listJson = await listRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, listJson.GetProperty("articles").GetArrayLength());

        var detailRes = await anonClient.GetAsync($"/api/v1/public/insights/{slug}");
        Assert.Equal(HttpStatusCode.OK, detailRes.StatusCode);
        var detailJson = await detailRes.Content.ReadFromJsonAsync<JsonElement>();
        var detail = detailJson.GetProperty("article");
        Assert.Equal(2, detail.GetProperty("body").GetArrayLength());
        var coverUrl = detail.GetProperty("coverImageUrl").GetString()!;

        var imgRes = await anonClient.GetAsync(coverUrl);
        Assert.Equal(HttpStatusCode.OK, imgRes.StatusCode);
        Assert.Equal("image/png", imgRes.Content.Headers.ContentType?.MediaType);

        // Hide article & remove image -> detail 404, image 404
        using (var hideForm = new MultipartFormDataContent())
        {
            hideForm.Add(new StringContent("Budapest Baku Forum 2027"), "title");
            hideForm.Add(new StringContent(slug), "slug");
            hideForm.Add(new StringContent("News"), "category");
            hideForm.Add(new StringContent("2026-12-20"), "date");
            hideForm.Add(new StringContent("conference"), "imageKey");
            hideForm.Add(new StringContent("Updated paragraph."), "body");
            hideForm.Add(new StringContent("false"), "published");
            hideForm.Add(new StringContent("true"), "removeImage");
            var hideRes = await adminClient.PutAsync($"/api/v1/admin/insights/{articleId}", hideForm);
            Assert.Equal(HttpStatusCode.OK, hideRes.StatusCode);
        }

        Assert.Equal(HttpStatusCode.NotFound, (await anonClient.GetAsync($"/api/v1/public/insights/{slug}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await anonClient.GetAsync(coverUrl)).StatusCode);

        // Delete article
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/insights/{articleId}")).StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Events_And_Public_Slug_Detail_And_Image()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "eventadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "eventadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "eventadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject invalid time range
        using (var badForm = new MultipartFormDataContent())
        {
            badForm.Add(new StringContent("Bad Time Event"), "title");
            badForm.Add(new StringContent("Forum"), "type");
            badForm.Add(new StringContent("2027-05-12"), "date");
            badForm.Add(new StringContent("invalid-time"), "time");
            badForm.Add(new StringContent("Budapest"), "city");
            badForm.Add(new StringContent("First paragraph."), "body");
            Assert.Equal(HttpStatusCode.BadRequest, (await adminClient.PostAsync("/api/v1/admin/events", badForm)).StatusCode);
        }

        string eventId;
        string slug;
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var createForm = new MultipartFormDataContent())
        {
            createForm.Add(new StringContent("Caspian Energy Dialogue 2027"), "title");
            createForm.Add(new StringContent("Forum"), "type");
            createForm.Add(new StringContent("2027-06-15"), "date");
            createForm.Add(new StringContent("2027-06-16"), "end");
            createForm.Add(new StringContent("09:30-17:00"), "time");
            createForm.Add(new StringContent("Baku"), "city");
            createForm.Add(new StringContent("Baku Convention Centre"), "venue");
            createForm.Add(new StringContent("conference"), "imageKey");
            createForm.Add(new StringContent("Opening keynote.\n\nSector panel sessions."), "body");
            createForm.Add(new StringContent("true"), "published");
            var img = new ByteArrayContent(pngHeader);
            img.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            createForm.Add(img, "image", "event.png");

            var createRes = await adminClient.PostAsync("/api/v1/admin/events", createForm);
            Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
            var json = await createRes.Content.ReadFromJsonAsync<JsonElement>();
            var ev = json.GetProperty("event");
            eventId = ev.GetProperty("id").GetString()!;
            slug = ev.GetProperty("slug").GetString()!;
            Assert.Equal("caspian-energy-dialogue-2027", slug);
            Assert.Equal("09:30–17:00", ev.GetProperty("time").GetString());
            Assert.Equal("2027-06-16", ev.GetProperty("end").GetString());
        }

        // Duplicate explicit slug returns 409
        using (var dupForm = new MultipartFormDataContent())
        {
            dupForm.Add(new StringContent("Duplicate Event"), "title");
            dupForm.Add(new StringContent(slug), "slug");
            dupForm.Add(new StringContent("Conference"), "type");
            dupForm.Add(new StringContent("2027-07-01"), "date");
            dupForm.Add(new StringContent("10:00–12:00"), "time");
            dupForm.Add(new StringContent("Budapest"), "city");
            dupForm.Add(new StringContent("Duplicate body."), "body");
            Assert.Equal(HttpStatusCode.Conflict, (await adminClient.PostAsync("/api/v1/admin/events", dupForm)).StatusCode);
        }

        using var anonClient = factory.CreateClient();
        var listRes = await anonClient.GetAsync("/api/v1/public/events?type=Forum");
        Assert.Equal(HttpStatusCode.OK, listRes.StatusCode);
        var listJson = await listRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, listJson.GetProperty("events").GetArrayLength());

        var detailRes = await anonClient.GetAsync($"/api/v1/public/events/{slug}");
        Assert.Equal(HttpStatusCode.OK, detailRes.StatusCode);
        var detailJson = await detailRes.Content.ReadFromJsonAsync<JsonElement>();
        var detail = detailJson.GetProperty("event");
        Assert.Equal(2, detail.GetProperty("body").GetArrayLength());
        var coverUrl = detail.GetProperty("coverImageUrl").GetString()!;

        var imgRes = await anonClient.GetAsync(coverUrl);
        Assert.Equal(HttpStatusCode.OK, imgRes.StatusCode);
        Assert.Equal("image/png", imgRes.Content.Headers.ContentType?.MediaType);

        // Update & hide event + remove cover image
        using (var updateForm = new MultipartFormDataContent())
        {
            updateForm.Add(new StringContent("Caspian Energy Dialogue 2027 Updated"), "title");
            updateForm.Add(new StringContent(slug), "slug");
            updateForm.Add(new StringContent("Conference"), "type");
            updateForm.Add(new StringContent("2027-06-15"), "date");
            updateForm.Add(new StringContent("10:00–16:00"), "time");
            updateForm.Add(new StringContent("Budapest"), "city");
            updateForm.Add(new StringContent("Updated description."), "body");
            updateForm.Add(new StringContent("false"), "published");
            updateForm.Add(new StringContent("true"), "removeImage");
            Assert.Equal(HttpStatusCode.OK, (await adminClient.PutAsync($"/api/v1/admin/events/{eventId}", updateForm)).StatusCode);
        }

        Assert.Equal(HttpStatusCode.NotFound, (await anonClient.GetAsync($"/api/v1/public/events/{slug}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await anonClient.GetAsync(coverUrl)).StatusCode);

        // Delete event
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/events/{eventId}")).StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Gallery_And_Public_Image()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "galleryadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "galleryadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "galleryadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject invalid category
        using (var badForm = new MultipartFormDataContent())
        {
            badForm.Add(new StringContent("Bad Category Photo"), "title");
            badForm.Add(new StringContent("NonExistentCategory"), "category");
            badForm.Add(new StringContent("conference"), "imageKey");
            Assert.Equal(HttpStatusCode.BadRequest, (await adminClient.PostAsync("/api/v1/admin/gallery", badForm)).StatusCode);
        }

        string itemId;
        string publicImageUrl;
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        using (var createForm = new MultipartFormDataContent())
        {
            createForm.Add(new StringContent("Budapest Forum Opening"), "title");
            createForm.Add(new StringContent("Conferences"), "category");
            createForm.Add(new StringContent("Budapest"), "location");
            createForm.Add(new StringContent("2026-12-10"), "takenDate");
            createForm.Add(new StringContent("Opening session in Budapest."), "caption");
            createForm.Add(new StringContent("conference"), "imageKey");
            createForm.Add(new StringContent("1"), "sortOrder");
            createForm.Add(new StringContent("true"), "published");
            var img = new ByteArrayContent(pngHeader);
            img.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            createForm.Add(img, "image", "opening.png");

            var createRes = await adminClient.PostAsync("/api/v1/admin/gallery", createForm);
            Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
            var created = await createRes.Content.ReadFromJsonAsync<JsonElement>();
            var item = created.GetProperty("item");
            itemId = item.GetProperty("id").GetString()!;
            Assert.True(item.GetProperty("hasUploadedImage").GetBoolean());
        }

        using var anonClient = factory.CreateClient();
        var listRes = await anonClient.GetAsync("/api/v1/public/gallery?category=Conferences");
        Assert.Equal(HttpStatusCode.OK, listRes.StatusCode);
        var listJson = await listRes.Content.ReadFromJsonAsync<JsonElement>();
        var items = listJson.GetProperty("items");
        Assert.Equal(1, items.GetArrayLength());
        publicImageUrl = items[0].GetProperty("imageUrl").GetString()!;

        var imgRes = await anonClient.GetAsync(publicImageUrl);
        Assert.Equal(HttpStatusCode.OK, imgRes.StatusCode);
        Assert.Equal("image/png", imgRes.Content.Headers.ContentType?.MediaType);

        // Update to hidden & remove uploaded image -> public list empty, image 404
        using (var hideForm = new MultipartFormDataContent())
        {
            hideForm.Add(new StringContent("Budapest Forum Opening"), "title");
            hideForm.Add(new StringContent("Conferences"), "category");
            hideForm.Add(new StringContent("Budapest"), "location");
            hideForm.Add(new StringContent("2026-12-10"), "takenDate");
            hideForm.Add(new StringContent("conference"), "imageKey");
            hideForm.Add(new StringContent("1"), "sortOrder");
            hideForm.Add(new StringContent("false"), "published");
            hideForm.Add(new StringContent("true"), "removeImage");
            Assert.Equal(HttpStatusCode.OK, (await adminClient.PutAsync($"/api/v1/admin/gallery/{itemId}", hideForm)).StatusCode);
        }

        var listAfterHide = await anonClient.GetAsync("/api/v1/public/gallery");
        var listAfterHideJson = await listAfterHide.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(0, listAfterHideJson.GetProperty("items").GetArrayLength());
        Assert.Equal(HttpStatusCode.NotFound, (await anonClient.GetAsync(publicImageUrl)).StatusCode);

        // Delete item
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/gallery/{itemId}")).StatusCode);
    }

    [Fact]
    public async Task Admin_Can_Manage_Contact_Settings_And_Contact_Submissions()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "contactadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "contactadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        using var adminClient = factory.CreateClient();
        var loginRes = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "contactadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        // Reject invalid latitude
        var badMapRes = await adminClient.PutAsJsonAsync("/api/v1/admin/contact", new
        {
            leadText = "Reach our office anytime.",
            address = "Andrassy ut 1, Budapest",
            phone = "+36 1 555 0100",
            email = "office@azchamber.hu",
            workingHours = "Monday-Friday",
            languages = "English, Hungarian, Azerbaijani",
            mapQuery = "Andrassy ut 1, Budapest",
            latitude = 999.0,
            longitude = 19.05,
            mapZoom = 16
        });
        Assert.Equal(HttpStatusCode.BadRequest, badMapRes.StatusCode);

        // Update contact settings with coordinates
        var updateRes = await adminClient.PutAsJsonAsync("/api/v1/admin/contact", new
        {
            leadText = "Contact our Budapest secretariat.",
            address = "Andrassy ut 1, Budapest",
            phone = "+36 1 555 0100",
            email = "office@azchamber.hu",
            workingHours = "Monday-Friday 09:00-18:00",
            languages = "English, Hungarian, Azerbaijani",
            mapQuery = "Andrassy ut 1, Budapest",
            latitude = 47.5011,
            longitude = 19.0543,
            mapZoom = 17
        });
        Assert.Equal(HttpStatusCode.OK, updateRes.StatusCode);

        using var anonClient = factory.CreateClient();
        var pubContact = await anonClient.GetAsync("/api/v1/public/contact");
        Assert.Equal(HttpStatusCode.OK, pubContact.StatusCode);
        var pubJson = await pubContact.Content.ReadFromJsonAsync<JsonElement>();
        var contact = pubJson.GetProperty("contact");
        Assert.Equal("office@azchamber.hu", contact.GetProperty("email").GetString());
        Assert.Equal(17, contact.GetProperty("mapZoom").GetInt32());

        // Reject incomplete contact form payload
        var badSubmit = await anonClient.PostAsJsonAsync("/api/v1/forms/submit", new
        {
            category = "contact",
            payload = new { Name = "Leyla", Email = "invalid-email", Message = "" }
        });
        Assert.Equal(HttpStatusCode.BadRequest, badSubmit.StatusCode);

        // Submit valid contact inquiry
        var submitRes = await anonClient.PostAsJsonAsync("/api/v1/forms/submit", new
        {
            category = "contact",
            payload = new
            {
                Name = "Leyla Mammadova",
                Company = "Baku Logistics",
                Email = "leyla@bakulogistics.az",
                Message = "Interested in corporate membership and partnership opportunities."
            }
        });
        Assert.Equal(HttpStatusCode.Created, submitRes.StatusCode);
        var submitJson = await submitRes.Content.ReadFromJsonAsync<JsonElement>();
        var subId = submitJson.GetProperty("id").GetString()!;

        // Admin filters CONTACT submissions and adds an adminNote
        var adminSubsRes = await adminClient.GetAsync("/api/v1/admin/submissions?category=CONTACT&q=Baku%20Logistics");
        Assert.Equal(HttpStatusCode.OK, adminSubsRes.StatusCode);
        var subsJson = await adminSubsRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, subsJson.GetProperty("submissions").GetArrayLength());

        var patchRes = await adminClient.PatchAsJsonAsync($"/api/v1/admin/submissions/{subId}", new
        {
            status = "IN_REVIEW",
            adminNote = "Called applicant back; sent membership pack."
        });
        Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);
        var patchJson = await patchRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Called applicant back; sent membership pack.", patchJson.GetProperty("submission").GetProperty("adminNote").GetString());

        // Delete submission
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/submissions/{subId}")).StatusCode);
    }

    [Fact]
    public async Task Apply_Approval_Sets_Pending_Account_Sends_Password_Link_And_Activates_Member_Login()
    {
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "applyadmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "applyadmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 10),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        // 1. Company submits /apply form with logo & registration certificate
        using var applicantClient = factory.CreateClient();
        byte[] pngHeader = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D];
        byte[] pdfBytes = "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"u8.ToArray();

        string submissionId;
        using (var applyForm = new MultipartFormDataContent())
        {
            var payload = new Dictionary<string, string>
            {
                ["Company name"] = "Danube Caspian Trading Kft.",
                ["Company email"] = "portal@danubecaspian.hu",
                ["Contact person – Email"] = "director@danubecaspian.hu",
                ["Website"] = "https://danubecaspian.hu",
                ["Country of incorporation"] = "Hungary",
                ["Industry"] = "Logistics & transport",
                ["Brief description"] = "Freight corridor specialist between Budapest and Baku.",
                ["Membership category"] = "Corporate",
            };
            applyForm.Add(new StringContent("membership"), "category");
            applyForm.Add(new StringContent(JsonSerializer.Serialize(payload)), "payload");

            var logoContent = new ByteArrayContent(pngHeader);
            logoContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
            applyForm.Add(logoContent, "files", "company-logo.png");
            applyForm.Add(new StringContent("Company logo"), "fileRoles");

            var regContent = new ByteArrayContent(pdfBytes);
            regContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/pdf");
            applyForm.Add(regContent, "files", "reg-extract.pdf");
            applyForm.Add(new StringContent("Registration certificate"), "fileRoles");

            var submitRes = await applicantClient.PostAsync("/api/v1/forms/submit", applyForm);
            Assert.Equal(HttpStatusCode.Created, submitRes.StatusCode);
            var submitJson = await submitRes.Content.ReadFromJsonAsync<JsonElement>();
            submissionId = submitJson.GetProperty("id").GetString()!;
        }

        // 2. Admin logs in and approves membership application -> PENDING user + setupUrl generated
        using var adminClient = factory.CreateClient();
        var adminLogin = await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "applyadmin@test.az",
            password = "AdminPass123!"
        });
        Assert.Equal(HttpStatusCode.OK, adminLogin.StatusCode);

        var provisionRes = await adminClient.PostAsync($"/api/v1/admin/submissions/{submissionId}/provision", null);
        Assert.Equal(HttpStatusCode.Created, provisionRes.StatusCode);
        var provisionJson = await provisionRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("portal@danubecaspian.hu", provisionJson.GetProperty("user").GetProperty("email").GetString());
        Assert.Equal("PENDING", provisionJson.GetProperty("user").GetProperty("status").GetString());
        var setupUrl = provisionJson.GetProperty("setupUrl").GetString()!;
        var token = new Uri(setupUrl).Query.Split("token=")[1];

        // 3. Resend setup link while still PENDING succeeds and rotates token
        var resendRes = await adminClient.PostAsync($"/api/v1/admin/submissions/{submissionId}/resend-setup", null);
        Assert.Equal(HttpStatusCode.OK, resendRes.StatusCode);
        var resendJson = await resendRes.Content.ReadFromJsonAsync<JsonElement>();
        var rotatedSetupUrl = resendJson.GetProperty("setupUrl").GetString()!;
        var rotatedToken = new Uri(rotatedSetupUrl).Query.Split("token=")[1];
        Assert.NotEqual(token, rotatedToken);

        // Old token is rejected
        Assert.Equal(HttpStatusCode.BadRequest, (await applicantClient.GetAsync($"/api/v1/auth/set-password/verify?token={token}")).StatusCode);

        // 4. Verify new token, create password, and sign in to Member Portal
        var verifyRes = await applicantClient.GetAsync($"/api/v1/auth/set-password/verify?token={rotatedToken}");
        Assert.Equal(HttpStatusCode.OK, verifyRes.StatusCode);
        var verifyJson = await verifyRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Danube Caspian Trading Kft.", verifyJson.GetProperty("companyName").GetString());

        var setPwRes = await applicantClient.PostAsJsonAsync("/api/v1/auth/set-password", new
        {
            token = rotatedToken,
            password = "StrongMemberPass2027!"
        });
        Assert.Equal(HttpStatusCode.OK, setPwRes.StatusCode);
        var setPwJson = await setPwRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains("/member-portal", setPwJson.GetProperty("loginPath").GetString());

        // Replay token is rejected
        Assert.Equal(HttpStatusCode.BadRequest, (await applicantClient.PostAsJsonAsync("/api/v1/auth/set-password", new
        {
            token = rotatedToken,
            password = "AnotherPassword123!"
        })).StatusCode);

        // 5. Member signs in and loads portal dashboard with Corporate company info
        var memberLogin = await applicantClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "portal@danubecaspian.hu",
            password = "StrongMemberPass2027!"
        });
        Assert.Equal(HttpStatusCode.OK, memberLogin.StatusCode);

        var portalRes = await applicantClient.GetAsync("/api/v1/portal/dashboard");
        Assert.Equal(HttpStatusCode.OK, portalRes.StatusCode);
        var portalJson = await portalRes.Content.ReadFromJsonAsync<JsonElement>();
        var company = portalJson.GetProperty("company");
        var companyId = company.GetProperty("id").GetString()!;
        Assert.Equal("Danube Caspian Trading Kft.", company.GetProperty("name").GetString());
        Assert.Equal("CORPORATE", company.GetProperty("membershipTier").GetString());
        Assert.True(company.GetProperty("verified").GetBoolean());

        // Clean up submission and provisioned test company (including copied logo)
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/submissions/{submissionId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/companies/{companyId}")).StatusCode);
    }

    [Fact]
    public async Task Member_Portal_Can_Manage_Insights_Events_Sector_Tenders_Inquiries_And_Offers()
    {
        using var adminClient = factory.CreateClient();
        using var memberAClient = factory.CreateClient();
        using var memberBClient = factory.CreateClient();
        using var anonClient = factory.CreateClient();

        // Register Member A (Energy) and Member B (ICT)
        Assert.Equal(HttpStatusCode.Created, (await memberAClient.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email = "membera@energyhub.test",
            password = "StrongPassword123!",
            companyName = "EnergyHub Kft."
        })).StatusCode);
        Assert.Equal(HttpStatusCode.Created, (await memberBClient.PostAsJsonAsync("/api/v1/auth/register", new
        {
            email = "memberb@ictcorp.test",
            password = "StrongPassword123!",
            companyName = "ICT Solutions Zrt."
        })).StatusCode);

        // Update Member A & B company sectors
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.PutAsJsonAsync("/api/v1/portal/company", new
        {
            name = "EnergyHub Kft.",
            sector = "Energy & renewables",
            country = "Hungary",
            website = "https://energyhub.example.hu",
            description = "Clean energy partner."
        })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await memberBClient.PutAsJsonAsync("/api/v1/portal/company", new
        {
            name = "ICT Solutions Zrt.",
            sector = "ICT",
            country = "Azerbaijan",
            website = "https://ict.example.az",
            description = "Digital infrastructure."
        })).StatusCode);

        // Admin verifies both companies
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            if (!await db.Users.AnyAsync(u => u.Email == "portaladmin@test.az"))
            {
                db.Users.Add(new AzChamber.Api.Models.User
                {
                    Email = "portaladmin@test.az",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("AdminPass123!", 12),
                    Role = AzChamber.Api.Models.UserRole.ADMIN,
                    Status = AzChamber.Api.Models.UserStatus.ACTIVE,
                });
                await db.SaveChangesAsync();
            }
        }

        Assert.Equal(HttpStatusCode.OK, (await adminClient.PostAsJsonAsync("/api/v1/auth/login", new
        {
            email = "portaladmin@test.az",
            password = "AdminPass123!"
        })).StatusCode);

        var dashA = await (await memberAClient.GetAsync("/api/v1/portal/dashboard")).Content.ReadFromJsonAsync<JsonElement>();
        var dashB = await (await memberBClient.GetAsync("/api/v1/portal/dashboard")).Content.ReadFromJsonAsync<JsonElement>();
        var compAId = dashA.GetProperty("company").GetProperty("id").GetString()!;
        var compBId = dashB.GetProperty("company").GetProperty("id").GetString()!;

        Assert.Equal(HttpStatusCode.OK, (await adminClient.PatchAsJsonAsync($"/api/v1/admin/companies/{compAId}", new { verified = true, published = true })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.PatchAsJsonAsync($"/api/v1/admin/companies/{compBId}", new { verified = true, published = true })).StatusCode);

        // 1. Member A publishes News/Insight -> appears on /public/insights with AuthorName
        using var insightForm = new MultipartFormDataContent();
        insightForm.Add(new StringContent("Solar Corridor Investment Launch"), "Title");
        insightForm.Add(new StringContent("News"), "Category");
        insightForm.Add(new StringContent("2027-03-10"), "Date");
        insightForm.Add(new StringContent("Member energy consortium launches regional project."), "Body");
        var insightPng = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
        insightPng.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
        insightForm.Add(insightPng, "Image", "news.png");

        var createInsightRes = await memberAClient.PostAsync("/api/v1/portal/insights", insightForm);
        Assert.Equal(HttpStatusCode.Created, createInsightRes.StatusCode);
        var createdInsight = (await createInsightRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("article");
        var insightId = createdInsight.GetProperty("id").GetString()!;
        var insightSlug = createdInsight.GetProperty("slug").GetString()!;
        Assert.Equal("EnergyHub Kft.", createdInsight.GetProperty("authorName").GetString());

        var pubInsightRes = await anonClient.GetAsync($"/api/v1/public/insights/{insightSlug}");
        Assert.Equal(HttpStatusCode.OK, pubInsightRes.StatusCode);
        Assert.Equal("EnergyHub Kft.", (await pubInsightRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("article").GetProperty("authorName").GetString());

        // Member B cannot delete Member A's insight
        Assert.Equal(HttpStatusCode.Forbidden, (await memberBClient.DeleteAsync($"/api/v1/portal/insights/{insightId}")).StatusCode);

        // 2. Member A promotes an Event -> appears on /public/events with AuthorName
        using var eventForm = new MultipartFormDataContent();
        eventForm.Add(new StringContent("Clean Grid B2B Matchmaking"), "Title");
        eventForm.Add(new StringContent("Forum"), "Type");
        eventForm.Add(new StringContent("2027-06-18"), "Date");
        eventForm.Add(new StringContent("09:00-13:00"), "Time");
        eventForm.Add(new StringContent("Baku"), "City");
        eventForm.Add(new StringContent("Caspian Hub"), "Venue");
        eventForm.Add(new StringContent("Member-led technical dialogue on renewables."), "Body");
        var eventPng = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
        eventPng.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
        eventForm.Add(eventPng, "Image", "event.png");

        var createEventRes = await memberAClient.PostAsync("/api/v1/portal/events", eventForm);
        Assert.Equal(HttpStatusCode.Created, createEventRes.StatusCode);
        var createdEvent = (await createEventRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("event");
        var eventId = createdEvent.GetProperty("id").GetString()!;
        var eventSlug = createdEvent.GetProperty("slug").GetString()!;
        Assert.Equal("EnergyHub Kft.", createdEvent.GetProperty("authorName").GetString());

        var pubEventRes = await anonClient.GetAsync($"/api/v1/public/events/{eventSlug}");
        Assert.Equal(HttpStatusCode.OK, pubEventRes.StatusCode);
        Assert.Equal("EnergyHub Kft.", (await pubEventRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("event").GetProperty("authorName").GetString());

        Assert.Equal(HttpStatusCode.Forbidden, (await memberBClient.DeleteAsync($"/api/v1/portal/events/{eventId}")).StatusCode);

        // 3. Member A publishes a Tender targeting "ICT" -> notifies Member B (notifiedCount >= 1) and Member B sees matchesMySector = true
        var createTenderRes = await memberAClient.PostAsJsonAsync("/api/v1/portal/tenders", new
        {
            title = "Smart Grid Telemetry Partner Needed",
            requestType = "Partner Search",
            targetSectors = new[] { "ICT" },
            description = "Looking for an ICT company to deploy IoT telemetry across solar arrays.",
            budgetOrScale = "EUR 120,000",
            deadline = "2027-05-01",
            contactEmail = "tenders@energyhub.test"
        });
        Assert.Equal(HttpStatusCode.Created, createTenderRes.StatusCode);
        var tenderJson = await createTenderRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(tenderJson.GetProperty("notifiedCount").GetInt32() >= 1);
        var tenderId = tenderJson.GetProperty("tender").GetProperty("id").GetString()!;

        var memberBTendersRes = await (await memberBClient.GetAsync("/api/v1/portal/tenders")).Content.ReadFromJsonAsync<JsonElement>();
        var matchedTender = memberBTendersRes.GetProperty("tenders").EnumerateArray()
            .First(t => t.GetProperty("id").GetString() == tenderId);
        Assert.True(matchedTender.GetProperty("matchesMySector").GetBoolean());

        Assert.Equal(HttpStatusCode.Forbidden, (await memberBClient.DeleteAsync($"/api/v1/portal/tenders/{tenderId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.PatchAsJsonAsync($"/api/v1/portal/tenders/{tenderId}/status", new { status = "CLOSED" })).StatusCode);

        // 4. Member A sends an Inquiry to Admin -> Admin updates note -> Member A sees it in /portal/inquiries
        using var inquiryForm = new MultipartFormDataContent();
        inquiryForm.Add(new StringContent("Introductions"), "category");
        inquiryForm.Add(new StringContent("Ministry meeting facilitation request"), "subject");
        inquiryForm.Add(new StringContent("We would appreciate an introduction to energy regulators in Baku."), "message");
        var pdfBytes = new ByteArrayContent("%PDF-1.4\n%test"u8.ToArray());
        pdfBytes.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/pdf");
        inquiryForm.Add(pdfBytes, "files", "brief.pdf");

        var createInquiryRes = await memberAClient.PostAsync("/api/v1/portal/inquiries", inquiryForm);
        Assert.Equal(HttpStatusCode.Created, createInquiryRes.StatusCode);
        var inquiryId = (await createInquiryRes.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("inquiry").GetProperty("id").GetString()!;

        var adminInqList = await (await adminClient.GetAsync("/api/v1/admin/submissions?category=MEMBER_INQUIRY")).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains(adminInqList.GetProperty("submissions").EnumerateArray(), s => s.GetProperty("id").GetString() == inquiryId);

        Assert.Equal(HttpStatusCode.OK, (await adminClient.PatchAsJsonAsync($"/api/v1/admin/submissions/{inquiryId}", new
        {
            status = "APPROVED",
            adminNote = "Introduction scheduled for Tuesday morning."
        })).StatusCode);

        var memberAInqList = await (await memberAClient.GetAsync("/api/v1/portal/inquiries")).Content.ReadFromJsonAsync<JsonElement>();
        var myInq = memberAInqList.GetProperty("inquiries").EnumerateArray().First(s => s.GetProperty("id").GetString() == inquiryId);
        Assert.Equal("Introduction scheduled for Tuesday morning.", myInq.GetProperty("adminNote").GetString());

        // 5. Member A creates an Exclusive Member Offer -> Member B sees it; Member B cannot delete it
        using var offerForm = new MultipartFormDataContent();
        offerForm.Add(new StringContent("25% Off Energy Audit Consulting"), "Title");
        offerForm.Add(new StringContent("Commercial Energy Audit"), "ProductOrService");
        offerForm.Add(new StringContent("25% OFF"), "DiscountLabel");
        offerForm.Add(new StringContent("AZCHAM25"), "PromoCode");
        offerForm.Add(new StringContent("Exclusive discount for fellow AZCHAM member companies."), "Description");
        offerForm.Add(new StringContent("2027-12-31"), "ValidUntil");
        offerForm.Add(new StringContent("https://energyhub.example.hu/audit"), "Website");
        var offerPng = new ByteArrayContent([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
        offerPng.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/png");
        offerForm.Add(offerPng, "Image", "offer.png");

        var createOfferRes = await memberAClient.PostAsync("/api/v1/portal/offers", offerForm);
        Assert.Equal(HttpStatusCode.Created, createOfferRes.StatusCode);
        var offerId = (await createOfferRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("offer").GetProperty("id").GetString()!;

        var memberBOffers = await (await memberBClient.GetAsync("/api/v1/portal/offers")).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains(memberBOffers.GetProperty("offers").EnumerateArray(), o => o.GetProperty("id").GetString() == offerId);
        Assert.Equal(HttpStatusCode.Forbidden, (await memberBClient.DeleteAsync($"/api/v1/portal/offers/{offerId}")).StatusCode);

        // Clean up all created files & records
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.DeleteAsync($"/api/v1/portal/insights/{insightId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.DeleteAsync($"/api/v1/portal/events/{eventId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.DeleteAsync($"/api/v1/portal/tenders/{tenderId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await memberAClient.DeleteAsync($"/api/v1/portal/offers/{offerId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/submissions/{inquiryId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/companies/{compAId}")).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await adminClient.DeleteAsync($"/api/v1/admin/companies/{compBId}")).StatusCode);
    }
}
