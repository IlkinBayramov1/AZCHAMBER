using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AzChamber.Api.Config;
using AzChamber.Api.Models;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace AzChamber.Api.Services;

public sealed class TokenService(IOptions<JwtSettings> jwtOptions, IHostEnvironment env)
{
    public const string CookieName = "azc_token";
    private readonly JwtSettings _jwt = jwtOptions.Value;

    public void SetAuthCookie(HttpResponse response, User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim("sub", user.Id),
            new Claim("email", user.Email),
            new Claim("role", user.Role.ToString()),
        };

        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddDays(_jwt.ExpiresDays),
            signingCredentials: creds
        );

        var tokenString = new JwtSecurityTokenHandler().WriteToken(token);

        response.Cookies.Append(CookieName, tokenString, new CookieOptions
        {
            HttpOnly = true,
            Secure = env.IsProduction(),
            SameSite = SameSiteMode.Lax,
            Path = "/",
            Expires = DateTimeOffset.UtcNow.AddDays(_jwt.ExpiresDays),
        });
    }

    public void ClearAuthCookie(HttpResponse response)
    {
        response.Cookies.Delete(CookieName, new CookieOptions
        {
            HttpOnly = true,
            Secure = env.IsProduction(),
            SameSite = SameSiteMode.Lax,
            Path = "/",
        });
    }
}
