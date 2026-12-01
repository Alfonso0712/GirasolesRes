using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using GirasolesRes.Application.Common;

namespace GirasolesRes.Application.DTOs.Mesas;

public class ActualizarMesaRequest : IValidatableObject
{
    [JsonPropertyName("nombre")]
    public string Nombre { get; set; } = string.Empty;

    [JsonPropertyName("capacidad")]
    public int? Capacidad { get; set; }

    [JsonPropertyName("zona")]
    public string? Zona { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var nombreLimpio = MesaValidationHelper.LimpiarEspacios(Nombre);

        if (string.IsNullOrWhiteSpace(nombreLimpio))
        {
            yield return new ValidationResult(MensajesCatalogo.MSG_81, new[] { nameof(Nombre) });
        }
        else if (nombreLimpio.Length < 1 || nombreLimpio.Length > 20 ||
                 !Regex.IsMatch(nombreLimpio, @"^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s\-.]+$"))
        {
            yield return new ValidationResult(MensajesCatalogo.MSG_82, new[] { nameof(Nombre) });
        }

        if (Capacidad.HasValue && (Capacidad.Value < 1 || Capacidad.Value > 50))
        {
            yield return new ValidationResult(
                "La capacidad de la mesa debe ser un número entre 1 y 50 personas.",
                new[] { nameof(Capacidad) });
        }

        if (!string.IsNullOrWhiteSpace(Zona))
        {
            var zonaLimpia = MesaValidationHelper.LimpiarEspacios(Zona);
            if (zonaLimpia.Length > 40 || !Regex.IsMatch(zonaLimpia, @"^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ\s\-.]+$"))
            {
                yield return new ValidationResult(
                    "La zona de la mesa debe tener como máximo 40 caracteres válidos.",
                    new[] { nameof(Zona) });
            }
        }
    }
}
