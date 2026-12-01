namespace GirasolesRes.Application.Interfaces.Services;

public interface IProductoImagenStorage
{
    Task<string> GuardarImagenAsync(byte[] contenido, string extension, CancellationToken cancellationToken = default);
    Task EliminarImagenAsync(string? imagenUrl, CancellationToken cancellationToken = default);
}
