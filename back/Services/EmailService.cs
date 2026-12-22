using System.Net;
using System.Net.Mail;
using AzChamber.Api.Config;
using AzChamber.Api.Middlewares;
using Microsoft.Extensions.Options;

namespace AzChamber.Api.Services;

public sealed record EmailDispatchResult(bool Sent, string Mode);

public sealed class EmailService(
    IOptions<SmtpSettings> options,
    IWebHostEnvironment env,
    ILogger<EmailService> logger)
{
    private readonly SmtpSettings _smtp = options.Value;

    public string BuildFrontendUrl(string relativePath)
    {
        var baseUrl = string.IsNullOrWhiteSpace(_smtp.FrontendBaseUrl)
            ? "http://localhost:3000"
            : _smtp.FrontendBaseUrl.Trim().TrimEnd('/');
        var suffix = relativePath.StartsWith('/') ? relativePath : "/" + relativePath;
        return $"{baseUrl}{suffix}";
    }

    public Task<EmailDispatchResult> SendPasswordSetupEmailAsync(
        string toEmail,
        string companyName,
        string setupUrl,
        CancellationToken ct = default)
    {
        var safeCompany = WebUtility.HtmlEncode(companyName);
        var safeUrl = WebUtility.HtmlEncode(setupUrl);
        var subject = "AZCHAM Membership Approved — Create Your Password";
        var html = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0b1e38;line-height:1.6;">
              <h2 style="margin-bottom:12px;">Your AZCHAM Membership Application Has Been Approved</h2>
              <p>Dear <strong>{safeCompany}</strong> team,</p>
              <p>Your membership application with the Azerbaijan Chamber of Commerce in Hungary (AZCHAM) has been approved by our secretariat.</p>
              <p>To activate your Member Portal account, please create a password using the link below (valid for 48 hours):</p>
              <p style="margin:24px 0;">
                <a href="{safeUrl}" style="display:inline-block;padding:12px 24px;background:#0b1e38;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:600;">
                  Create Password &amp; Activate Account
                </a>
              </p>
              <p style="font-size:13px;color:#475569;">Or copy this link into your browser:<br />{safeUrl}</p>
              <p style="font-size:13px;color:#475569;">Once your password is set, you will receive a direct link to sign in to the AZCHAM Member Portal.</p>
            </div>
            """;

        return SendHtmlAsync(toEmail, subject, html, ct);
    }

    public Task<EmailDispatchResult> SendAccountReadyEmailAsync(
        string toEmail,
        string companyName,
        string loginUrl,
        CancellationToken ct = default)
    {
        var safeCompany = WebUtility.HtmlEncode(companyName);
        var safeEmail = WebUtility.HtmlEncode(toEmail);
        var safeUrl = WebUtility.HtmlEncode(loginUrl);
        var subject = "Your AZCHAM Member Portal Account Is Ready";
        var html = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0b1e38;line-height:1.6;">
              <h2 style="margin-bottom:12px;">Your Password Has Been Created</h2>
              <p>Dear <strong>{safeCompany}</strong> team,</p>
              <p>Your password is set and your AZCHAM Member Portal account (<strong>{safeEmail}</strong>) is now active.</p>
              <p>Use the link below to sign in to the Member Portal:</p>
              <p style="margin:24px 0;">
                <a href="{safeUrl}" style="display:inline-block;padding:12px 24px;background:#0b1e38;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:600;">
                  Sign In to Member Portal
                </a>
              </p>
              <p style="font-size:13px;color:#475569;">Login page: {safeUrl}</p>
            </div>
            """;

        return SendHtmlAsync(toEmail, subject, html, ct);
    }

    public async Task<int> SendTenderNotificationAsync(
        IReadOnlyCollection<string> recipientEmails,
        string senderCompanyName,
        string tenderTitle,
        string requestType,
        IReadOnlyCollection<string> targetSectors,
        string description,
        string contactEmail,
        string portalTendersUrl,
        CancellationToken ct = default)
    {
        if (recipientEmails.Count == 0) return 0;

        var safeSender = WebUtility.HtmlEncode(senderCompanyName);
        var safeTitle = WebUtility.HtmlEncode(tenderTitle);
        var safeType = WebUtility.HtmlEncode(requestType);
        var safeSectors = WebUtility.HtmlEncode(string.Join(", ", targetSectors));
        var safeDesc = WebUtility.HtmlEncode(description.Length > 600 ? description[..600] + "…" : description);
        var safeContact = WebUtility.HtmlEncode(contactEmail);
        var safeUrl = WebUtility.HtmlEncode(portalTendersUrl);

        var subject = $"[AZCHAM Member Tender] {requestType}: {tenderTitle}";
        var html = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;color:#0b1e38;line-height:1.6;">
              <p style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#a5822a;font-weight:700;margin-bottom:6px;">
                AZCHAM Member Tender &amp; Partner Notice
              </p>
              <h2 style="margin-top:0;margin-bottom:12px;">{safeTitle}</h2>
              <p><strong>{safeSender}</strong> published a new <strong>{safeType}</strong> notice targeting members in: <strong>{safeSectors}</strong>.</p>
              <p style="background:#f8fafc;border-left:3px solid #a5822a;padding:12px 16px;white-space:pre-line;">{safeDesc}</p>
              <p><strong>Direct contact:</strong> <a href="mailto:{safeContact}">{safeContact}</a></p>
              <p style="margin:24px 0;">
                <a href="{safeUrl}" style="display:inline-block;padding:12px 22px;background:#0b1e38;color:#ffffff;text-decoration:none;border-radius:4px;font-weight:600;">
                  View in Member Portal
                </a>
              </p>
            </div>
            """;

        var sentCount = 0;
        foreach (var email in recipientEmails.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            if (string.IsNullOrWhiteSpace(email)) continue;
            try
            {
                var res = await SendHtmlAsync(email.Trim(), subject, html, ct);
                if (res.Sent) sentCount++;
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Failed to deliver tender notification email to {Email}", email);
            }
        }
        return sentCount;
    }

    public Task<EmailDispatchResult> SendMemberInquiryNotificationAsync(
        string adminEmail,
        string companyName,
        string senderEmail,
        string category,
        string inquirySubject,
        string message,
        CancellationToken ct = default)
    {
        var safeCompany = WebUtility.HtmlEncode(companyName);
        var safeSenderEmail = WebUtility.HtmlEncode(senderEmail);
        var safeCat = WebUtility.HtmlEncode(category);
        var safeSubj = WebUtility.HtmlEncode(inquirySubject);
        var safeMsg = WebUtility.HtmlEncode(message.Length > 1000 ? message[..1000] + "…" : message);
        var subject = $"[AZCHAM Member Inquiry] {category}: {inquirySubject}";
        var html = $"""
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0b1e38;line-height:1.6;">
              <h2 style="margin-bottom:12px;">New Inquiry From Member Portal</h2>
              <p><strong>Member company:</strong> {safeCompany} ({safeSenderEmail})</p>
              <p><strong>Category:</strong> {safeCat}</p>
              <p><strong>Subject:</strong> {safeSubj}</p>
              <p style="background:#f8fafc;border-left:3px solid #0b1e38;padding:12px 16px;white-space:pre-line;">{safeMsg}</p>
              <p style="font-size:13px;color:#475569;">Review and respond inside Admin Panel &rarr; Submissions (Member Inquiries).</p>
            </div>
            """;

        return SendHtmlAsync(adminEmail, subject, html, ct);
    }

    private async Task<EmailDispatchResult> SendHtmlAsync(string toEmail, string subject, string htmlBody, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(_smtp.Host))
        {
            using var msg = new MailMessage
            {
                From = new MailAddress(
                    string.IsNullOrWhiteSpace(_smtp.FromEmail) ? "no-reply@azchamber.hu" : _smtp.FromEmail.Trim(),
                    string.IsNullOrWhiteSpace(_smtp.FromName) ? "AZCHAM Secretariat" : _smtp.FromName.Trim()),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true,
            };
            msg.To.Add(new MailAddress(toEmail));

            using var client = new SmtpClient(_smtp.Host.Trim(), _smtp.Port > 0 ? _smtp.Port : 587)
            {
                EnableSsl = _smtp.EnableSsl,
            };
            if (!string.IsNullOrWhiteSpace(_smtp.Username))
            {
                client.Credentials = new NetworkCredential(_smtp.Username.Trim(), _smtp.Password ?? string.Empty);
            }

            await client.SendMailAsync(msg, ct);
            logger.LogInformation("Sent email \"{Subject}\" to {Email} via SMTP {Host}", subject, toEmail, _smtp.Host);
            return new EmailDispatchResult(true, "smtp");
        }

        if (env.IsEnvironment("Testing"))
        {
            return new EmailDispatchResult(true, "testing");
        }

        if (!env.IsDevelopment())
        {
            throw new AppException(503, "Email delivery (Smtp:Host) is not configured on the server.");
        }

        var outboxDir = Path.Combine(env.ContentRootPath, "uploads", "outbox");
        Directory.CreateDirectory(outboxDir);
        var filePath = Path.Combine(outboxDir, $"{DateTime.UtcNow:yyyyMMddHHmmssfff}-{Guid.NewGuid():N}.html");
        var envelope = $"<!-- To: {toEmail} | Subject: {subject} -->\n{htmlBody}";
        await File.WriteAllTextAsync(filePath, envelope, ct);
        logger.LogInformation("SMTP host not configured; wrote dev email \"{Subject}\" for {Email} to {OutboxFile}", subject, toEmail, filePath);
        return new EmailDispatchResult(false, "dev-outbox");
    }
}
