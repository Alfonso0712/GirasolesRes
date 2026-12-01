# 04. Registro de Iteraciones del Proceso DCU (ISO 9241-210)

**Proyecto:** Sistema de Gestión Operativa de Restaurante «Girasoles» (`GirasolesRes`)  
**Marco normativo:** ISO 9241-210:2019 (*Ergonomics of human-system interaction — Part 210: Human-centred design for interactive systems*)  
**Propósito:** Mantener la trazabilidad viva e iterativa entre el contexto de uso, los requisitos de usuario, los hallazgos de evaluación heurística o con usuarios y los cambios incrementales de código que se aplicarán a partir de `P05`.

---

## 1. Correspondencia de las 4 Actividades de ISO 9241-210 con el Proyecto

El estándar **ISO 9241-210** establece que el Diseño Centrado en el Usuario (DCU) es un ciclo iterativo compuesto por **4 actividades fundamentales**. A continuación se documenta cómo se articula cada actividad con los documentos `01` a `04` de `docs/dcu/` y con las iteraciones de código (`P05` en adelante):

### Actividad 1: Comprender y especificar el contexto de uso (ISO 9241-210, cláusula 6.2)
* **Documento donde se materializa:** `docs/dcu/01-contexto-personas-requisitos.md` (Secciones 1 y 2).
* **Evidencia en el sistema:** Identificación de los 4 roles reales (**Administrador**, **Cajero**, **Mozo** y **Cocinero**) a partir de `frontend/src/config/guiaPorRol.ts`, `frontend/src/config/navigationConfig.ts` y las vistas específicas por rol (`DashboardAdminView.tsx`, `DashboardCajeroView.tsx`, `DashboardMozoView.tsx`, `DashboardCocineroView.tsx`), detallando objetivos, tareas frecuentes, pantallas reales donde se ejecutan, entorno físico/social, dispositivos probables, dificultades previsibles e hipótesis explícitas a validar en campo.

### Actividad 2: Especificar los requisitos del usuario (ISO 9241-210, cláusula 6.3)
* **Documento donde se materializa:** `docs/dcu/01-contexto-personas-requisitos.md` (Sección 3, Tabla `RU-01` a `RU-16`).
* **Evidencia en el sistema:** Especificación estructurada de 16 requisitos de usuario trazados directamente hacia el rol destinatario, el archivo o componente real que lo satisface (`LoginPage.tsx`, `MesasPage.tsx`, `PedidoMesaPage.tsx`, `CocinaPage.tsx`, `CocinaAvisoDeshacer.tsx`, `CobrosPage.tsx`, `CerrarCajaModal.tsx`, `ReportesPage.tsx`, `ConfiguracionPage.tsx`, `InactivityModal.tsx`) y su principio de diseño asociado (Norman, Nielsen, Shneiderman e ISO 9241-110).

### Actividad 3: Producir soluciones de diseño para cumplir los requisitos (ISO 9241-210, cláusula 6.4)
* **Documento donde se materializa:** `docs/dcu/04-registro-iteraciones.md` (Sección 2 de este documento) + cambios incrementales de código desde **`P05` en adelante**.
* **Articulación con los cambios de código (`P05+`):**
  * Cada incremento de diseño o mejora de interfaz (`P05`, `P06`, `P07`, etc.) parte de un requisito de usuario (`RU-xx` de `01-contexto-personas-requisitos.md`) y/o de un hallazgo heurístico o de prueba de usabilidad (`H-xx` de `03-evaluacion-heuristica.md` o `PU-xx` de `02-plan-pruebas-usabilidad.md`).
  * La solución se implementa de forma atómica en su rama correspondiente respetando las reglas de protección (`P00`), las capas de arquitectura (`AGENTS.md`), los tokens de `frontend/src/index.css`, objetivos táctiles $\ge 44\text{ px}$ y trato formal de usted.
  * Una vez verificado con `lint`, `test` y `build`, el cambio se registra en la tabla de la Sección 2 de este documento detallando el estado **Antes** y **Después**.

### Actividad 4: Evaluar el diseño frente a los requisitos (ISO 9241-210, cláusula 6.5)
* **Documentos donde se materializa:**
  1. **Evaluación por inspección de expertos (Heurística):** `docs/dcu/03-evaluacion-heuristica.md` (Matriz de 9 pantallas × criterios DCU y catálogo de hallazgos `H-01` a `H-10` con severidad `0` a `4`).
  2. **Evaluación empírica con usuarios (Pruebas de usabilidad):** `docs/dcu/02-plan-pruebas-usabilidad.md` (Protocolo de pensamiento en voz alta con 3 a 5 participantes por rol, tareas `T-MOZ-01`, `T-COC-01`, `T-CAJ-01`, `T-ADM-01`, métricas de eficacia/eficiencia y cuestionario SUS de 10 ítems).
* **Retroalimentación del ciclo:** Los resultados de la evaluación en `02` y `03` alimentan nuevas filas en `04-registro-iteraciones.md`, cerrando el bucle iterativo exigido por ISO 9241-210 hasta que los requisitos `RU-01`..`RU-16` se cumplan sin brechas de severidad alta.

---

## 2. Tabla de Registro de Iteraciones

La fila `IT-00` establece la línea base documental (`P01`–`P04`). Las filas **`IT-01` a `IT-15` se dejan preparadas y vacías** para completarse conforme se ejecuten los prompts `P05` en adelante:

| ID | Hallazgo | Evidencia (archivo/componente) | Cambio realizado | Antes | Después | Criterio DCU | Fecha |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **IT-00** | Línea base DCU: necesidad de formalizar el contexto de uso, requisitos por rol, protocolo de pruebas SUS y auditoría heurística de las 9 pantallas antes de tocar código (`P01`–`P04`). | `docs/dcu/01-contexto-personas-requisitos.md`, `docs/dcu/02-plan-pruebas-usabilidad.md`, `docs/dcu/03-evaluacion-heuristica.md`, `docs/dcu/04-registro-iteraciones.md` | Creación de los 4 artefactos normativos del proceso DCU sin modificar código productivo. | El repositorio contaba con componentes y guardias de usabilidad en código, pero sin documentación trazable de las 4 actividades de ISO 9241-210. | Las 4 actividades de ISO 9241-210 quedan documentadas y vinculadas a archivos reales, con 16 requisitos (`RU-01`..`RU-16`), plan SUS y 10 hallazgos heurísticos (`H-01`..`H-10`) listos para iterar desde `P05`. | **ISO 9241-210** (Actividades 1, 2, 3 y 4) | 2026-11-30 |
| **IT-01** | | | | | | | |
| **IT-02** | | | | | | | |
| **IT-03** | | | | | | | |
| **IT-04** | | | | | | | |
| **IT-05** | | | | | | | |
| **IT-06** | | | | | | | |
| **IT-07** | | | | | | | |
| **IT-08** | | | | | | | |
| **IT-09** | | | | | | | |
| **IT-10** | | | | | | | |
| **IT-11** | | | | | | | |
| **IT-12** | | | | | | | |
| **IT-13** | | | | | | | |
| **IT-14** | | | | | | | |
| **IT-15** | | | | | | | |
