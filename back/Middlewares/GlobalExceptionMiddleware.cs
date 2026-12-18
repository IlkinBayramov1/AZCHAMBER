using System.Net;
using System.Text.Json;

namespace AzChamber.Api.Middlewares;

public sealed class AppException(int statusCode, string message, object? details = null) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
    public object? Details { get; } = details;
}

public sealed class GlobalExceptionMiddleware(
    RequestDelegate next,
    ILogger<GlobalExceptionMiddleware> logger,
    IHostEnvironment env)
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (AppException ex)
        {
            await WriteErrorAsync(context, ex.StatusCode, ex.Message, ex.Details);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception");
            var msg = env.IsDevelopment() ? ex.Message : "Internal server error";
            await WriteErrorAsync(context, (int)HttpStatusCode.InternalServerError, msg);
        }
    }

    private static async Task WriteErrorAsync(HttpContext context, int status, string message, object? details = null)
    {
        if (context.Response.HasStarted) return;
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsync(JsonSerializer.Serialize(new { ok = false, message, details }, JsonOpts));
    }
}
