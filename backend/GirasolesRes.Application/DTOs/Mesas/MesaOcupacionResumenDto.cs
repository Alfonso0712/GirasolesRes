namespace GirasolesRes.Application.DTOs.Mesas;

public record MesaOcupacionResumenDto(
    Guid MesaId,
    DateTime OcupadaDesde,
    decimal TotalConsumo,
    Guid MozoId,
    string MozoNombre
);
