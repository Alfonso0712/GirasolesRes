using System.Reflection;
using GirasolesRes.Application.DTOs.Comandas;
using GirasolesRes.Application.Interfaces.Persistence;
using GirasolesRes.Application.Services;
using GirasolesRes.Domain.Entities;
using GirasolesRes.Domain.Enums;
using Moq;
using Xunit;

namespace GirasolesRes.Tests;

public class ComandaAvisoD3UnitTests
{
    private static void SetProp<T>(object target, string propertyName, T value)
    {
        var prop = target.GetType().GetProperty(propertyName, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic);
        Assert.NotNull(prop);
        prop!.SetValue(target, value);
    }

    [Fact]
    public async Task ActualizarEstadoAsync_UsaNumeroVisibleYTextoAlMozoSinContradiccion_D3()
    {
        var comandaRepoMock = new Mock<IComandaRepository>();
        var service = new ComandaService(comandaRepoMock.Object);

        var pedido = new Pedido(
            pedNumeroDiario: 7,
            pedFechaOperativa: new DateOnly(2026, 12, 1),
            idMesa: Guid.NewGuid(),
            idUsuario: Guid.NewGuid(),
            pedSolicitudId: "req-d3-1",
            pedTipo: TipoPedido.Mesa);

        var comanda = new Comanda(pedido.Id_Pedido, 1, "Mesa 3", false);
        SetProp(comanda, nameof(Comanda.Cmd_Pedido), pedido);

        comandaRepoMock.Setup(r => r.ObtenerComandaPorIdAsync(comanda.Id_Comanda))
            .ReturnsAsync(comanda);
        comandaRepoMock.Setup(r => r.ObtenerPedidoConComandasAsync(pedido.Id_Pedido))
            .ReturnsAsync(pedido);

        var respPrep = await service.ActualizarEstadoAsync(
            comanda.Id_Comanda,
            new ActualizarEstadoComandaRequest { Estado = "enPreparacion" },
            "cocinero01");

        Assert.Equal("Comanda N.º 7 en preparación.", respPrep.Mensaje);

        var respLista = await service.ActualizarEstadoAsync(
            comanda.Id_Comanda,
            new ActualizarEstadoComandaRequest { Estado = "lista" },
            "cocinero01");

        Assert.Equal("Comanda N.º 7 marcada como lista. Se avisó al mozo.", respLista.Mensaje);
        Assert.DoesNotContain("a el mozo", respLista.Mensaje);
    }

    [Fact]
    public async Task ObtenerAvisosPendientesAsync_OmitePedidosPagadosYAnulados_D3()
    {
        var pedidoRepoMock = new Mock<IPedidoRepository>();
        var service = new AvisoComandaService(pedidoRepoMock.Object);

        var fecha = new DateOnly(2026, 12, 1);

        var pedidoActivo = new Pedido(1, fecha, Guid.NewGuid(), Guid.NewGuid(), "req-act-1", TipoPedido.Mesa);
        var comandaActiva = new Comanda(pedidoActivo.Id_Pedido, 1, "Mesa 1", false);
        comandaActiva.IniciarPreparacion("cocinero01");
        comandaActiva.MarcarComoLista("cocinero01");
        SetProp(comandaActiva, nameof(Comanda.Cmd_Pedido), pedidoActivo);

        var pedidoPagado = new Pedido(2, fecha, Guid.NewGuid(), Guid.NewGuid(), "req-pag-2", TipoPedido.Mesa);
        pedidoPagado.CambiarEstado(EstadoPedido.Pagado);
        var comandaPagada = new Comanda(pedidoPagado.Id_Pedido, 2, "Mesa 2", false);
        comandaPagada.IniciarPreparacion("cocinero01");
        comandaPagada.MarcarComoLista("cocinero01");
        SetProp(comandaPagada, nameof(Comanda.Cmd_Pedido), pedidoPagado);

        var pedidoAnulado = new Pedido(3, fecha, Guid.NewGuid(), Guid.NewGuid(), "req-anu-3", TipoPedido.Mesa);
        pedidoAnulado.CambiarEstado(EstadoPedido.Anulado);
        var comandaAnulada = new Comanda(pedidoAnulado.Id_Pedido, 3, "Mesa 3", false);
        comandaAnulada.IniciarPreparacion("cocinero01");
        comandaAnulada.MarcarComoLista("cocinero01");
        SetProp(comandaAnulada, nameof(Comanda.Cmd_Pedido), pedidoAnulado);

        pedidoRepoMock
            .Setup(r => r.ObtenerAvisosPendientesAsync(It.IsAny<DateOnly>(), null, false, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<Comanda> { comandaActiva, comandaPagada, comandaAnulada });

        var avisos = await service.ObtenerAvisosPendientesAsync(Guid.NewGuid(), "Administrador");

        var unico = Assert.Single(avisos);
        Assert.Equal(pedidoActivo.Id_Pedido, unico.PedidoId);
    }
}
