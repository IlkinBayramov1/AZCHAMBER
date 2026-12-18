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
}
