namespace GirasolesRes.Domain.Common;

public static class EtiquetasProducto
{
    public const int MaxLongitudDescripcion = 160;

    public static readonly IReadOnlyList<string> Permitidas = new[]
    {
        "picante",
        "vegetariano",
        "vegano",
        "sin gluten",
        "contiene gluten",
        "contiene frutos secos",
        "contiene lácteos",
        "contiene mariscos"
    };

    private static readonly Dictionary<string, string> MapaCanonico =
        Permitidas.ToDictionary(e => e.ToLowerInvariant(), e => e, StringComparer.OrdinalIgnoreCase);

    public static bool TryNormalizar(string? valor, out string canonica)
    {
        canonica = string.Empty;
        if (string.IsNullOrWhiteSpace(valor)) return false;
        var limpia = StringNormalizer.LimpiarEspacios(valor).ToLowerInvariant();
        if (MapaCanonico.TryGetValue(limpia, out var encontrada))
        {
            canonica = encontrada;
            return true;
        }
        return false;
    }

    public static (bool EsValido, List<string> Normalizadas, string? EtiquetaInvalida) ValidarYNormalizar(
        IEnumerable<string>? etiquetas)
    {
        var resultado = new List<string>();
        if (etiquetas is null)
        {
            return (true, resultado, null);
        }

        var vistas = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var raw in etiquetas)
        {
            if (string.IsNullOrWhiteSpace(raw)) continue;
            if (!TryNormalizar(raw, out var canonica))
            {
                return (false, resultado, raw.Trim());
            }

            if (vistas.Add(canonica))
            {
                resultado.Add(canonica);
            }
        }

        return (true, resultado, null);
    }
}
