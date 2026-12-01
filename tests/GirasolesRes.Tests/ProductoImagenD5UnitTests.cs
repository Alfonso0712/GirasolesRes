using System.Security.Claims;
using GirasolesRes.API.Controllers;
using GirasolesRes.Application.Common;
using GirasolesRes.Application.DTOs.Productos;
using GirasolesRes.Application.Interfaces.Persistence;
using GirasolesRes.Application.Interfaces.Services;
using GirasolesRes.Application.Services;
using GirasolesRes.Domain.Entities;
using GirasolesRes.Domain.Enums;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;

namespace GirasolesRes.Tests;

public class ProductoImagenD5UnitTests
{
    private static readonly byte[] JpegValido = new byte[] { 0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46 };
    private static readonly byte[] PngValido = new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00 };
    private static readonly byte[] WebpValido = new byte[]
    {
        (byte)'R', (byte)'I', (byte)'F', (byte)'F',
        0x24, 0x00, 0x00, 0x00,
        (byte)'W', (byte)'E', (byte)'B', (byte)'P'
    };

    [Fact]
    public void ProductoImagenValidator_AceptaJpegPngWebp_YRechazaFalsoOSuperiorA2Mb()
    {
        var jpeg = ProductoImagenValidator.ValidarContenido(JpegValido);
        Assert.True(jpeg.EsValido);
        Assert.Equal(".jpg", jpeg.Extension);

        var png = ProductoImagenValidator.ValidarContenido(PngValido);
        Assert.True(png.EsValido);
        Assert.Equal(".png", png.Extension);

        var webp = ProductoImagenValidator.ValidarContenido(WebpValido);
        Assert.True(webp.EsValido);
        Assert.Equal(".webp", webp.Extension);

        // Archivo de texto disfrazado como .jpg
        var falso = ProductoImagenValidator.ValidarContenido(System.Text.Encoding.UTF8.GetBytes("<html>not-an-image</html>"));
        Assert.False(falso.EsValido);

        // Supera 2 MB
        var grande = new byte[ProductoImagenValidator.MaxTamanoBytes + 1];
        grande[0] = 0xFF;
        grande[1] = 0xD8;
        grande[2] = 0xFF;
        var resGrande = ProductoImagenValidator.ValidarContenido(grande);
        Assert.False(resGrande.EsValido);
    }

    [Fact]
    public async Task SubirImagenAsync_ReemplazaImagenYEliminaAnterior_D5()
    {
        var prodRepo = new Mock<IProductoRepository>();
        var auditRepo = new Mock<IAuditoriaUsuarioRepository>();
        var menuRepo = new Mock<IMenuDiaRepository>();
        var storage = new Mock<IProductoImagenStorage>();

        var producto = new Producto("Lomo Saltado", CategoriaProducto.PlatosExtras, 25.00m);
        producto.ActualizarImagen("/api/uploads/productos/anterior.png");

        prodRepo.Setup(r => r.ObtenerPorIdAsync(producto.Id_Producto, It.IsAny<CancellationToken>()))
            .ReturnsAsync(producto);
        storage.Setup(s => s.GuardarImagenAsync(It.IsAny<byte[]>(), ".png", It.IsAny<CancellationToken>()))
            .ReturnsAsync("/api/uploads/productos/nueva.png");

        var service = new ProductoService(prodRepo.Object, auditRepo.Object, menuRepo.Object, storage.Object);

        var res = await service.SubirImagenAsync(producto.Id_Producto, PngValido, "admin01", "127.0.0.1");

        Assert.True(res.IsSuccess);
        Assert.Equal("/api/uploads/productos/nueva.png", res.Data!.ImagenUrl);
        storage.Verify(s => s.EliminarImagenAsync("/api/uploads/productos/anterior.png", It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task EliminarImagenAsync_LimpiaUrlYEliminaArchivo_D5()
    {
        var prodRepo = new Mock<IProductoRepository>();
        var auditRepo = new Mock<IAuditoriaUsuarioRepository>();
        var menuRepo = new Mock<IMenuDiaRepository>();
        var storage = new Mock<IProductoImagenStorage>();

        var producto = new Producto("Ceviche Mixto", CategoriaProducto.PlatosExtras, 30.00m);
        producto.ActualizarImagen("/api/uploads/productos/ceviche.webp");

        prodRepo.Setup(r => r.ObtenerPorIdAsync(producto.Id_Producto, It.IsAny<CancellationToken>()))
            .ReturnsAsync(producto);

        var service = new ProductoService(prodRepo.Object, auditRepo.Object, menuRepo.Object, storage.Object);

        var res = await service.EliminarImagenAsync(producto.Id_Producto, "admin01", "127.0.0.1");

        Assert.True(res.IsSuccess);
        Assert.Null(res.Data!.ImagenUrl);
        storage.Verify(s => s.EliminarImagenAsync("/api/uploads/productos/ceviche.webp", It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task ProductosController_SubirYEliminarImagen_RetornaOkParaAdmin_D5()
    {
        var serviceMock = new Mock<IProductoService>();
        var loggerMock = new Mock<ILogger<ProductosController>>();
        var prodId = Guid.NewGuid();

        serviceMock.Setup(s => s.SubirImagenAsync(prodId, It.IsAny<byte[]>(), "admin01", It.IsAny<string?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(Result<ProductoResponseDto>.Exitoso(new ProductoResponseDto
            {
                Id = prodId,
                Nombre = "Arroz Chaufa",
                ImagenUrl = "/api/uploads/productos/test.jpg"
            }));

        serviceMock.Setup(s => s.EliminarImagenAsync(prodId, "admin01", It.IsAny<string?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(Result<ProductoResponseDto>.Exitoso(new ProductoResponseDto
            {
                Id = prodId,
                Nombre = "Arroz Chaufa",
                ImagenUrl = null
            }));

        var controller = new ProductosController(serviceMock.Object, loggerMock.Object)
        {
            ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext
                {
                    User = new ClaimsPrincipal(new ClaimsIdentity(new[]
                    {
                        new Claim(ClaimTypes.Role, "Administrador"),
                        new Claim(ClaimTypes.Name, "admin01")
                    }, "TestAuth"))
                }
            }
        };

        using var ms = new MemoryStream(JpegValido);
        var formFile = new FormFile(ms, 0, JpegValido.Length, "archivo", "chaufa.jpg");

        var postResult = await controller.SubirImagen(prodId, formFile, CancellationToken.None);
        var okPost = Assert.IsType<OkObjectResult>(postResult);
        var dtoPost = Assert.IsType<ProductoResponseDto>(okPost.Value);
        Assert.Equal("/api/uploads/productos/test.jpg", dtoPost.ImagenUrl);

        var deleteResult = await controller.EliminarImagen(prodId, CancellationToken.None);
        var okDel = Assert.IsType<OkObjectResult>(deleteResult);
        var dtoDel = Assert.IsType<ProductoResponseDto>(okDel.Value);
        Assert.Null(dtoDel.ImagenUrl);
    }
}
