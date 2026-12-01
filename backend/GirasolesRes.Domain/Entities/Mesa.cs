using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using GirasolesRes.Domain.Enums;

namespace GirasolesRes.Domain.Entities;

public class Mesa
{
    public Guid Id_Mesa { get; private set; }
    public string Mes_Nombre { get; private set; } = string.Empty;
    public string Mes_NombreNormalizado { get; private set; } = string.Empty;
    public EstadoOcupacionMesa Mes_Ocupacion { get; private set; } = EstadoOcupacionMesa.Libre;
    public bool Mes_Activa { get; private set; } = true;
    public int? Mes_Capacidad { get; private set; }
    public string? Mes_Zona { get; private set; }
    public DateTime Mes_FechaCreacionUtc { get; private set; }
    public DateTime? Mes_FechaActualizacionUtc { get; private set; }

    // Constructor privado para EF Core
    private Mesa() { }

    public Mesa(string mesNombre, int? mesCapacidad = null, string? mesZona = null)
    {
        Id_Mesa = Guid.NewGuid();
        Mes_Nombre = LimpiarEspacios(mesNombre);
        Mes_NombreNormalizado = NormalizarNombre(Mes_Nombre);
        Mes_Ocupacion = EstadoOcupacionMesa.Libre;
        Mes_Activa = true;
        Mes_Capacidad = mesCapacidad;
        Mes_Zona = NormalizarZonaOpcional(mesZona);
        Mes_FechaCreacionUtc = DateTime.UtcNow;
    }

    public void ActualizarNombre(string nuevoNombre)
    {
        Mes_Nombre = LimpiarEspacios(nuevoNombre);
        Mes_NombreNormalizado = NormalizarNombre(Mes_Nombre);
        Mes_FechaActualizacionUtc = DateTime.UtcNow;
    }

    public void ActualizarCapacidadYZona(int? capacidad, string? zona)
    {
        Mes_Capacidad = capacidad;
        Mes_Zona = NormalizarZonaOpcional(zona);
        Mes_FechaActualizacionUtc = DateTime.UtcNow;
    }

    private static string? NormalizarZonaOpcional(string? zona)
    {
        if (string.IsNullOrWhiteSpace(zona)) return null;
        var limpia = LimpiarEspacios(zona);
        return string.IsNullOrWhiteSpace(limpia) ? null : limpia;
    }

    public void CambiarActiva(bool activa)
    {
        if (!activa && Mes_Ocupacion == EstadoOcupacionMesa.Ocupada)
        {
            throw new InvalidOperationException("No se puede desactivar una mesa ocupada.");
        }

        Mes_Activa = activa;
        Mes_FechaActualizacionUtc = DateTime.UtcNow;
    }

    public void CambiarOcupacion(EstadoOcupacionMesa nuevaOcupacion)
    {
        Mes_Ocupacion = nuevaOcupacion;
        Mes_FechaActualizacionUtc = DateTime.UtcNow;
    }

    public static string LimpiarEspacios(string texto) => Common.StringNormalizer.LimpiarEspacios(texto);

    public static string NormalizarNombre(string texto) => Common.StringNormalizer.NormalizarMayusculas(texto);
}
