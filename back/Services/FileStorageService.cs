using AzChamber.Api.Middlewares;

namespace AzChamber.Api.Services;

public sealed class FileStorageService(IWebHostEnvironment env)
{
    private const long MaxFileBytes = 5 * 1024 * 1024;
    private const long MaxGalleryFileBytes = 10 * 1024 * 1024;
    private const long MaxPolicyFileBytes = 15 * 1024 * 1024;
    private const int MaxFiles = 5;

    private static readonly byte[] PdfMagicHeader = "%PDF-"u8.ToArray();

    private static readonly HashSet<string> AllowedExt = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"
    };

    private static readonly HashSet<string> AllowedMime = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/png",
        "image/jpeg"
    };

    private static readonly HashSet<string> AllowedPolicyMime = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "application/x-pdf"
    };

    public string UploadsDir => Path.Combine(env.ContentRootPath, "uploads");
    public string PolicyDocsDir => Path.Combine(UploadsDir, "documents");
    public string PartnerLogosDir => Path.Combine(UploadsDir, "partners");
    public string MemberLogosDir => Path.Combine(UploadsDir, "members");
    public string InsightImagesDir => Path.Combine(UploadsDir, "insights");
    public string EventImagesDir => Path.Combine(UploadsDir, "events");
    public string GalleryImagesDir => Path.Combine(UploadsDir, "gallery");
    public string OfferImagesDir => Path.Combine(UploadsDir, "offers");

    private static readonly byte[] PngMagic = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
    private static readonly byte[] JpegMagic = [0xFF, 0xD8, 0xFF];
    private static readonly byte[] RiffMagic = "RIFF"u8.ToArray();
    private static readonly byte[] WebpMagic = "WEBP"u8.ToArray();

    private static readonly Dictionary<string, string> LogoMimeByExt = new(StringComparer.OrdinalIgnoreCase)
    {
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp"
    };

    private static readonly HashSet<string> AllowedLogoMime = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/png", "image/jpeg", "image/pjpeg", "image/webp"
    };

    public async Task<List<string>> SaveFilesAsync(IFormFileCollection files, CancellationToken ct = default)
    {
        if (files.Count == 0) return new List<string>();
        if (files.Count > MaxFiles)
        {
            throw new AppException(400, $"Maximum {MaxFiles} files are allowed per submission.");
        }

        Directory.CreateDirectory(UploadsDir);
        var saved = new List<string>();

        foreach (var file in files)
        {
            if (file.Length == 0) continue;
            if (file.Length > MaxFileBytes)
            {
                throw new AppException(400, $"File \"{file.FileName}\" exceeds the 5 MB limit.");
            }

            var ext = Path.GetExtension(file.FileName);
            if (!AllowedExt.Contains(ext) || !AllowedMime.Contains(file.ContentType))
            {
                throw new AppException(400, "Only PDF, DOC/DOCX, PNG, and JPG files up to 5 MB are allowed.");
            }

            var safeName = $"{Guid.NewGuid()}{ext.ToLowerInvariant()}";
            var destPath = Path.Combine(UploadsDir, safeName);

            await using var stream = File.Create(destPath);
            await file.CopyToAsync(stream, ct);
            saved.Add(safeName);
        }

        return saved;
    }

    public string? GetExistingFilePath(string filename)
    {
        var safeName = Path.GetFileName(filename);
        if (string.IsNullOrWhiteSpace(safeName)) return null;
        var fullPath = Path.Combine(UploadsDir, safeName);
        return File.Exists(fullPath) ? fullPath : null;
    }

    public void DeleteSubmissionFile(string? filename) => DeleteFileInDir(UploadsDir, filename);

    public async Task<string?> CopySubmissionImageToMemberLogoAsync(string? submissionFileName, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(submissionFileName)) return null;
        var sourcePath = GetExistingFilePath(submissionFileName);
        if (sourcePath is null) return null;

        var ext = Path.GetExtension(sourcePath).ToLowerInvariant();
        if (!LogoMimeByExt.ContainsKey(ext)) return null;

        await using var inputStream = File.OpenRead(sourcePath);
        var header = new byte[12];
        var read = await inputStream.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, ct);
        if (!HasValidLogoSignature(ext, header, read)) return null;

        Directory.CreateDirectory(MemberLogosDir);
        var safeName = $"{Guid.NewGuid()}{ext}";
        var destPath = Path.Combine(MemberLogosDir, safeName);

        try
        {
            await using var outputStream = File.Create(destPath);
            await outputStream.WriteAsync(header.AsMemory(0, read), ct);
            await inputStream.CopyToAsync(outputStream, ct);
        }
        catch
        {
            if (File.Exists(destPath)) File.Delete(destPath);
            throw;
        }

        return safeName;
    }

    public async Task<(string FileName, long FileSizeBytes)> SavePolicyPdfAsync(IFormFile file, CancellationToken ct = default)
    {
        if (file is null || file.Length == 0)
        {
            throw new AppException(400, "Please upload a non-empty PDF file.");
        }
        if (file.Length > MaxPolicyFileBytes)
        {
            throw new AppException(400, $"PDF file \"{file.FileName}\" exceeds the 15 MB limit.");
        }

        var ext = Path.GetExtension(file.FileName);
        if (!string.Equals(ext, ".pdf", StringComparison.OrdinalIgnoreCase) || !AllowedPolicyMime.Contains(file.ContentType))
        {
            throw new AppException(400, "Only valid PDF files (.pdf, application/pdf) up to 15 MB are allowed.");
        }

        await using var inputStream = file.OpenReadStream();
        var header = new byte[PdfMagicHeader.Length];
        var read = await inputStream.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, ct);
        if (read < PdfMagicHeader.Length || !header.AsSpan().SequenceEqual(PdfMagicHeader))
        {
            throw new AppException(400, "Uploaded file does not have a valid %PDF- file signature.");
        }

        Directory.CreateDirectory(PolicyDocsDir);
        var safeName = $"{Guid.NewGuid()}.pdf";
        var destPath = Path.Combine(PolicyDocsDir, safeName);

        try
        {
            await using var outputStream = File.Create(destPath);
            await outputStream.WriteAsync(header.AsMemory(0, read), ct);
            await inputStream.CopyToAsync(outputStream, ct);
        }
        catch
        {
            if (File.Exists(destPath)) File.Delete(destPath);
            throw;
        }

        return (safeName, file.Length);
    }

    public string? GetPolicyFilePath(string? fileName) => GetFilePathInDir(PolicyDocsDir, fileName);

    public void DeletePolicyFile(string? fileName) => DeleteFileInDir(PolicyDocsDir, fileName);

    public Task<string> SavePartnerLogoAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, PartnerLogosDir, ct);

    public (string FullPath, string ContentType)? ResolvePartnerLogo(string? fileName)
        => ResolveImageInDir(PartnerLogosDir, fileName);

    public void DeletePartnerLogo(string? fileName) => DeleteFileInDir(PartnerLogosDir, fileName);

    public Task<string> SaveMemberLogoAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, MemberLogosDir, ct);

    public (string FullPath, string ContentType)? ResolveMemberLogo(string? fileName)
        => ResolveImageInDir(MemberLogosDir, fileName);

    public void DeleteMemberLogo(string? fileName) => DeleteFileInDir(MemberLogosDir, fileName);

    public Task<string> SaveInsightImageAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, InsightImagesDir, ct);

    public (string FullPath, string ContentType)? ResolveInsightImage(string? fileName)
        => ResolveImageInDir(InsightImagesDir, fileName);

    public void DeleteInsightImage(string? fileName) => DeleteFileInDir(InsightImagesDir, fileName);

    public Task<string> SaveEventImageAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, EventImagesDir, ct);

    public (string FullPath, string ContentType)? ResolveEventImage(string? fileName)
        => ResolveImageInDir(EventImagesDir, fileName);

    public void DeleteEventImage(string? fileName) => DeleteFileInDir(EventImagesDir, fileName);

    public Task<string> SaveGalleryImageAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, GalleryImagesDir, ct, MaxGalleryFileBytes);

    public (string FullPath, string ContentType)? ResolveGalleryImage(string? fileName)
        => ResolveImageInDir(GalleryImagesDir, fileName);

    public void DeleteGalleryImage(string? fileName) => DeleteFileInDir(GalleryImagesDir, fileName);

    public Task<string> SaveOfferImageAsync(IFormFile file, CancellationToken ct = default)
        => SaveRasterLogoAsync(file, OfferImagesDir, ct);

    public (string FullPath, string ContentType)? ResolveOfferImage(string? fileName)
        => ResolveImageInDir(OfferImagesDir, fileName);

    public void DeleteOfferImage(string? fileName) => DeleteFileInDir(OfferImagesDir, fileName);

    private static async Task<string> SaveRasterLogoAsync(IFormFile file, string targetDir, CancellationToken ct, long maxBytes = MaxFileBytes)
    {
        if (file is null || file.Length == 0)
        {
            throw new AppException(400, "Please upload a non-empty image file.");
        }
        if (file.Length > maxBytes)
        {
            var limitMb = maxBytes / (1024 * 1024);
            throw new AppException(400, $"Image file \"{file.FileName}\" exceeds the {limitMb} MB limit.");
        }

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!LogoMimeByExt.ContainsKey(ext) || !AllowedLogoMime.Contains(file.ContentType))
        {
            var limitMb = maxBytes / (1024 * 1024);
            throw new AppException(400, $"Only PNG, JPG, or WEBP images up to {limitMb} MB are allowed.");
        }

        await using var inputStream = file.OpenReadStream();
        var header = new byte[12];
        var read = await inputStream.ReadAtLeastAsync(header, header.Length, throwOnEndOfStream: false, ct);

        if (!HasValidLogoSignature(ext, header, read))
        {
            throw new AppException(400, "Uploaded image does not match a valid PNG, JPEG, or WEBP file signature.");
        }

        Directory.CreateDirectory(targetDir);
        var safeName = $"{Guid.NewGuid()}{ext}";
        var destPath = Path.Combine(targetDir, safeName);

        try
        {
            await using var outputStream = File.Create(destPath);
            await outputStream.WriteAsync(header.AsMemory(0, read), ct);
            await inputStream.CopyToAsync(outputStream, ct);
        }
        catch
        {
            if (File.Exists(destPath)) File.Delete(destPath);
            throw;
        }

        return safeName;
    }

    private static (string FullPath, string ContentType)? ResolveImageInDir(string dir, string? fileName)
    {
        var fullPath = GetFilePathInDir(dir, fileName);
        if (fullPath is null) return null;
        var ext = Path.GetExtension(fullPath);
        var mime = LogoMimeByExt.GetValueOrDefault(ext, "application/octet-stream");
        return (fullPath, mime);
    }

    private static bool HasValidLogoSignature(string ext, byte[] header, int read) => ext switch
    {
        ".png" => read >= PngMagic.Length && header.AsSpan(0, PngMagic.Length).SequenceEqual(PngMagic),
        ".jpg" or ".jpeg" => read >= JpegMagic.Length && header.AsSpan(0, JpegMagic.Length).SequenceEqual(JpegMagic),
        ".webp" => read >= 12
            && header.AsSpan(0, RiffMagic.Length).SequenceEqual(RiffMagic)
            && header.AsSpan(8, WebpMagic.Length).SequenceEqual(WebpMagic),
        _ => false
    };

    private static string? GetFilePathInDir(string dir, string? fileName)
    {
        var safeName = Path.GetFileName(fileName);
        if (string.IsNullOrWhiteSpace(safeName)) return null;
        var fullPath = Path.Combine(dir, safeName);
        return File.Exists(fullPath) ? fullPath : null;
    }

    private static void DeleteFileInDir(string dir, string? fileName)
    {
        var fullPath = GetFilePathInDir(dir, fileName);
        if (fullPath is null) return;
        try
        {
            File.Delete(fullPath);
        }
        catch (IOException)
        {
            // Ignore transient file lock on cleanup
        }
    }
}
