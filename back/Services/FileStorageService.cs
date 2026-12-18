using AzChamber.Api.Middlewares;

namespace AzChamber.Api.Services;

public sealed class FileStorageService(IWebHostEnvironment env)
{
    private const long MaxFileBytes = 5 * 1024 * 1024;
    private const int MaxFiles = 5;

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

    public string UploadsDir => Path.Combine(env.ContentRootPath, "uploads");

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
}
