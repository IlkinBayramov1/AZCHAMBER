namespace AzChamber.Api.Config;

public sealed class SmtpSettings
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public bool EnableSsl { get; set; } = true;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FromEmail { get; set; } = "no-reply@azchamber.hu";
    public string FromName { get; set; } = "AZCHAM Secretariat";
    public string FrontendBaseUrl { get; set; } = "http://localhost:3000";
}
