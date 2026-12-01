# 01. Contexto de Uso, Perfiles de Rol (Personas) y Requisitos de Usuario

**Proyecto:** Sistema de Gestión Operativa de Restaurante «Girasoles» (`GirasolesRes`)  
**Marco normativo:** ISO 9241-210:2019 — Actividades 1 (*Comprender y especificar el contexto de uso*) y 2 (*Especificar los requisitos del usuario*)  
**Fuentes verificadas en código:** `README.md`, `AGENTS.md`, `frontend/src/config/guiaPorRol.ts`, `frontend/src/config/navigationConfig.ts`, `frontend/src/pages/HomePage.tsx`, `frontend/src/components/dashboard/Dashboard*View.tsx` y páginas de módulos (`frontend/src/pages/*.tsx`).

> **Nota metodológica:** Todo dato estructural (permisos, rutas, pantallas, reglas de negocio y componentes) proviene directamente del código fuente real del repositorio. Todo aspecto ambiental, ergonómico, físico o conductual que no está codificado de forma explícita en el repositorio se etiqueta expresamente como **«Hipótesis a validar con usuarios»**. No se incluyen citas, entrevistas ni estadísticas ficticias.

---

## 1. Contexto General del Sistema

Según `README.md`, `AGENTS.md` y `frontend/src/config/navigationConfig.ts`, **GirasolesRes** es un sistema cliente-servidor (Backend ASP.NET Core 8 + PostgreSQL y Frontend React 19 + TypeScript + Tailwind CSS 4) que digitaliza el ciclo operativo del restaurante **Girasoles**:

1. **Planificación diaria y carta:** Configuración de platos de carta por categoría y armado del Menú del Día con entradas, platos de fondo y bebida/cortesía (`MenuDiaPage.tsx`, `ProductsPage.tsx`).
2. **Atención en salón y para llevar:** Control de estado de mesas (`Libre`, `Ocupada`, `Inactiva`), toma de pedidos en mesa o para llevar con notas de preparación y armado de menús completos (`MesasPage.tsx`, `PedidoMesaPage.tsx`, `PedidoLlevarPage.tsx`, `PedidosPage.tsx`).
3. **Preparación en cocina (KDS):** Tablero de comandas en tiempo real con transición de estados (`Pendiente` → `En preparación` → `Listo`), ventana de 10 segundos para deshacer transiciones accidentales (`RN-78`/`RN-79`), alerta sonora y control de platos agotados (`CocinaPage.tsx`, `CocinaZonasBoard.tsx`, `CocinaAvisoDeshacer.tsx`, `PlatosAgotadosModal.tsx`).
4. **Facturación, caja y auditoría:** Apertura de caja con monto inicial, cobro en `Efectivo` (con cálculo de vuelto) o `Yape` (con código de operación), emisión de comprobantes internos (Boleta/Factura en PDF), cierre/arqueo de turno con registro de motivo de descuadre y reportes gerenciales exportables (`CobrosPage.tsx`, `CobroModal.tsx`, `AbrirCajaModal.tsx`, `CerrarCajaModal.tsx`, `VentasPage.tsx`, `HistorialCierresPage.tsx`, `ReportesPage.tsx`).

---

## 2. Perfiles por Rol (ISO 9241-210 — Actividad 1)

La matriz de control de acceso basada en roles (RBAC) en `frontend/src/config/guiaPorRol.ts` y `frontend/src/config/navigationConfig.ts` define exactamente **4 roles operativos**: **Administrador**, **Cajero**, **Mozo** y **Cocinero**.

### 2.1 Rol 1: Administrador (`rol: 'Administrador'`)

* **Objetivo principal (según `guiaPorRol.ts`):**  
  Configurar la carta y el menú diario, supervisar las operaciones de salón, cocina y caja en tiempo real, auditar ventas y cierres de turno, gestionar cuentas de personal y analizar reportes gerenciales.
* **Tareas frecuentes y pantallas reales donde se ejecutan:**
  1. **Configurar el Menú del Día antes de iniciar la atención:** Definir entradas, platos de fondo, precio del menú completo y bebida o cortesía, así como gestionar la disponibilidad de platos agotados en `frontend/src/pages/MenuDiaPage.tsx` (`ArmarMenuCompletoModal.tsx`, `MenuDiaFormModal.tsx`, `PlatosAgotadosModal.tsx`).
  2. **Supervisar indicadores del día y estado general:** Consultar ingresos del día, pedidos pagados, estado de caja, ocupación de mesas, carga de cocina y platos del menú diario en `frontend/src/pages/HomePage.tsx` → `frontend/src/components/dashboard/DashboardAdminView.tsx`.
  3. **Administrar catálogo de productos y usuarios:** Crear, editar o activar/inactivar productos de carta en `frontend/src/pages/ProductsPage.tsx` (`ProductoFormModal.tsx`) y gestionar usuarios, roles y restablecimiento de contraseñas en `frontend/src/pages/UsersPage.tsx` (`UserFormModal.tsx`).
  4. **Monitorear salón, pedidos y ventas:** Consultar y operar mesas en `frontend/src/pages/MesasPage.tsx`, tomar pedidos de mesa de apoyo en `frontend/src/pages/PedidoMesaPage.tsx`, revisar todos los pedidos en `frontend/src/pages/PedidosPage.tsx` y auditar o anular ventas con motivo obligatorio en `frontend/src/pages/VentasPage.tsx` (`AnularVentaModal.tsx`).
  5. **Auditar cierres de caja y exportar reportes:** Revisar arqueos históricos y descargar actas PDF en `frontend/src/pages/HistorialCierresPage.tsx` (`CierreDetalleModal.tsx`); consultar rankings de platos vendidos e ingresos por fecha y exportar a PDF o CSV en `frontend/src/pages/ReportesPage.tsx` (`ReportePlatosTab.tsx`, `ReporteVentasTab.tsx`, `ReportesFilterBar.tsx`).
  6. **Ajustar preferencias de estación:** Cambiar contraseña, avisos sonoros, tema visual (`pref_tema`) y orientación de paneles (`pref_orientacion`) en `frontend/src/pages/ConfiguracionPage.tsx`.
* **Entorno de trabajo:**  
  * En código: Acceso administrativo completo (`navigationConfig.ts` habilita 10 vistas en la barra lateral agrupadas en *Operación*, *Caja*, *Carta* y *Administración*).  
  * **«Hipótesis a validar con usuarios»:** Oficina administrativa o estación fija cercana a caja, con menor exposición a humo o humedad que cocina, pero con interrupciones frecuentes del personal durante la apertura y el cierre del turno.
* **Dispositivo probable:**  
  * En código: Interfaz optimizada para escritorio y portátil con tablas paginadas, filtros multi-criterio y modales de auditoría (`HistorialCierresPage.tsx`, `ReportesPage.tsx`, `UsersPage.tsx`).  
  * **«Hipótesis a validar con usuarios»:** Computadora portátil o PC de escritorio con teclado físico y ratón (resolución $\ge 1280 \times 720\text{ px}$), y ocasionalmente tableta para supervisión rápida en salón.
* **Dificultades previsibles:**  
  * En código: Si el Administrador olvida definir el Menú del Día antes del servicio, los mozos reciben la alerta preventiva `MSG-204` en `MesasPage.tsx` (`MenuDiaAlertaBanner.tsx`). Asimismo, en `HistorialCierresPage.tsx` (línea 196) los fallos de descarga de PDF invocan un `alert()` nativo bloqueante en lugar de un aviso integrado.  
  * **«Hipótesis a validar con usuarios»:** Sobrecarga cognitiva al contrastar descuadres de caja entre múltiples turnos o al filtrar rangos de fechas extensos bajo presión de cierre contable.

---

### 2.2 Rol 2: Cajero (`rol: 'Cajero'`)

* **Objetivo principal (según `guiaPorRol.ts`):**  
  Abrir la caja al inicio del turno con el fondo inicial en efectivo, cobrar pedidos pendientes de salón y para llevar verificando el método de pago (`Efectivo` o `Yape`), emitir comprobantes, registrar pedidos para llevar y ejecutar el arqueo/cierre de caja al finalizar la jornada.
* **Tareas frecuentes y pantallas reales donde se ejecutan:**
  1. **Verificar estado de caja y abrir turno:** Revisar en `frontend/src/components/dashboard/DashboardCajeroView.tsx` o en `frontend/src/pages/CobrosPage.tsx` (`CajaStatusBanner.tsx`) si existe una caja abierta o una caja de fecha anterior sin cerrar (`anteriorSinCerrar`), y registrar el monto inicial en `frontend/src/components/caja/AbrirCajaModal.tsx`.
  2. **Cobrar pedidos pendientes (Mesa o Para llevar):** Seleccionar el pedido pendiente desde `frontend/src/pages/CobrosPage.tsx` (`CobrosTable.tsx`) o desde una mesa ocupada en `frontend/src/pages/MesasPage.tsx` (`MesaOcupadaModal.tsx`), abrir `frontend/src/components/cobros/CobroModal.tsx`, elegir tipo de comprobante (`Boleta` o `Factura` con RUC y Razón Social), registrar pago en `Efectivo` (`CobroEfectivoSection.tsx` con cálculo automático de vuelto) o `Yape` (`CobroYapeSection.tsx` con código de operación) y visualizar/imprimir el ticket en `frontend/src/components/cobros/TicketComprobanteModal.tsx`.
  3. **Registrar pedidos para llevar:** Tomar pedidos sin mesa asignada desde `frontend/src/pages/PedidoLlevarPage.tsx` (accesible desde `MesasPage.tsx`, `PedidosPage.tsx` o `DashboardCajeroView.tsx`).
  4. **Consultar historial de ventas y anular comprobantes:** Revisar ventas del turno, reimprimir tickets PDF y registrar anulaciones justificadas en `frontend/src/pages/VentasPage.tsx` (`VentaDetalleModal.tsx`, `AnularVentaModal.tsx`).
  5. **Cerrar caja y declarar arqueo:** Al terminar el turno, ingresar el efectivo físico contado en `frontend/src/components/caja/CerrarCajaModal.tsx`; si existe diferencia frente al saldo esperado, registrar obligatoriamente el motivo de auditoría y descargar el acta de cierre en PDF.
* **Entorno de trabajo:**  
  * En código: `DashboardCajeroView.tsx` aplica la regla `RV-154` (solo muestra los montos acumulados del turno de caja activo y oculta totales globales fuera de su turno) y el temporizador de inactividad (`useInactivityTimer.ts` / `InactivityModal.tsx`) protege la sesión abierta.  
  * **«Hipótesis a validar con usuarios»:** Mostrador o módulo de caja con fila de comensales esperando pagar en hora punta (12:30 p. m. a 3:00 p. m.), ruido ambiental medio-alto y manipulación simultánea de billetes, monedas, terminal o aplicativo Yape y pantalla.
* **Dispositivo probable:**  
  * En código: Vistas con soporte de atajos de teclado (`Escape` en modales), tablas de cobros (`CobrosTable.tsx`) y botones de acción rápida en `CobroModal.tsx`.  
  * **«Hipótesis a validar con usuarios»:** PC todo-en-uno (All-in-One) o monitor táctil/escritorio con teclado numérico y lector o impresora térmica en el punto de venta (POS).
* **Dificultades previsibles:**  
  * En código: Bloqueo de apertura si quedó una caja del día anterior sin cerrar (`anteriorSinCerrar` en `DashboardCajeroView.tsx` y `CobrosPage.tsx`), requerimiento de RUC válido (11 dígitos) y Razón Social para Facturas o boletas mayores a $\text{S/ } 700.00$, y obligación de justificar cualquier descuadre al cerrar caja (`CerrarCajaModal.tsx`).  
  * **«Hipótesis a validar con usuarios»:** Errores de digitación en el monto recibido en efectivo o en el código de operación de Yape cuando hay cola de clientes esperando su vuelto y comprobante.

---

### 2.3 Rol 3: Mozo (`rol: 'Mozo'`)

* **Objetivo principal (según `guiaPorRol.ts`):**  
  Atender a los comensales en el salón con rapidez, verificar mesas disponibles, registrar pedidos de mesa (platos de carta o combinaciones del Menú del Día) incluyendo notas de preparación por ítem, enviar las comandas a cocina y hacer seguimiento hasta que los platos estén listos para recoger y servir.
* **Tareas frecuentes y pantallas reales donde se ejecutan:**
  1. **Monitorear pedidos listos para servir y resumen de salón:** Consultar en `frontend/src/components/dashboard/DashboardMozoView.tsx` el banner prioritario de pedidos en estado `Listo` (`aviso-pedidos-listos-mozo`), los contadores de mesas libres/ocupadas y las comandas en preparación (sin exponer montos monetarios según `RV-154`).
  2. **Seleccionar mesa en el salón:** Filtrar o buscar mesas por estado (`Todas`, `Libres`, `Ocupadas`, `Inactivas`) en `frontend/src/pages/MesasPage.tsx` (`MesaFilterBar.tsx`, `MesaGrid.tsx`, `MesaCard.tsx`).
  3. **Tomar pedido en mesa y armar menús completos:** En `frontend/src/pages/PedidoMesaPage.tsx`, buscar platos en `CatalogoPedido.tsx`, armar combinaciones de entrada + fondo en `ArmarMenuCompletoModal.tsx`, ajustar cantidades en `ResumenPedidoPanel.tsx`, agregar notas de preparación por línea (ej. *"sin ají"*, *"bien cocido"*) mediante `NotaObservacionModal.tsx` y confirmar con **«Enviar a Cocina»**.
  4. **Ampliar o consultar pedidos activos de una mesa ocupada:** Al pulsar una mesa ocupada en `MesasPage.tsx`, revisar el detalle en `MesaOcupadaModal.tsx`, agregar nuevos platos al pedido activo o consultar su estado en `frontend/src/pages/PedidosPage.tsx` (`PedidoDetalleModal.tsx`).
  5. **Adaptar ergonomía del panel de pedidos:** Alternar la posición del resumen de pedido (izquierda para zurdos / derecha para diestros) en `frontend/src/pages/ConfiguracionPage.tsx` (`SeccionPosicionMenu.tsx`, consumido por `useHandedness` en `PedidoMesaPage.tsx`).
* **Entorno de trabajo:**  
  * En código: `MesasPage.tsx` incluye un banner de desconexión con antigüedad de datos (`Sin conexión, mostrando datos de hace X s` y botón `Reintentar`) y `PedidoMesaPage.tsx` soporta inversión de columnas para operación con mano dominante (`useHandedness`).  
  * **«Hipótesis a validar con usuarios»:** Desplazamiento continuo de pie por el salón entre mesas y barra de cocina, iluminación variable, uso del dispositivo con una sola mano mientras se sostiene una bandeja o libreta, y posibles zonas con cobertura Wi-Fi inestable.
* **Dispositivo probable:**  
  * En código: Diseño adaptable con cuadrícula de tarjetas (`MesaGrid.tsx`), soporte móvil nativo en `mobile/` y opción de lateralidad (`pref_orientacion`) pensada para pantallas táctiles.  
  * **«Hipótesis a validar con usuarios»:** Teléfono inteligente Android, tableta de $8\text{''}$–$10\text{''}$ o terminal táctil compartido en estación de salón.
* **Dificultades previsibles:**  
  * En código: Intentar tomar un pedido de menú cuando el Administrador aún no ha configurado el Menú del Día (`MenuDiaAlertaBanner.tsx` / `MSG-204`), salir accidentalmente de `PedidoMesaPage.tsx` con platos en borrador (mitigado por `PedidoDescartarModal.tsx`), o intentar seleccionar un plato recién marcado como agotado por cocina.  
  * **«Hipótesis a validar con usuarios»:** Pulsaciones accidentales en controles pequeños (< 44 px, como el botón `×` de cierre de alerta o el enlace `Reintentar`) al caminar o interactuar rápido frente al cliente.

---

### 2.4 Rol 4: Cocinero (`rol: 'Cocinero'`)

* **Objetivo principal (según `guiaPorRol.ts`):**  
  Recibir las comandas en tiempo real en la pantalla de cocina (KDS), gestionar la transición ordenada de preparación (`Pendiente` → `En preparación` → `Listo`) respetando las notas de cada ítem, revertir pulsaciones accidentales y reportar de inmediato los platos o insumos agotados para bloquear su venta en salón y caja.
* **Tareas frecuentes y pantallas reales donde se ejecutan:**
  1. **Supervisar cola de preparación y alertas de demora:** Consultar en `frontend/src/components/dashboard/DashboardCocineroView.tsx` el conteo de comandas pendientes, en preparación y listas, junto con la alerta visual si el pedido más antiguo supera los 15 minutos (`tieneDemora`).
  2. **Gestionar comandas en el tablero KDS:** En `frontend/src/pages/CocinaPage.tsx` (`CocinaZonasBoard.tsx` y `ComandaCard.tsx`), revisar los pedidos agrupados en las columnas **Pendientes** y **En preparación**, leer las notas destacadas por plato, pulsar **«Iniciar preparación»** al comenzar a cocinar y pulsar **«Marcar como listo»** al emplatar.
  3. **Deshacer cambios de estado accidentales:** Si se marcó por error una comanda como `En preparación` o `Listo`, pulsar el botón **«Deshacer»** en la barra inferior `frontend/src/components/cocina/CocinaAvisoDeshacer.tsx` dentro de la ventana de 10 segundos (`RN-78` / `RN-79`).
  4. **Declarar platos agotados o reponer disponibilidad:** Abrir `frontend/src/components/menu-dia/PlatosAgotadosModal.tsx` directamente desde la cabecera de `CocinaPage.tsx` (`CocinaHeaderActions.tsx`) o acceder a la pestaña de disponibilidad en `frontend/src/pages/MenuDiaPage.tsx` para marcar un plato como agotado y evitar que los mozos lo sigan ofreciendo.
  5. **Controlar avisos sonoros y reconexión:** Activar o silenciar la alerta sonora de nueva comanda en `CocinaHeaderActions.tsx` (`AvisoNuevoPedidoCocinaModal.tsx`) y verificar el estado del sondeo cada 10 segundos (`CocinaDesconexionBanner.tsx`).
* **Entorno de trabajo:**  
  * En código: `CocinaPage.tsx` realiza sondeo automático cada 10 segundos (`useCocinaPolling`), emite alertas acústicas (`useCocinaSound`) y muestra un banner persistente si se pierde conexión (`CocinaDesconexionBanner.tsx` con `MSG-132`).  
  * **«Hipótesis a validar con usuarios»:** Ambiente de cocina caliente, húmedo, con ruido constante de campanas extractoras, sartenes y comandas verbales; interacción a distancia de lectura ($0.8\text{ m}$ a $1.5\text{ m}$) y manos frecuentemente húmedas, con grasa o con guantes.
* **Dispositivo probable:**  
  * En código: Tablero KDS a dos columnas (`CocinaZonasBoard.tsx`) con tarjetas de alto contraste (`ComandaCard.tsx`) y botones de acción principales de altura completa.  
  * **«Hipótesis a validar con usuarios»:** Monitor táctil o tableta de $10\text{''}$–$15\text{''}$ montada en pared o soporte sobre la mesa de despacho de cocina.
* **Dificultades previsibles:**  
  * En código: Toques involuntarios en el botón de transición de estado de una comanda equivocada (mitigado por la barra `CocinaAvisoDeshacer.tsx` de 10 segundos) o pérdida temporal de red local (informada por `CocinaDesconexionBanner.tsx`).  
  * **«Hipótesis a validar con usuarios»:** Dificultad para escuchar el timbre de nueva comanda cuando la cocina está en máximo ruido, o fatiga visual si el contraste entre notas de observación y nombres de plato no se distingue a más de un metro de distancia.

---

## 3. Especificación de Requisitos de Usuario (ISO 9241-210 — Actividad 2)

La siguiente tabla consolida los requisitos de usuario (`RU-01` a `RU-16`) derivados de las necesidades operativas de los 4 roles y verificados contra las pantallas y componentes reales del repositorio:

| ID | Requisito de usuario | Rol(es) | Pantalla o componente real que lo cumple | Criterio DCU asociado (Norman, Nielsen, Shneiderman, ISO 9241-110) |
| :--- | :--- | :--- | :--- | :--- |
| **RU-01** | Como usuario del sistema, necesito iniciar sesión con mi cuenta, poder visualizar u ocultar mi contraseña y recibir un aviso inmediato si tengo activada la tecla `Bloq Mayús` o si mis credenciales son inválidas, sin que el formulario salte visualmente. | Administrador, Cajero, Mozo, Cocinero | `frontend/src/pages/LoginPage.tsx` (`FormMessage.tsx`, detección `CapsLock`, contenedor de mensaje con altura reservada) | **Nielsen H1** (Visibilidad del estado), **Nielsen H5** (Prevención de errores), **Norman** (Significantes y retroalimentación inmediata), **ISO 9241-110** (Autodescriptividad) |
| **RU-02** | Como personal operativo, necesito acceder en cualquier momento a una guía rápida con las tareas propias de mi rol redactada en lenguaje claro y trato formal de usted. | Administrador, Cajero, Mozo, Cocinero | `frontend/src/config/guiaPorRol.ts`, `frontend/src/components/layout/GuiaModal.tsx`, `frontend/src/components/configuracion/SeccionAyuda.tsx` | **Nielsen H10** (Ayuda y documentación), **ISO 9241-110** (Adecuación al aprendizaje y a la tarea) |
| **RU-03** | Como Mozo o Cajero, necesito identificar de un vistazo qué mesas del salón están `Libres`, `Ocupadas` o `Inactivas` mediante color, ícono y texto explícito, pudiendo filtrarlas rápidamente. | Mozo, Cajero, Administrador | `frontend/src/pages/MesasPage.tsx`, `frontend/src/components/mesas/MesaFilterBar.tsx`, `frontend/src/components/mesas/MesaGrid.tsx`, `frontend/src/components/mesas/MesaCard.tsx` | **Nielsen H1** (Visibilidad del estado), **Nielsen H2** (Correspondencia con el mundo real), **Norman** (Mapeo natural y significantes multimodales) |
| **RU-04** | Como Mozo, necesito ser advertido en la pantalla de salón si el Menú del Día aún no ha sido definido o si se perdió la conexión con el servidor, sabiendo qué antigüedad tienen los datos mostrados. | Mozo, Cajero, Administrador | `frontend/src/pages/MesasPage.tsx` (`MenuDiaAlertaBanner.tsx` con `MSG-204` y banner de desconexión con contador de segundos y botón `Reintentar`) | **Nielsen H1** (Visibilidad del estado), **Nielsen H5** (Prevención de errores), **Nielsen H9** (Recuperación ante errores) |
| **RU-05** | Como Mozo, necesito armar un pedido de mesa combinando platos de carta y menús completos (entrada + fondo), añadiendo notas de preparación específicas por plato (ej. *"sin sal"*) antes de enviarlo a cocina. | Mozo, Administrador | `frontend/src/pages/PedidoMesaPage.tsx`, `frontend/src/components/pedidos/CatalogoPedido.tsx`, `frontend/src/components/pedidos/ArmarMenuCompletoModal.tsx`, `frontend/src/components/pedidos/NotaObservacionModal.tsx`, `frontend/src/components/pedidos/ResumenPedidoPanel.tsx` | **Nielsen H6** (Reconocer antes que recordar), **Shneiderman R7** (Reducir carga de memoria a corto plazo), **ISO 9241-110** (Adecuación a la tarea) |
| **RU-06** | Como Mozo, necesito que el sistema me pida confirmación antes de salir de la toma de pedido si tengo platos seleccionados sin enviar, evitando perder el pedido por un toque o tecla `Escape` accidental. | Mozo, Cajero, Administrador | `frontend/src/pages/PedidoMesaPage.tsx`, `frontend/src/pages/PedidoLlevarPage.tsx`, `frontend/src/components/pedidos/PedidoDescartarModal.tsx` | **Nielsen H3** (Control y libertad del usuario), **Nielsen H5** (Prevención de errores), **Norman** (Restricciones y confirmación ante acciones destructivas), **ISO 9241-110** (Tolerancia a errores) |
| **RU-07** | Como Mozo, necesito recibir una alerta destacada en mi panel de inicio cuando cocina marque un pedido como `Listo`, para recogerlo de inmediato sin que se enfríe. | Mozo | `frontend/src/components/dashboard/DashboardMozoView.tsx` (banner `aviso-pedidos-listos-mozo` con respeto a `useReducedMotion`) | **Nielsen H1** (Visibilidad del estado del sistema), **Norman** (Retroalimentación oportuna), **ISO 9241-110** (Adecuación a la tarea) |
| **RU-08** | Como Cocinero, necesito visualizar las comandas separadas en columnas de `Pendientes` y `En preparación` con su tiempo transcurrido, notas resaltadas y alerta de demora ($\ge 15\text{ min}$), pudiendo avanzar su estado con un solo toque. | Cocinero | `frontend/src/pages/CocinaPage.tsx`, `frontend/src/components/cocina/CocinaZonasBoard.tsx`, `frontend/src/components/cocina/ComandaCard.tsx`, `frontend/src/components/dashboard/DashboardCocineroView.tsx` | **Nielsen H1** (Visibilidad del estado), **Nielsen H8** (Diseño estético y minimalista), **Shneiderman R3** (Retroalimentación informativa), **Norman** (Mapeo espacial de flujo) |
| **RU-09** | Como Cocinero, necesito poder deshacer durante 10 segundos el cambio de estado de una comanda si pulsé por error «Iniciar preparación» o «Marcar como listo». | Cocinero | `frontend/src/pages/CocinaPage.tsx`, `frontend/src/components/cocina/CocinaAvisoDeshacer.tsx`, `frontend/src/hooks/useCocinaOperations.ts` (`RN-78` / `RN-79`) | **Nielsen H3** (Control y libertad del usuario), **Shneiderman R6** (Permitir revertir acciones fácilmente), **ISO 9241-110** (Controlabilidad y tolerancia a errores) |
| **RU-10** | Como Cocinero o Administrador, necesito marcar cualquier plato como agotado desde la pantalla de cocina o de menú del día para impedir inmediatamente que salón o caja lo vendan. | Cocinero, Administrador | `frontend/src/components/menu-dia/PlatosAgotadosModal.tsx`, `frontend/src/components/cocina/CocinaHeaderActions.tsx`, `frontend/src/pages/MenuDiaPage.tsx` | **Nielsen H5** (Prevención de errores), **Norman** (Restricciones lógicas del dominio), **ISO 9241-110** (Adecuación a la tarea) |
| **RU-11** | Como Cajero, necesito abrir la caja registrando el monto inicial del turno y que el sistema me advierta si existe una caja de fecha anterior sin cerrar antes de permitir nuevas operaciones. | Cajero | `frontend/src/pages/CobrosPage.tsx` (`CajaStatusBanner.tsx`), `frontend/src/components/caja/AbrirCajaModal.tsx`, `frontend/src/components/dashboard/DashboardCajeroView.tsx` (`anteriorSinCerrar`) | **Nielsen H5** (Prevención de errores), **Shneiderman R4** (Diseñar diálogos para generar cierre), **Norman** (Funciones forzadas / *forcing functions*) |
| **RU-12** | Como Cajero, necesito cobrar un pedido eligiendo `Boleta` o `Factura`, calculando automáticamente el vuelto en `Efectivo` o validando el código de operación en `Yape`, y generar de inmediato el ticket PDF del comprobante. | Cajero | `frontend/src/pages/CobrosPage.tsx`, `frontend/src/components/cobros/CobroModal.tsx`, `frontend/src/components/cobros/CobroEfectivoSection.tsx`, `frontend/src/components/cobros/CobroYapeSection.tsx`, `frontend/src/components/cobros/TicketComprobanteModal.tsx` | **Nielsen H6** (Reconocer antes que recordar), **Shneiderman R4** (Diálogos con cierre claro), **Shneiderman R7** (Reducir carga de memoria al calcular vuelto automáticamente) |
| **RU-13** | Como Cajero, necesito realizar el arqueo y cierre de caja ingresando el efectivo físico contado, visualizando si el turno cuadra o presenta diferencia, y registrando un motivo obligatorio en caso de descuadre. | Cajero | `frontend/src/components/caja/CerrarCajaModal.tsx` | **Nielsen H5** (Prevención de errores), **Shneiderman R5** (Manejo simple de errores), **ISO 9241-110** (Autodescriptividad y conformidad con las expectativas del usuario) |
| **RU-14** | Como Administrador, necesito consultar reportes de ventas y ranking de platos vendidos filtrando por rangos de fechas predefinidos (`Hoy`, `Ayer`, `Últimos 7 días`, `Este mes`, `Mes anterior`) y exportarlos en PDF o CSV. | Administrador | `frontend/src/pages/ReportesPage.tsx`, `frontend/src/components/reportes/ReportesFilterBar.tsx`, `frontend/src/components/reportes/ReportePlatosTab.tsx`, `frontend/src/components/reportes/ReporteVentasTab.tsx` | **Nielsen H7** (Flexibilidad y eficiencia de uso mediante atajos de fechas), **Shneiderman R2** (Permitir atajos a usuarios frecuentes), **ISO 9241-110** (Adecuación a la tarea) |
| **RU-15** | Como usuario operativo, necesito personalizar el tema visual (claro/oscuro), los avisos sonoros y la orientación lateral del panel de pedidos (mano derecha o izquierda), persistiendo mi preferencia en mi perfil. | Administrador, Cajero, Mozo, Cocinero | `frontend/src/pages/ConfiguracionPage.tsx` (`SeccionApariencia.tsx`, `SeccionAvisos.tsx`, `SeccionPosicionMenu.tsx`), `frontend/src/hooks/useHandedness.ts` | **Nielsen H7** (Flexibilidad y eficiencia de uso), **ISO 9241-110** (Adecuación a la individualización) |
| **RU-16** | Como usuario con sesión activa en una estación compartida, necesito que el sistema me advierta con una cuenta regresiva antes de cerrar mi sesión por inactividad, permitiéndome continuar trabajando con un clic. | Administrador, Cajero, Mozo, Cocinero | `frontend/src/components/layout/InactivityModal.tsx`, `frontend/src/hooks/useInactivityTimer.ts` | **Nielsen H1** (Visibilidad del estado), **Nielsen H3** (Control y libertad del usuario), **Shneiderman R8** (Apoyar el locus de control interno) |
