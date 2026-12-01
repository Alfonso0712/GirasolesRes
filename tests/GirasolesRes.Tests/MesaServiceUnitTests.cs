using System.Security.Claims;
using System.Text.Json;
using GirasolesRes.API.Controllers;
using GirasolesRes.Application.Common;
using GirasolesRes.Application.DTOs.Mesas;
using GirasolesRes.Application.Interfaces.Persistence;
using GirasolesRes.Application.Interfaces.Services;
using GirasolesRes.Application.Services;
using GirasolesRes.Domain.Common;
using GirasolesRes.Domain.Entities;
using GirasolesRes.Domain.Enums;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace GirasolesRes.Tests;

public class MesaServiceUnitTests
{
    private readonly Mock<IMesaRepository> _mesaRepoMock;
    private readonly Mock<IAuditoriaMesaRepository> _auditoriaMesaRepoMock;
    private readonly MesaService _service;

    public MesaServiceUnitTests()
    {
        _mesaRepoMock = new Mock<IMesaRepository>();
        _auditoriaMesaRepoMock = new Mock<IAuditoriaMesaRepository>();

        _service = new MesaService(
            _mesaRepoMock.Object,
            _auditoriaMesaRepoMock.Object);
    }

    [Fact]
    public async Task RegistrarMesaAsync_DatosValidos_RegistraMesaActivaYLibreAtomicamente_RN42()
    {
        // ARRANGE
        var request = new CrearMesaRequest
        {
            Nombre = "  Mesa   5  "
        };

        _mesaRepoMock.Setup(r => r.ExisteNombreNormalizadoAsync("MESA 5", null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        // ACT
        var resultado = await _service.RegistrarMesaAsync(request, "admin", "127.0.0.1");

        // ASSERT
        Assert.True(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_84, resultado.Message);
        Assert.NotNull(resultado.Data);
        Assert.Equal("Mesa 5", resultado.Data!.Nombre); // Limpieza de espacios redundantes RV-53
        Assert.Equal("Libre", resultado.Data.Ocupacion); // Toda nueva mesa es Libre RN-42
        Assert.True(resultado.Data.Activa); // Toda nueva mesa es Activa RN-42

        _mesaRepoMock.Verify(r => r.AgregarAsync(It.Is<Mesa>(m => m.Mes_Nombre == "Mesa 5" && m.Mes_Activa && m.Mes_Ocupacion == EstadoOcupacionMesa.Libre), It.IsAny<CancellationToken>()), Times.Once);
        _auditoriaMesaRepoMock.Verify(a => a.RegistrarAsync(It.Is<AuditoriaMesa>(au => au.Aud_NombreAdmin == "admin" && au.Aud_Accion == "CREAR"), It.IsAny<CancellationToken>()), Times.Once);
        _mesaRepoMock.Verify(r => r.GuardarCambiosAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task RegistrarMesaAsync_NombreDuplicadoConEspaciosOTildes_RetornaConflictoMSG83_RV52()
    {
        // ARRANGE: Si ya existe "MESA 1", intentar registrar "  Mésa  1  " debe ser detectado como duplicado
        var request = new CrearMesaRequest
        {
            Nombre = "  Mésa  1  "
        };

        _mesaRepoMock.Setup(r => r.ExisteNombreNormalizadoAsync("MESA 1", null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        // ACT
        var resultado = await _service.RegistrarMesaAsync(request, "admin");

        // ASSERT
        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_83, resultado.Message);
        _mesaRepoMock.Verify(r => r.AgregarAsync(It.IsAny<Mesa>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CambiarEstadoAsync_MesaOcupada_BloqueaDesactivacion_RV56_RN44()
    {
        // ARRANGE
        var mesaId = Guid.NewGuid();
        var mesa = new Mesa("Mesa 3");
        mesa.CambiarOcupacion(EstadoOcupacionMesa.Ocupada); // Mesa con comanda/pedido en curso

        _mesaRepoMock.Setup(r => r.ObtenerPorIdAsync(mesaId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(mesa);

        // ACT: Intentar desactivar la mesa ocupada
        var resultado = await _service.CambiarEstadoAsync(mesaId, false, "admin");

        // ASSERT
        Assert.False(resultado.IsSuccess);
        Assert.Contains("tiene un pedido pendiente de cobro", resultado.Message);
        Assert.True(mesa.Mes_Activa); // Estado no modificado
        _mesaRepoMock.Verify(r => r.ActualizarAsync(It.IsAny<Mesa>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CambiarEstadoAsync_MesaLibre_DesactivaCorrectamenteYRegistraAuditoria_RN47()
    {
        // ARRANGE
        var mesaId = Guid.NewGuid();
        var mesa = new Mesa("Mesa 4"); // Creada activa y libre

        _mesaRepoMock.Setup(r => r.ObtenerPorIdAsync(mesaId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(mesa);

        // ACT
        var resultado = await _service.CambiarEstadoAsync(mesaId, false, "admin");

        // ASSERT
        Assert.True(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_89, resultado.Message);
        Assert.False(mesa.Mes_Activa);

        _mesaRepoMock.Verify(r => r.ActualizarAsync(It.Is<Mesa>(m => !m.Mes_Activa), It.IsAny<CancellationToken>()), Times.Once);
        _auditoriaMesaRepoMock.Verify(a => a.RegistrarAsync(It.Is<AuditoriaMesa>(au => au.Aud_Accion == "DESACTIVAR"), It.IsAny<CancellationToken>()), Times.Once);
        _mesaRepoMock.Verify(r => r.GuardarCambiosAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task ListarMesasAsync_OrdenamientoNatural_OrdenaMesa2AntesQueMesa10()
    {
        // ARRANGE
        var listaDesordenada = new List<Mesa>
        {
            new Mesa("Mesa 10"),
            new Mesa("Mesa 2"),
            new Mesa("Mesa 1")
        };

        _mesaRepoMock.Setup(r => r.ListarMesasAsync(null, true, It.IsAny<CancellationToken>()))
            .ReturnsAsync(listaDesordenada);

        // ACT
        var resultado = await _service.ListarMesasAsync(null, true, "Administrador");

        // ASSERT
        Assert.True(resultado.IsSuccess);
        Assert.NotNull(resultado.Data);
        Assert.Equal(3, resultado.Data!.Count);
        // Verificación de orden natural: Mesa 1, Mesa 2, Mesa 10
        Assert.Equal("Mesa 1", resultado.Data[0].Nombre);
        Assert.Equal("Mesa 2", resultado.Data[1].Nombre);
        Assert.Equal("Mesa 10", resultado.Data[2].Nombre);
    }

    [Fact]
    public void CrearMesaRequest_NombreCon20Caracteres_PasaValidacion_D008()
    {
        // ARRANGE: Exactamente 20 caracteres (límite superior RV-168, D-008)
        var request = new CrearMesaRequest { Nombre = "Mesa Terraza VIP 012" }; // 20 chars
        Assert.Equal(20, request.Nombre.Length);

        // ACT
        var resultados = request.Validate(new System.ComponentModel.DataAnnotations.ValidationContext(request)).ToList();

        // ASSERT
        Assert.Empty(resultados);
    }

    [Fact]
    public void CrearMesaRequest_NombreCon21Caracteres_RetornaErrorMSG82_D008()
    {
        // ARRANGE: 21 caracteres (supera límite de 20 RV-168, D-008)
        var request = new CrearMesaRequest { Nombre = "Mesa Terraza VIP 0123" }; // 21 chars
        Assert.Equal(21, request.Nombre.Length);

        // ACT
        var resultados = request.Validate(new System.ComponentModel.DataAnnotations.ValidationContext(request)).ToList();

        // ASSERT
        Assert.Single(resultados);
        Assert.Equal(MensajesCatalogo.MSG_82, resultados[0].ErrorMessage);
    }

    [Fact]
    public void CrearMesaRequest_NombreVacio_RetornaErrorMSG81()
    {
        // ARRANGE: Nombre vacío o puros espacios
        var request = new CrearMesaRequest { Nombre = "    " };

        // ACT
        var resultados = request.Validate(new System.ComponentModel.DataAnnotations.ValidationContext(request)).ToList();

        // ASSERT
        Assert.Single(resultados);
        Assert.Equal(MensajesCatalogo.MSG_81, resultados[0].ErrorMessage);
    }

    [Fact]
    public async Task ListarMesasAsync_MesasOcupadasYLibres_ExponeDatosOcupacionSinNMasUnoYOmiteEnLibres_P29()
    {
        // ARRANGE
        var mesaLibre = new Mesa("Mesa 1");
        var mesaOcupada1 = new Mesa("Mesa 2");
        mesaOcupada1.CambiarOcupacion(EstadoOcupacionMesa.Ocupada);
        var mesaOcupada2 = new Mesa("Mesa 3");
        mesaOcupada2.CambiarOcupacion(EstadoOcupacionMesa.Ocupada);

        var ocupadaDesde1 = new DateTime(2026, 11, 30, 17, 30, 0, DateTimeKind.Utc);
        var mozoId1 = Guid.NewGuid();
        var ocupadaDesde2 = new DateTime(2026, 11, 30, 18, 0, 0, DateTimeKind.Utc);
        var mozoId2 = Guid.NewGuid();

        _mesaRepoMock.Setup(r => r.ListarMesasAsync(null, false, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Mesa> { mesaLibre, mesaOcupada1, mesaOcupada2 });

        _mesaRepoMock.Setup(r => r.ObtenerResumenOcupacionActivaAsync(
                It.Is<IReadOnlyCollection<Guid>>(ids => ids.Count == 2 && ids.Contains(mesaOcupada1.Id_Mesa) && ids.Contains(mesaOcupada2.Id_Mesa)),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Dictionary<Guid, MesaOcupacionResumenDto>
            {
                [mesaOcupada1.Id_Mesa] = new MesaOcupacionResumenDto(mesaOcupada1.Id_Mesa, ocupadaDesde1, 84.50m, mozoId1, "Mario Mozo"),
                [mesaOcupada2.Id_Mesa] = new MesaOcupacionResumenDto(mesaOcupada2.Id_Mesa, ocupadaDesde2, 42.00m, mozoId2, "Lucía Mozo"),
            });

        // ACT
        var resultado = await _service.ListarMesasAsync(null, false, "Administrador");

        // ASSERT
        Assert.True(resultado.IsSuccess);
        Assert.NotNull(resultado.Data);
        Assert.Equal(3, resultado.Data!.Count);

        // Mesa libre no tiene los campos nuevos y el JSON los omite
        var dtoLibre = resultado.Data[0];
        Assert.Equal("Mesa 1", dtoLibre.Nombre);
        Assert.Null(dtoLibre.OcupadaDesde);
        Assert.Null(dtoLibre.TotalConsumo);
        Assert.Null(dtoLibre.MozoId);
        Assert.Null(dtoLibre.MozoNombre);

        var jsonOptions = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
        var jsonLibre = JsonSerializer.Serialize(dtoLibre, jsonOptions);
        Assert.DoesNotContain("ocupadaDesde", jsonLibre);
        Assert.DoesNotContain("totalConsumo", jsonLibre);
        Assert.DoesNotContain("mozoId", jsonLibre);
        Assert.DoesNotContain("mozoNombre", jsonLibre);

        // Mesas ocupadas devuelven los campos nuevos
        var dtoOcupada1 = resultado.Data[1];
        Assert.Equal(ocupadaDesde1, dtoOcupada1.OcupadaDesde);
        Assert.Equal(84.50m, dtoOcupada1.TotalConsumo);
        Assert.Equal(mozoId1, dtoOcupada1.MozoId);
        Assert.Equal("Mario Mozo", dtoOcupada1.MozoNombre);

        // Verificación estricta anti N+1: una sola consulta agrupada para todas las mesas ocupadas
        _mesaRepoMock.Verify(
            r => r.ObtenerResumenOcupacionActivaAsync(It.IsAny<IReadOnlyCollection<Guid>>(), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Theory]
    [InlineData("Administrador", true)]
    [InlineData("Cajero", true)]
    [InlineData("Mozo", false)]
    [InlineData("Cocinero", false)]
    public async Task ListarMesasAsync_RV154_TotalConsumoSoloParaAdminYCajero_D2(string rolUsuario, bool esperaTotalConsumo)
    {
        // ARRANGE
        var mesaOcupada = new Mesa("Mesa 5");
        mesaOcupada.CambiarOcupacion(EstadoOcupacionMesa.Ocupada);
        var ocupadaDesde = new DateTime(2026, 11, 30, 18, 0, 0, DateTimeKind.Utc);
        var mozoId = Guid.NewGuid();

        _mesaRepoMock.Setup(r => r.ListarMesasAsync(null, false, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Mesa> { mesaOcupada });

        _mesaRepoMock.Setup(r => r.ObtenerResumenOcupacionActivaAsync(
                It.IsAny<IReadOnlyCollection<Guid>>(),
                It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Dictionary<Guid, MesaOcupacionResumenDto>
            {
                [mesaOcupada.Id_Mesa] = new MesaOcupacionResumenDto(mesaOcupada.Id_Mesa, ocupadaDesde, 92.50m, mozoId, "Mario Mozo")
            });

        // ACT
        var resultado = await _service.ListarMesasAsync(null, false, rolUsuario);

        // ASSERT
        Assert.True(resultado.IsSuccess);
        var dto = Assert.Single(resultado.Data!);
        Assert.Equal(ocupadaDesde, dto.OcupadaDesde);
        Assert.Equal(mozoId, dto.MozoId);
        Assert.Equal("Mario Mozo", dto.MozoNombre);

        if (esperaTotalConsumo)
        {
            Assert.Equal(92.50m, dto.TotalConsumo);
        }
        else
        {
            Assert.Null(dto.TotalConsumo);
        }
    }

    [Fact]
    public async Task MesasController_Listar_RetornaOkConCamposOpcionalesDeOcupacion_P29()
    {
        // ARRANGE
        var serviceMock = new Mock<IMesaService>();
        var loggerMock = new Mock<ILogger<MesasController>>();
        var mozoId = Guid.NewGuid();
        var ocupadaDesde = new DateTime(2026, 11, 30, 17, 45, 0, DateTimeKind.Utc);

        var dtos = new List<MesaDto>
        {
            new MesaDto(Guid.NewGuid(), "Mesa 1", "Libre", true),
            new MesaDto(Guid.NewGuid(), "Mesa 2", "Ocupada", true, ocupadaDesde, 65.00m, mozoId, "Mario Mozo")
        };

        serviceMock.Setup(s => s.ListarMesasAsync(null, false, "Mozo", It.IsAny<CancellationToken>()))
            .ReturnsAsync(Result<List<MesaDto>>.Exitoso(dtos));

        var controller = new MesasController(serviceMock.Object, loggerMock.Object);
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Role, "Mozo"),
                    new Claim(ClaimTypes.Name, "mozo01")
                }, "TestAuth"))
            }
        };

        // ACT
        var actionResult = await controller.Listar(null, false, CancellationToken.None);

        // ASSERT
        var okResult = Assert.IsType<OkObjectResult>(actionResult);
        var payload = Assert.IsType<List<MesaDto>>(okResult.Value);
        Assert.Equal(2, payload.Count);
        Assert.Null(payload[0].OcupadaDesde);
        Assert.Equal(65.00m, payload[1].TotalConsumo);
        Assert.Equal("Mario Mozo", payload[1].MozoNombre);
    }

    [Fact]
    public async Task RegistrarMesaAsync_ConZonaOpcional_GuardaYValidaCorrectamente_D1()
    {
        // ARRANGE
        var request = new CrearMesaRequest
        {
            Nombre = "Terraza 1",
            Zona = "  Terraza  "
        };

        _mesaRepoMock.Setup(r => r.ExisteNombreNormalizadoAsync("TERRAZA 1", null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        // ACT
        var resultado = await _service.RegistrarMesaAsync(request, "admin", "127.0.0.1");

        // ASSERT
        Assert.True(resultado.IsSuccess);
        Assert.NotNull(resultado.Data);
        Assert.Equal("Terraza", resultado.Data!.Zona);

        // Validar rechazo de zona con más de 40 caracteres
        var reqInvalido = new CrearMesaRequest { Nombre = "Mesa 9", Zona = new string('A', 41) };
        var errores = reqInvalido.Validate(new System.ComponentModel.DataAnnotations.ValidationContext(reqInvalido)).ToList();
        Assert.Single(errores);
        Assert.Contains("zona", errores[0].ErrorMessage!, StringComparison.OrdinalIgnoreCase);
    }
}
