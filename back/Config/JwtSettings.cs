namespace AzChamber.Api.Config;

public sealed class JwtSettings
{
    public string Secret { get; set; } = string.Empty;
    public string Issuer { get; set; } = "azchamber";
    public string Audience { get; set; } = "azchamber-client";
    public int ExpiresDays { get; set; } = 7;
}
