using GirasolesRes.Application.Common;
using GirasolesRes.Application.DTOs.MenusCompletos;
using GirasolesRes.Application.Interfaces.Persistence;
using GirasolesRes.Application.Services;
using GirasolesRes.Domain.Entities;
using GirasolesRes.Domain.Enums;
using Moq;
using Xunit;

namespace GirasolesRes.Tests;

/// <summary>
/// Plan de Pruebas QA-GIR-002 (Modelo en V, Nivel 1).
/// Caja negra: Análisis de Valores Límite sobre RV-160 (precio S/ 0.01 a S/ 999.99, máximo 2 decimales).
/// Caja blanca: cobertura de sentencias, decisiones, condiciones atómicas y caminos independientes
/// de MenuCompletoService.ActualizarPrecioAsync (V(G) = 4 + bloque catch).
/// </summary>
public class MenuCompletoPrecioCajaBlancaUnitTests
{
    private readonly Mock<IMenuCompletoRepository> _menuRepoMock = new();
    private readonly Mock<IAuditoriaUsuarioRepository> _auditoriaRepoMock = new();
    private readonly MenuCompletoService _service;

    public MenuCompletoPrecioCajaBlancaUnitTests()
    {
        _service = new MenuCompletoService(_menuRepoMock.Object, _auditoriaRepoMock.Object);
    }

    private static MenuCompleto CrearMenu()
    {
        var menu = new MenuCompleto(1, "Almuerzo criollo", 8.00m, menActivo: true, menIncluye: "Refresco");
        menu.AgregarParte(new MenuCompletoParte(1, "Entrada", new[] { RolComponente.Entrada }, 1));
        menu.AgregarParte(new MenuCompletoParte(1, "Segundo", new[] { RolComponente.Segundo }, 2));
        return menu;
    }

    // ---------- AVL: límite inferior (D1: precio <= 0) ----------

    [Theory]
    [InlineData("-0.01")]
    [InlineData("0.00")]
    public async Task AVL_PrecioEnOBajoLimiteInferior_RetornaMSG55_SinConsultarRepositorio(string precioTexto)
    {
        var precio = decimal.Parse(precioTexto, System.Globalization.CultureInfo.InvariantCulture);

        var resultado = await _service.ActualizarPrecioAsync(1, new ActualizarPrecioMenuCompletoRequest { Precio = precio }, "admin");

        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_55, resultado.Message);
        _menuRepoMock.Verify(r => r.ObtenerPorIdAsync(It.IsAny<int>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    // ---------- AVL: valores válidos en los límites (camino feliz) ----------

    [Theory]
    [InlineData("0.01")]
    [InlineData("999.99")]
    public async Task AVL_PrecioEnLimitesValidos_ActualizaYRetornaMSG217(string precioTexto)
    {
        var precio = decimal.Parse(precioTexto, System.Globalization.CultureInfo.InvariantCulture);
        var menu = CrearMenu();
        _menuRepoMock.Setup(r => r.ObtenerPorIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(menu);

        var resultado = await _service.ActualizarPrecioAsync(1, new ActualizarPrecioMenuCompletoRequest { Precio = precio }, "admin");

        Assert.True(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_217, resultado.Message);
        Assert.Equal(precio, menu.Men_Precio);
        _menuRepoMock.Verify(r => r.GuardarCambiosAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    // ---------- AVL: límite superior (D2, condición atómica C1: precio > 999.99) ----------

    [Fact]
    public async Task AVL_PrecioSobreLimiteSuperior_1000_RetornaMSG56()
    {
        var resultado = await _service.ActualizarPrecioAsync(1, new ActualizarPrecioMenuCompletoRequest { Precio = 1000.00m }, "admin");

        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_56, resultado.Message);
    }

    // ---------- Caja blanca: condición atómica C2 de D2 (más de 2 decimales) con C1 falsa ----------

    [Fact]
    public async Task CajaBlanca_D2_C1Falsa_C2Verdadera_TresDecimales_RetornaMSG56()
    {
        var resultado = await _service.ActualizarPrecioAsync(1, new ActualizarPrecioMenuCompletoRequest { Precio = 12.345m }, "admin");

        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_56, resultado.Message);
        _menuRepoMock.Verify(r => r.ObtenerPorIdAsync(It.IsAny<int>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    // ---------- Caja blanca: decisión D3 verdadera (menú inexistente) ----------

    [Fact]
    public async Task CajaBlanca_D3_MenuInexistente_RetornaMSG38_SinGuardarNiAuditar()
    {
        _menuRepoMock.Setup(r => r.ObtenerPorIdAsync(99, It.IsAny<CancellationToken>())).ReturnsAsync((MenuCompleto?)null);

        var resultado = await _service.ActualizarPrecioAsync(99, new ActualizarPrecioMenuCompletoRequest { Precio = 9.50m }, "admin");

        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_38, resultado.Message);
        _menuRepoMock.Verify(r => r.GuardarCambiosAsync(It.IsAny<CancellationToken>()), Times.Never);
        _auditoriaRepoMock.Verify(a => a.RegistrarAsync(It.IsAny<AuditoriaUsuario>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    // ---------- Caja blanca: rama de excepción (bloque catch) ----------

    [Fact]
    public async Task CajaBlanca_Catch_FalloDeRepositorio_RetornaMSG38SinPropagarExcepcion()
    {
        _menuRepoMock.Setup(r => r.ObtenerPorIdAsync(1, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("Conexión perdida"));

        var resultado = await _service.ActualizarPrecioAsync(1, new ActualizarPrecioMenuCompletoRequest { Precio = 9.50m }, "admin");

        Assert.False(resultado.IsSuccess);
        Assert.Equal(MensajesCatalogo.MSG_38, resultado.Message);
    }
}
