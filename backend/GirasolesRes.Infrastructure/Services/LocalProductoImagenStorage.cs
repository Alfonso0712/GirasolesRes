using GirasolesRes.Application.Interfaces.Services;
using Microsoft.Extensions.Configuration;

namespace GirasolesRes.Infrastructure.Services;

public class LocalProductoImagenStorage : IProductoImagenStorage
{
    public const string SubcarpetaProductos = "productos";
    public const string PrefijoUrlPublica = "/api/uploads/productos/";
    private readonly string _carpetaProductos;

    public LocalProductoImagenStorage(IConfiguration configuration)
    {
        var rutaBase = ResolverRutaBase(configuration);
        _carpetaProductos = Path.Combine(rutaBase, SubcarpetaProductos);
    }

    public static string ResolverRutaBase(IConfiguration configuration)
    {
        var configured = configuration["Uploads:Path"];
        var relativaOAbsoluta = string.IsNullOrWhiteSpace(configured) ? "uploads" : configured.Trim();
        return Path.IsPathRooted(relativaOAbsoluta)
            ? relativaOAbsoluta
            : Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), relativaOAbsoluta));
    }

    public async Task<string> GuardarImagenAsync(byte[] contenido, string extension, CancellationToken cancellationToken = default)
    {
        Directory.CreateDirectory(_carpetaProductos);
        var extSegura = extension.StartsWith('.') ? extension.ToLowerInvariant() : $".{extension.ToLowerInvariant()}";
        var nombreArchivo = $"{Guid.NewGuid():N}{extSegura}";
        var rutaCompleta = Path.Combine(_carpetaProductos, nombreArchivo);

        await File.WriteAllBytesAsync(rutaCompleta, contenido, cancellationToken);
        return $"{PrefijoUrlPublica}{nombreArchivo}";
    }

    public Task EliminarImagenAsync(string? imagenUrl, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(imagenUrl))
        {
            return Task.CompletedTask;
        }

        var nombreArchivo = Path.GetFileName(imagenUrl.Trim());
        if (string.IsNullOrWhiteSpace(nombreArchivo))
        {
            return Task.CompletedTask;
        }

        var rutaCompleta = Path.Combine(_carpetaProductos, nombreArchivo);
        var rutaNormalizada = Path.GetFullPath(rutaCompleta);
        var carpetaNormalizada = Path.GetFullPath(_carpetaProductos);

        if (rutaNormalizada.StartsWith(carpetaNormalizada, StringComparison.OrdinalIgnoreCase) &&
            File.Exists(rutaNormalizada))
        {
            File.Delete(rutaNormalizada);
        }

        return Task.CompletedTask;
    }
}
