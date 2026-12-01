# 02. Plan y Plantillas de Prueba de Usabilidad

**Proyecto:** Sistema de Gestión Operativa de Restaurante «Girasoles» (`GirasolesRes`)  
**Marco normativo:** ISO 9241-210:2019 — Actividad 4 (*Evaluar el diseño frente a los requisitos*) e ISO 9241-11:2018 (*Usabilidad: Eficacia, Eficiencia y Satisfacción*)  
**Enfoque de evaluación:** Pruebas moderadas con usuarios mediante protocolo de **pensamiento en voz alta** (*think-aloud*) y cuestionario estandarizado **System Usability Scale (SUS)**.

> **Nota importante:** Este documento constituye el protocolo y las plantillas listas para aplicar con usuarios reales. Todas las tablas de resultados se entregan **vacías** para su registro en campo; no se incluyen resultados ni puntajes simulados.

---

## 1. Protocolo de Evaluación con Usuarios

### 1.1 Muestra de Participantes
* **Tamaño de muestra:** **3 a 5 participantes por cada rol operativo** (total de **12 a 20 participantes**), conforme a la pauta clásica de detección temprana de problemas de usabilidad (Nielsen & Landauer).
* **Distribución por rol:**
  1. **Mozo:** 3 a 5 participantes (`MOZ-P1` a `MOZ-P5`).
  2. **Cocinero:** 3 a 5 participantes (`COC-P1` a `COC-P5`).
  3. **Cajero:** 3 a 5 participantes (`CAJ-P1` a `CAJ-P5`).
  4. **Administrador:** 3 a 5 participantes (`ADM-P1` a `ADM-P5`).
* **Criterio de reclutamiento:** Personas con experiencia o familiaridad en el puesto respectivo de restaurante (salón, cocina, caja o administración), sin haber participado en el desarrollo del software.

### 1.2 Técnica de Pensamiento en Voz Alta (*Think-Aloud Concurrente*)
* Durante la realización de cada tarea, el participante verbaliza en voz alta lo que mira, lo que interpreta de la pantalla, lo que intenta hacer y las dudas que le surgen.
* **Regla del moderador:** El moderador **no guía ni señala botones** durante la tarea. Si el participante guarda silencio por más de 10–15 segundos, el moderador interviene únicamente con preguntas neutras: *«¿Qué está pensando en este momento?»* o *«¿Qué espera que ocurra al pulsar allí?»*. Solo se brinda asistencia si el participante solicita ayuda explícita o queda bloqueado superando el tiempo máximo, registrándolo en la métrica de **Ayuda necesaria**.

### 1.3 Entorno y Preparación de Datos Previos
* **Entorno:** Instancia local o de pruebas de `GirasolesRes` con base de datos PostgreSQL inicializada con los datos semilla (`database/init_girasoles_db.sql`), Menú del Día activo para la fecha de la prueba y al menos una mesa en estado `Libre` y un pedido en estado `Pendiente` / `Listo`.
* **Cuentas de prueba por rol:** Perfiles configurados según el rol evaluado (`LoginPage.tsx` / `LoginDemoProfiles.tsx`).

---

## 2. Escenarios y Tareas Realistas por Rol

Cada participante ejecuta el escenario correspondiente a su rol operativo:

### 2.1 Escenario para el Rol Mozo (`T-MOZ-01`)
* **Título de la tarea:** Tomar un pedido en una mesa libre con una nota de preparación y enviarlo a cocina.
* **Pantallas y componentes reales involucrados:**  
  `frontend/src/pages/MesasPage.tsx` (`MesaFilterBar.tsx`, `MesaGrid.tsx`, `MesaCard.tsx`) → `frontend/src/pages/PedidoMesaPage.tsx` (`CatalogoPedido.tsx`, `ArmarMenuCompletoModal.tsx`, `NotaObservacionModal.tsx`, `ResumenPedidoPanel.tsx`).
* **Enunciado que se lee al participante:**  
  > *«Acaban de sentarse dos clientes en una mesa libre del salón. Ingrese al módulo de Mesas, seleccione una mesa en estado "Libre", agregue al pedido un Menú Completo (o un plato de carta) y añada en uno de los platos la nota de preparación "Sin ají, poco condimento". Finalmente, envíe el pedido a cocina.»*
* **Criterios de éxito objetivos:**
  1. El participante identifica y selecciona una mesa con estado `Libre` en `MesasPage.tsx`.
  2. Agrega los ítems solicitados al resumen del pedido en `PedidoMesaPage.tsx`.
  3. Abre el modal de observación (`NotaObservacionModal.tsx`), escribe la nota *"Sin ají, poco condimento"* y la guarda en la línea del plato.
  4. Pulsa **«Enviar a Cocina»** (`ResumenPedidoPanel.tsx`), el pedido se registra con éxito y la mesa pasa al estado `Ocupada`.

---

### 2.2 Escenario para el Rol Cocinero (`T-COC-01`)
* **Título de la tarea:** Recibir una comanda en cocina, iniciar su preparación, marcarla como lista y deshacer un cambio de estado por error.
* **Pantallas y componentes reales involucrados:**  
  `frontend/src/pages/CocinaPage.tsx` (`CocinaZonasBoard.tsx`, `ComandaCard.tsx`, `CocinaAvisoDeshacer.tsx` con ventana de 10 segundos según `RN-78`/`RN-79`).
* **Enunciado que se lee al participante:**  
  > *«Usted se encuentra en la pantalla de Cocina (KDS). Localice la comanda pendiente recién llegada de salón, verifique si algún plato tiene una nota especial de preparación y pulse "Iniciar preparación". A continuación, suponga que pulsó por error "Marcar como listo" antes de terminar de emplatar: revierta inmediatamente esa acción usando la opción de deshacer antes de que desaparezca el aviso, y luego vuelva a marcarla como lista cuando esté terminada.»*
* **Criterios de éxito objetivos:**
  1. El participante localiza la comanda en la columna **Pendientes** (`CocinaZonasBoard.tsx`) e identifica verbalmente la nota del plato.
  2. Pulsa **«Iniciar preparación»** (`ComandaCard.tsx`) y la comanda pasa a la columna **En preparación**.
  3. Tras pulsar **«Marcar como listo»** de forma prematura, utiliza el botón **«Deshacer»** en la barra inferior `CocinaAvisoDeshacer.tsx` dentro de la ventana de 10 segundos, devolviendo la comanda a `En preparación`.
  4. Confirma finalmente **«Marcar como listo»** para despachar el pedido hacia el salón.

---

### 2.3 Escenario para el Rol Cajero (`T-CAJ-01`)
* **Título de la tarea:** Cobrar un pedido en efectivo calculando el vuelto y emitir el comprobante.
* **Pantallas y componentes reales involucrados:**  
  `frontend/src/pages/CobrosPage.tsx` (`CajaStatusBanner.tsx`, `AbrirCajaModal.tsx` si la caja estuviera cerrada, `CobrosTable.tsx`) → `frontend/src/components/cobros/CobroModal.tsx` (`CobroEfectivoSection.tsx`) → `frontend/src/components/cobros/TicketComprobanteModal.tsx`.
* **Enunciado que se lee al participante:**  
  > *«El cliente de la mesa atendida se acerca a caja para pagar su consumo en efectivo con un billete de S/ 50.00 (o el billete superior inmediato al total del pedido) y solicita una Boleta de Venta. Verifique que la caja esté abierta, seleccione el pedido pendiente de cobro, registre el monto recibido en efectivo para verificar el vuelto que debe entregarle y confirme el cobro para emitir el comprobante.»*
* **Criterios de éxito objetivos:**
  1. El participante verifica que la caja esté en estado `Abierta` en `CobrosPage.tsx` (o la abre en `AbrirCajaModal.tsx` si se parte de caja cerrada).
  2. Localiza el pedido en `CobrosTable.tsx` y abre `CobroModal.tsx`.
  3. Selecciona tipo de comprobante `Boleta` y método de pago `Efectivo` (`CobroEfectivoSection.tsx`), ingresa el monto entregado por el cliente y verifica en pantalla el vuelto calculado automáticamente.
  4. Confirma el cobro y visualiza el comprobante emitido en `TicketComprobanteModal.tsx`.

---

### 2.4 Escenario para el Rol Administrador (`T-ADM-01`)
* **Título de la tarea:** Consultar un reporte de ventas por rango de fechas y exportarlo.
* **Pantallas y componentes reales involucrados:**  
  `frontend/src/pages/ReportesPage.tsx` (`ReportesFilterBar.tsx`, `ReporteVentasTab.tsx`, botones de exportación `PDF` y `CSV`).
* **Enunciado que se lee al participante:**  
  > *«Al cierre de la semana, usted necesita revisar los ingresos y el detalle de ventas registradas en los últimos 7 días (o del mes actual) y descargar el archivo del reporte para archivarlo. Ingrese al módulo de Reportes, cambie a la pestaña "Reporte de Ventas", aplique el filtro de fechas correspondiente y exporte el reporte en formato PDF o CSV.»*
* **Criterios de éxito objetivos:**
  1. El participante navega a `ReportesPage.tsx` desde el menú lateral (`Sidebar.tsx`).
  2. Selecciona la pestaña **«Reporte de Ventas»** (`ReporteVentasTab.tsx`).
  3. Utiliza los atajos rápidos o selectores de fecha en `ReportesFilterBar.tsx` (por ejemplo, `Últimos 7 días` o `Este mes`) y consulta la tabla/indicadores actualizados.
  4. Pulsa el botón de exportación (**«PDF»** o **«CSV»**) y descarga el archivo generado sin errores.

---

## 3. Definición de Métricas de Usabilidad (ISO 9241-11)

Para cada tarea y participante se registran 5 métricas cuantitativas y cualitativas:

1. **Tarea completada (Eficacia):**
   * `Sí`: El participante alcanza todos los criterios de éxito de la tarea.
   * `Parcial`: Alcanza el objetivo únicamente tras recibir una pista del moderador.
   * `No`: Abandona la tarea, produce un resultado incorrecto sin advertirlo o supera el tiempo límite (180 segundos).
2. **Tiempo en segundos (Eficiencia):**
   * Tiempo cronometrado desde que el participante termina de escuchar el enunciado e inicia el primer clic/toque hasta que completa el último criterio de éxito de la tarea.
3. **Número de errores (Eficacia / Tolerancia a errores):**
   * Cantidad de acciones no intencionadas, clics en opciones incorrectas, envíos de formulario rechazados por validación o navegaciones a vistas ajenas al flujo de la tarea.
4. **Ayuda necesaria (Autodescriptividad):**
   * Número de veces (`0`, `1`, `2`…) que el participante solicitó asistencia expresa al moderador o consultó la guía rápida (`GuiaModal.tsx`) para poder continuar.
5. **Puntaje SUS (Satisfacción — System Usability Scale):**
   * Puntaje global de `0` a `100` obtenido al finalizar las tareas del rol mediante el cuestionario estándar de 10 ítems de John Brooke.

---

## 4. Cuestionario SUS Completo en Español (10 Ítems)

Al concluir las tareas de su rol, el participante responde los 10 ítems siguientes en una escala Likert de **1** (*Totalmente en desacuerdo*) a **5** (*Totalmente de acuerdo*):

| N.º | Afirmación (System Usability Scale — versión en español con trato formal) | 1 (Totalmente en desacuerdo) | 2 | 3 (Neutral) | 4 | 5 (Totalmente de acuerdo) |
| :-: | :--- | :-: | :-: | :-: | :-: | :-: |
| **1** | Creo que me gustaría utilizar este sistema con frecuencia. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **2** | Encontré el sistema innecesariamente complejo. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **3** | Pensé que el sistema era fácil de usar. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **4** | Creo que necesitaría el apoyo de un técnico para poder utilizar este sistema. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **5** | Encontré que las diversas funciones de este sistema estaban bien integradas. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **6** | Pensé que había demasiada inconsistencia en este sistema. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **7** | Me imagino que la mayoría de las personas aprenderían a usar este sistema muy rápidamente. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **8** | Encontré el sistema muy engorroso de usar. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **9** | Me sentí muy seguro/a utilizando el sistema. | [ ] | [ ] | [ ] | [ ] | [ ] |
| **10** | Necesité aprender muchas cosas antes de poder ponerme a trabajar con este sistema. | [ ] | [ ] | [ ] | [ ] | [ ] |

### Fórmula de Cálculo del Puntaje SUS
1. Para los **ítems impares** ($1, 3, 5, 7, 9$): reste $1$ a la puntuación marcada por el participante ($X_i - 1$).
2. Para los **ítems pares** ($2, 4, 6, 8, 10$): reste a $5$ la puntuación marcada por el participante ($5 - X_i$).
3. Sume las 10 puntuaciones convertidas (rango de $0$ a $40$) y multiplique el total por $2.5$ para obtener el puntaje SUS en escala de $0$ a $100$:
   $$\text{SUS} = 2.5 \times \left( \sum_{i \in \{1,3,5,7,9\}} (X_i - 1) + \sum_{j \in \{2,4,6,8,10\}} (5 - X_j) \right)$$
4. **Criterio de interpretación de referencia:** Un puntaje $\text{SUS} \ge 68$ indica una usabilidad superior al promedio estándar; $\text{SUS} \ge 80$ indica una experiencia excelente.

---

## 5. Guion de la Sesión y Consentimiento Informado Breve

### 5.1 Guion del Moderador para la Sesión (15 a 20 minutos por participante)

1. **Bienvenida y propósito (2 min):**  
   *«Buenos días / buenas tardes. Muchas gracias por participar en esta sesión. Estamos evaluando la facilidad de uso del sistema de restaurante **GirasolesRes**. Quiero recalcar que **lo que estamos poniendo a prueba es el sistema, no a usted**: no existen respuestas ni clics equivocados. Si algo resulta confuso o difícil de encontrar, eso nos ayuda a mejorar el programa.»*
2. **Explicación del pensamiento en voz alta (1 min):**  
   *«Mientras realiza la actividad, le pediré que diga en voz alta todo lo que va pensando: qué está buscando en la pantalla, qué cree que hará cada botón y cualquier duda que tenga. Yo tomaré notas en silencio y no intervendré a menos que usted me pida ayuda.»*
3. **Lectura y firma del consentimiento informado (1 min):**  
   Se entrega o lee el formato de la sección 5.2 antes de iniciar.
4. **Ejecución de la tarea del rol (5 a 10 min):**  
   Se entrega el enunciado impreso o se lee en voz alta (`T-MOZ-01`, `T-COC-01`, `T-CAJ-01` o `T-ADM-01`), se inicia el cronómetro y se registran tiempos, errores, ayudas y observaciones en la plantilla de la sección 6.
5. **Aplicación del cuestionario SUS y cierre (3 min):**  
   El participante completa los 10 ítems del SUS y responde una pregunta abierta final: *«¿Qué fue lo más cómodo y qué fue lo más incómodo o confuso de la pantalla que utilizó?»*.

---

### 5.2 Formato de Consentimiento Informado Breve

> **CONSENTIMIENTO INFORMADO PARA PRUEBA DE USABILIDAD — PROYECTO GIRASOLESRES**
>
> Yo, \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_, acepto participar de manera voluntaria en una sesión de evaluación de usabilidad del sistema **GirasolesRes** para el rol de **[\_\_] Mozo / [\_\_] Cocinero / [\_\_] Cajero / [\_\_] Administrador**.
>
> He sido informado/a de que:
> 1. El objetivo de la sesión es evaluar la interfaz del software y detectar oportunidades de mejora de diseño centrado en el usuario (ISO 9241-210).
> 2. Se registrarán métricas anónimas de desempeño de la tarea (tiempo empleado, pasos realizados, observaciones verbales y cuestionario de satisfacción SUS). No se grabarán datos personales sensibles ni credenciales privadas.
> 3. Mi participación es voluntaria y puedo pausar o dar por terminada la prueba en cualquier momento sin ninguna consecuencia.
>
> **Código de participante asignado:** \_\_\_\_\_\_\_\_\_\_\_\_  
> **Fecha:** \_\_\_\_ / \_\_\_\_ / 202\_\_  
> **Firma o conformidad del participante:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_

---

## 6. Plantillas de Registro de Resultados (Tablas Vacías)

### 6.1 Registro de Ejecución de Tareas por Rol (3 a 5 participantes por rol)

#### A. Rol Mozo — Tarea `T-MOZ-01` (Pedido de mesa con nota y envío a cocina)
| ID Participante | Fecha | ¿Tarea completada? (Sí / Parcial / No) | Tiempo (segundos) | N.º de errores | Ayuda necesaria (N.º de veces) | Observaciones de pensamiento en voz alta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `MOZ-P1` | | | | | | |
| `MOZ-P2` | | | | | | |
| `MOZ-P3` | | | | | | |
| `MOZ-P4` | | | | | | |
| `MOZ-P5` | | | | | | |

#### B. Rol Cocinero — Tarea `T-COC-01` (Comanda en KDS, iniciar, marcar lista y deshacer error en 10 s)
| ID Participante | Fecha | ¿Tarea completada? (Sí / Parcial / No) | Tiempo (segundos) | N.º de errores | Ayuda necesaria (N.º de veces) | Observaciones de pensamiento en voz alta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `COC-P1` | | | | | | |
| `COC-P2` | | | | | | |
| `COC-P3` | | | | | | |
| `COC-P4` | | | | | | |
| `COC-P5` | | | | | | |

#### C. Rol Cajero — Tarea `T-CAJ-01` (Cobro en efectivo con cálculo de vuelto y emisión de comprobante)
| ID Participante | Fecha | ¿Tarea completada? (Sí / Parcial / No) | Tiempo (segundos) | N.º de errores | Ayuda necesaria (N.º de veces) | Observaciones de pensamiento en voz alta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CAJ-P1` | | | | | | |
| `CAJ-P2` | | | | | | |
| `CAJ-P3` | | | | | | |
| `CAJ-P4` | | | | | | |
| `CAJ-P5` | | | | | | |

#### D. Rol Administrador — Tarea `T-ADM-01` (Consulta de reporte de ventas por fecha y exportación PDF/CSV)
| ID Participante | Fecha | ¿Tarea completada? (Sí / Parcial / No) | Tiempo (segundos) | N.º de errores | Ayuda necesaria (N.º de veces) | Observaciones de pensamiento en voz alta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ADM-P1` | | | | | | |
| `ADM-P2` | | | | | | |
| `ADM-P3` | | | | | | |
| `ADM-P4` | | | | | | |
| `ADM-P5` | | | | | | |

---

### 6.2 Registro de Respuestas del Cuestionario SUS (Vacío)

| ID Participante | Rol | Ítem 1 | Ítem 2 | Ítem 3 | Ítem 4 | Ítem 5 | Ítem 6 | Ítem 7 | Ítem 8 | Ítem 9 | Ítem 10 | Puntaje SUS ($0\text{--}100$) |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| `MOZ-P1` | Mozo | | | | | | | | | | | |
| `MOZ-P2` | Mozo | | | | | | | | | | | |
| `MOZ-P3` | Mozo | | | | | | | | | | | |
| `COC-P1` | Cocinero | | | | | | | | | | | |
| `COC-P2` | Cocinero | | | | | | | | | | | |
| `COC-P3` | Cocinero | | | | | | | | | | | |
| `CAJ-P1` | Cajero | | | | | | | | | | | |
| `CAJ-P2` | Cajero | | | | | | | | | | | |
| `CAJ-P3` | Cajero | | | | | | | | | | | |
| `ADM-P1` | Administrador | | | | | | | | | | | |
| `ADM-P2` | Administrador | | | | | | | | | | | |
| `ADM-P3` | Administrador | | | | | | | | | | | |

---

### 6.3 Consolidado de Problemas Detectados en Sesiones con Usuarios (Vacío)

| ID Hallazgo | Rol / Tarea donde ocurrió | Pantalla / Componente involucrado | Descripción del problema observado | Frecuencia (N.º de participantes afectados) | Severidad ($0\text{--}4$) | Acción correctiva propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PU-01` | | | | | | |
| `PU-02` | | | | | | |
| `PU-03` | | | | | | |
| `PU-04` | | | | | | |

---

## 7. Pruebas Automáticas de Accesibilidad (WCAG 2.2 / `vitest-axe`)

Para garantizar la evaluación continua de accesibilidad (ISO 9241-210 / P23) sin modificar la lógica de negocio, el proyecto cuenta con una suite automatizada en `frontend/src/test/a11y.test.tsx` impulsada por **`vitest-axe`** que audita automáticamente:

- `LoginPage` (pantalla de inicio de sesión)
- `InputField` (estado normal y estado con error de validación)
- `ProductoCard` (producto disponible con cantidad en borrador y producto agotado)
- `ModalWrapper` (diálogo modal base con foco y etiquetas ARIA)
- `CobroModal` (flujo completo de cobro con métodos de pago y comprobante)

### Cómo ejecutar `test:a11y`

Desde la raíz del repositorio (en entornos Node 20 / CI):

```bash
npm --prefix frontend run test:a11y
```

En entornos locales con Node 24+ (donde el flag `--harmony-iterator-helpers` de `vitest.config.ts` ya es nativo):

```bash
npm --prefix frontend run test:a11y -- --execArgv="--import=./src/test/node20-preload.mjs"
```

> **Nota técnica:** La regla `color-contrast` se excluye únicamente en el entorno `jsdom` (al no existir renderizado canvas real); el contraste AA ($\ge 4.5:1$) se verifica mediante los tokens semánticos documentados en `P09` y auditoría en navegador real.

---

## 8. Verificación Técnica del Equipo de Desarrollo Post-Correcciones (No es Prueba con Usuarios)

> **Aclaración metodológica:** Esta sección documenta una **verificación técnica ejecutada por el equipo de desarrollo**, **no** una prueba empírica con usuarios reales. Las tablas de la Sección 6 y de la subsección 8.3 permanecen **vacías** porque aún no se han ejecutado sesiones presenciales con participantes humanos reales (no se inventan entrevistas ni puntajes SUS). Como evaluación técnica inmediata tras completar las iteraciones `IT-01` a `IT-19`, el **2026-11-30** se repitieron en vivo en el navegador real (`http://localhost:5173` contra la API real en `http://localhost:5050` y PostgreSQL `girasoles_db`) las **4 tareas oficiales de P02** más la validación de ruta 404 (`P24`), comparando el estado observado frente a la línea base previa (`IT-00` / `03-evaluacion-heuristica.md`).

### 8.1 Resultados de la Verificación Técnica del Equipo de Desarrollo (2026-11-30)

| Tarea / Escenario | Rol | ¿Completada? | Clics aprox. | Errores consola / `alert()` | Mejoras verificadas en vivo y hallazgos |
| :--- | :--- | :---: | :-: | :-: | :--- |
| **Ruta 404 (`P24`)** (`/ruta-inexistente-prueba`) | Público | **Sí** | 1 | `0` / `0` | Mostró «No encontramos la página», la ruta solicitada y «Volver al inicio»; regresó a `/` y la barra de categorías de la carta permaneció fija (`y=80`) al hacer scroll de 350 px. |
| **`T-MOZ-01`** (Mesa libre → pedido + nota `"Sin ají, poco condimento"` → envío a cocina) | Mozo | **Sí** *(tras ajuste `IT-20`)* | ~11 | `0` / `0` | `#/mesas` mostró contadores en filtros (`Todas 11`, `Libres 10`, `Ocupadas 1`, `Mis mesas 0`) y buscador; `#/pedidos-mesa` mostró chip **«Más pedidos»** y registró Pedido N.º 2 (`201`); `#/pedidos` mostró **`EstadoPedidoTimeline`** en la fila del Mozo y en el modal de detalle. **Hallazgo detectado y corregido (`IT-20`):** a 1015 px (`< lg`), `overflow-hidden` en `CatalogoPedido.tsx` desplazaba los chips fuera de pantalla; se corrigió a `lg:overflow-hidden` + `root` adaptativo en `IntersectionObserver`. |
| **`T-COC-01`** (KDS: localizar nota → iniciar → marcar listo → deshacer en 10 s → confirmar listo) | Cocinero | **Sí** | ~7 | `0` / `0` | Nota `"Obs: Sin ají, poco condimento"` visible en la comanda; «Iniciar preparación», «Marcar como listo» y «Deshacer» dentro de 10 s funcionaron sin ningún `alert()` nativo. *Observación menor (backlog):* el toast dijo `"Comanda N.º 1"` / `"a el mozo"`. |
| **`T-CAJ-01`** (Abrir caja si cerrada → cobrar en efectivo con vuelto → emitir Boleta) | Cajero | **Sí** | ~13 | `0` / `0` | Flujo completo en `#/caja` (cierre de turno pendiente previo + apertura con chip `S/ 100` + cobro de Pedido N.º 2 de `S/ 18.00` con `S/ 100.00`): cálculo automático de vuelto `S/ 82.00` y emisión de Boleta `B001-000002` en `TicketComprobanteModal` con nota incluida (`201`). |
| **`T-ADM-01`** (Reportes → Ventas → Últimos 7 días → gráfico/tabla → recarga `F5` → exportar CSV) | Administrador | **Sí** | ~9 | `0` / `0` | Gráfico SVG «Tendencia de ventas por día» renderizado con alternador **«Ver como tabla»** / **«Ver como gráfico»**; `F5` mantuvo `#/reportes` (`P06`); exportación descargó `Reporte_Ventas_2026-11-24_2026-11-30.csv` con toast de confirmación y 0 errores de consola. |

### 8.2 Comparativa Objetiva: Antes (`IT-00`) vs. Después (`IT-01`–`IT-20`)

| Criterio / Tarea P02 | Antes de las correcciones (`IT-00`) | Después de las correcciones (`IT-01`–`IT-20`) | Cambio verificado |
| :--- | :--- | :--- | :--- |
| **`T-MOZ-01` (Salón, toma de pedido y seguimiento)** | Mesas sin buscador ni contadores en filtros ni «Mis mesas»; pérdida de borrador al recargar; catálogo sin «Más pedidos» ni categorías fijas; sin línea de tiempo de estado; sin «Repetir última ronda». | Buscador (`Esc`), contadores, «Mis mesas», capacidad y zonas opcionales; borrador persistente (`sessionStorage`); categorías sticky (`< lg` y `lg+`) + «Más pedidos»; `EstadoPedidoTimeline` accesible y «Repetir última ronda». | **Mejora integral** en eficacia, eficiencia y retroalimentación (Nielsen H1, H5, H6, H7). |
| **`T-COC-01` (KDS y recuperación de errores)** | Errores de red mostraban `alert()` bloqueante del navegador (`H-01`); texto del contador de deshacer con contraste `< 4.5:1` (`P09`). | 0 `alert()` nativos; avisos no bloqueantes con botón «Reintentar»; contraste WCAG AA (`12.09:1` / `9.75:1`) en la barra de deshacer de 10 s. | **Resuelto `H-01` (severidad 3)** y contraste AA verificado. |
| **`T-CAJ-01` (Cobro en efectivo y emisión)** | Campos de monto/DNI/RUC sin `inputMode` numérico/decimal móvil; errores de caja/cierres con `alert()`; tablas sin `<caption>`. | Teclado numérico/decimal (`inputMode`), `autoComplete`/`enterKeyHint`, 0 `alert()`, tablas con `scope` y `<caption>`, y `CobroModal` con **0 violaciones `vitest-axe`**. | **Reducción de errores de entrada** y cumplimiento WCAG 2.2 automatizado. |
| **`T-ADM-01` (Reportes, navegación y administración)** | `F5` perdía la vista de Reportes; solo tablas sin gráficos ni `aria-sort`; botones admin de mesas de 28 px; rutas desconocidas abrían la landing. | `F5` conserva `#/reportes`; gráficos SVG `BarChart`/`LineChart` con «Ver como tabla»; `aria-sort` en tabla ordenable; botones admin de 44 px; página 404 amable con «Volver al inicio». | **Cumplimiento de Ley de Fitts, WCAG 1.3.1 / 1.4.1** y persistencia de navegación. |
| **Calidad automatizada del repositorio** | Sin suite `vitest-axe`. | `dotnet test` **346/346**, `oxlint` **0 errores**, `tsc -b && vite build` limpio, `test:a11y` **6/6 (0 violaciones)**. | **Evaluación continua operativa** (ISO 9241-210). |

### 8.3 Plantilla Comparativa para Sesiones con Usuarios Reales: Ronda 1 vs. Ronda 2 (Vacía)

> Complete esta tabla cuando se realicen las pruebas presenciales con 3 a 5 usuarios reales por rol (antes y después de las mejoras o entre versiones futuras):

| Rol / Tarea | Métrica | Ronda 1 (Pre-mejoras — usuarios reales) | Ronda 2 (Post-mejoras — usuarios reales) | Variación ($\Delta$) |
| :--- | :--- | :---: | :---: | :---: |
| **Mozo (`T-MOZ-01`)** | Tasa de éxito (%) / Tiempo medio (s) / Errores / SUS | *(Pendiente de campo)* | *(Pendiente de campo)* | |
| **Cocinero (`T-COC-01`)** | Tasa de éxito (%) / Tiempo medio (s) / Errores / SUS | *(Pendiente de campo)* | *(Pendiente de campo)* | |
| **Cajero (`T-CAJ-01`)** | Tasa de éxito (%) / Tiempo medio (s) / Errores / SUS | *(Pendiente de campo)* | *(Pendiente de campo)* | |
| **Administrador (`T-ADM-01`)** | Tasa de éxito (%) / Tiempo medio (s) / Errores / SUS | *(Pendiente de campo)* | *(Pendiente de campo)* | |
| **Promedio Global** | **Puntaje SUS ($0\text{--}100$)** | *(Pendiente de campo)* | *(Pendiente de campo)* | |


