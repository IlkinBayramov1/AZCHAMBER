namespace AzChamber.Api.Data;

public sealed record FaqPageCategory(string Key, string Label);

public static class FaqConstants
{
    public static readonly FaqPageCategory[] Pages =
    [
        new("home", "Home"),
        new("about", "About us"),
        new("membership", "Membership"),
        new("services", "Services"),
        new("trade", "Business & trade"),
        new("invest", "Investment"),
        new("doing-business", "Doing business"),
        new("partnerships", "Partnerships"),
        new("sectors", "Sectors"),
        new("resources", "Resources"),
        new("country-network", "Our network"),
        new("events", "Events"),
        new("contact", "Contact"),
    ];

    public static readonly HashSet<string> ValidKeys = new(Pages.Select(p => p.Key), StringComparer.OrdinalIgnoreCase);

    public static string? NormalizeKey(string? key)
    {
        if (string.IsNullOrWhiteSpace(key)) return null;
        var trimmed = key.Trim().ToLowerInvariant();
        return ValidKeys.Contains(trimmed) ? trimmed : null;
    }
}
