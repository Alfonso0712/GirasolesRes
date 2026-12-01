using GirasolesRes.Application.DTOs.Productos;
using GirasolesRes.Application.Interfaces.Persistence;
using GirasolesRes.Application.Services;
using GirasolesRes.Domain.Enums;
using Moq;
using Xunit;

namespace GirasolesRes.Tests;

public class ProductoEtiquetasD7UnitTests
{
    [Fact]
    public async Task RegistrarProductoAsync_ConDescripcionYEtiquetasPermitidas_GuardaCorrectamente_D7()
    {
        var prodRepo = new Mock<IProductoRepository>();
        var auditRepo = new Mock<IAuditoriaUsuarioRepository>();
        var menuRepo = new Mock<IMenuDiaRepository>();

        prodRepo.Setup(r => r.ExisteNombreAsync(It.IsAny<string>(), TipoProducto.Carta, null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);

        var service = new ProductoService(prodRepo.Object, auditRepo.Object, menuRepo.Object);

        var request = new CrearProductoRequest
        {
            Nombre = "Ceviche Clásico",
            Tipo = "Carta",
            Categoria = "PlatosExtras",
            Precio = 32.00m,
            Descripcion = "Pescado fresco marinado en limón con ají limo y camote.",
            Etiquetas = new List<string> { "picante", "contiene mariscos", "PICANTE" }
        };

        var res = await service.RegistrarProductoAsync(request, "admin01", "127.0.0.1");

        Assert.True(res.IsSuccess);
        Assert.Equal("Pescado fresco marinado en limón con ají limo y camote.", res.Data!.Descripcion);
        Assert.NotNull(res.Data.Etiquetas);
        Assert.Equal(2, res.Data.Etiquetas!.Count);
        Assert.Contains("picante", res.Data.Etiquetas);
        Assert.Contains("contiene mariscos", res.Data.Etiquetas);
    }

    [Fact]
    public async Task RegistrarProductoAsync_RechazaEtiquetaNoPermitidaODescripcionMayorA160_D7()
    {
        var prodRepo = new Mock<IProductoRepository>();
        var auditRepo = new Mock<IAuditoriaUsuarioRepository>();
        var menuRepo = new Mock<IMenuDiaRepository>();
        var service = new ProductoService(prodRepo.Object, auditRepo.Object, menuRepo.Object);

        var reqEtiquetaInvalida = new CrearProductoRequest
        {
            Nombre = "Plato Prueba",
            Tipo = "Carta",
            Categoria = "Almuerzo",
            Precio = 15.00m,
            Etiquetas = new List<string> { "libre de alergias" }
        };

        var resEtiqueta = await service.RegistrarProductoAsync(reqEtiquetaInvalida, "admin01");
        Assert.False(resEtiqueta.IsSuccess);
        Assert.Contains("no está permitida", resEtiqueta.Message);

        var reqDescLarga = new CrearProductoRequest
        {
            Nombre = "Plato Largo",
            Tipo = "Carta",
            Categoria = "Almuerzo",
            Precio = 15.00m,
            Descripcion = new string('x', 161)
        };

        var resDesc = await service.RegistrarProductoAsync(reqDescLarga, "admin01");
        Assert.False(resDesc.IsSuccess);
        Assert.Contains("160", resDesc.Message);
    }

    [Fact]
    public async Task ListarDisponiblesAsync_ToleraEtiquetasNulasDesdeBaseDeDatos_SinNullReference_D7()
    {
        var prodRepo = new Mock<IProductoRepository>();
        var auditRepo = new Mock<IAuditoriaUsuarioRepository>();
        var menuRepo = new Mock<IMenuDiaRepository>();

        var producto = new GirasolesRes.Domain.Entities.Producto("Arroz con Pollo", CategoriaProducto.Almuerzo, 16.00m);
        // Simula materialización de EF Core cuando la columna etq_producto es NULL en PostgreSQL
        typeof(GirasolesRes.Domain.Entities.Producto)
            .GetProperty(nameof(GirasolesRes.Domain.Entities.Producto.Pro_Etiquetas))!
            .SetValue(producto, null);

        prodRepo.Setup(r => r.ListarDisponiblesAsync(null, null, null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<GirasolesRes.Domain.Entities.Producto> { producto });

        var service = new ProductoService(prodRepo.Object, auditRepo.Object, menuRepo.Object);
        var res = await service.ListarDisponiblesAsync(null);

        Assert.True(res.IsSuccess);
        var dto = Assert.Single(res.Data!);
        Assert.Null(dto.Etiquetas);
        Assert.Empty(producto.Pro_Etiquetas);
    }
}
