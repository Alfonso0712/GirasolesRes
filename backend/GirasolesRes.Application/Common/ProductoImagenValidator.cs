namespace GirasolesRes.Application.Common;

public static class ProductoImagenValidator
{
    public const int MaxTamanoBytes = 2 * 1024 * 1024; // 2 MB

    /// <summary>
    /// Valida el tamaño máximo (2 MB) y la firma binaria (magic bytes) para JPEG, PNG o WebP.
    /// </summary>
    public static (bool EsValido, string? Extension, string? MensajeError) ValidarContenido(byte[]? bytes)
    {
        if (bytes == null || bytes.Length == 0)
        {
            return (false, null, "Seleccione una imagen válida en formato JPEG, PNG o WebP.");
        }

        if (bytes.Length > MaxTamanoBytes)
        {
            return (false, null, "La imagen no puede superar los 2 MB.");
        }

        // JPEG: FF D8 FF
        if (bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF)
        {
            return (true, ".jpg", null);
        }

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if (bytes.Length >= 8 &&
            bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47 &&
            bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A)
        {
            return (true, ".png", null);
        }

        // WebP: RIFF....WEBP
        if (bytes.Length >= 12 &&
            bytes[0] == (byte)'R' && bytes[1] == (byte)'I' && bytes[2] == (byte)'F' && bytes[3] == (byte)'F' &&
            bytes[8] == (byte)'W' && bytes[9] == (byte)'E' && bytes[10] == (byte)'B' && bytes[11] == (byte)'P')
        {
            return (true, ".webp", null);
        }

        return (false, null, "Formato de imagen no admitido. Solo se permiten archivos JPEG, PNG o WebP.");
    }
}
