# BILLE — Tu plata, tus decisiones (v3)

Aplicación web de bienestar financiero desarrollada con React, TypeScript, Vite, Tailwind CSS, Recharts y Lucide.

## Requisitos
- Node.js 20 o superior recomendado
- npm

## Cómo ejecutar
1. Descomprimí el proyecto.
2. Abrí una terminal dentro de la carpeta del proyecto (donde está `package.json`).
3. Ejecutá `npm install` (en PowerShell, si está bloqueado, usá `npm.cmd install`).
4. Ejecutá `npm run dev` (o `npm.cmd run dev`).
5. Abrí la URL local que indique Vite (normalmente `http://localhost:5173`).

## Qué incluye esta versión
- **Dashboard dinámico por período:** balance, ingresos, gastos, tasa de ahorro, evolución real en `Actividad financiera` y dos gráficos de torta simétricos (`De dónde vienen tus ingresos` y `En qué gastás`).
- **Modo privacidad:** botón en el encabezado para ocultar/mostrar todos los importes (`$ •••••`) con un clic.
- **Insights financieros dinámicos:** carrusel generado a partir de tus datos reales (alertas de presupuesto, categoría principal, distribución 50/30/20, gastos hormiga y meta más cercana).
- **Presupuestos mensuales y Termómetro 50/30/20:** topes por categoría con alertas visuales (verde / amarillo / rojo) y diagnóstico automático de Necesidades, Deseos y Ahorro.
- **Movimientos avanzados:** buscador, filtros por período/tipo/categoría/etiqueta, ordenamiento, edición en el lugar y detector automático de **gastos fijos** y **gastos hormiga** (con proyección anual).
- **Objetivos de ahorro:** modal propio para sumar aportes (con montos rápidos y opción de registrar el aporte en Movimientos).
- **Educación financiera joven y amigable:** 10 guías prácticas explicadas en lenguaje claro para todo público (incluyendo tarjetas de crédito con apartado de historial crediticio, préstamos/tasas TNA-TEA-CFT, créditos hipotecarios y compra/ahorro en dólares) con botón **VER MÁS** y ejemplos cotidianos.
- **Animaciones y micro-interacciones:** transiciones suaves entre secciones, entradas escalonadas, resplandor ambiental dark fintech, modales animados, barras con brillo fluido y respeto por `prefers-reduced-motion`.
- **Respaldo y gestión de datos:** exportación a CSV (compatible con Excel/Sheets), copia de seguridad/importación en JSON, modo "Arrancar de cero" y restauración de datos demo.

## Identidad visual BILLE — Stonks Edition
- `public/bille-stonks-logo.png`: logo completo para presentaciones y piezas de marca.
- `public/bille-stonks-mark.png`: recorte del personaje y la flecha de crecimiento, usado en la navegación y como favicon.
- Paleta dark fintech: fondo `#090912`, superficies `#151321`, violeta `#8B5CF6`, verde `#39D98A`.

- **Valores fijos de referencia y conversión enfocada en ahorro:** inflación anual fija en `33,1%` y dólar fijo en `$1.600 ARS`, mostrando las opciones de conversión ARS ↔ USD únicamente en las secciones de ahorro (`Ahorros` y `Simulador de ahorro`) para mantener los gastos en pesos claros y sin ruido.
- **Control de Tarjeta de Crédito (separado de Cuotas):** reúne automáticamente cada gasto realizado con `Tarjeta de Crédito`, permite marcar consumos como pagados al banco e incluye un simulador con ingreso manual de tasa del banco (TNA %) y gráfico de crecimiento de la deuda si no pagás a tiempo.
- **Carrusel interactivo en Herramientas:** selector tipo carrusel con tarjetas superpuestas y transición animada entre las 7 herramientas financieras.
- **Aprender conectado y simétrico:** grilla uniforme de 2 columnas (5 filas × 2) donde las 10 guías te redirigen directo a la herramienta correspondiente de BILLE al terminar de leer `VER MÁS`.
- **Simulador de préstamos bancarios:** calcula cuotas bajo Sistema Francés, TEA, CFT estimado con IVA sobre intereses (21%), desglose visual capital vs. intereses, peso sobre tus ingresos, gráfico de amortización y tabla cuota por cuota.
- **Métodos de pago en cada movimiento:** registrá y filtrá ingresos y gastos por Efectivo, Billetera Virtual, Tarjeta de Débito, Tarjeta de Crédito o Transferencia Bancaria (con exportación al CSV y envío opcional de cuotas al Radar).
- **Hub de Ahorros rediseñado a ancho completo:** 4 KPIs consolidados (total, en `$ARS`, en `$USD` y avance global), panel de composición por moneda, meta destacada más cercana a cumplirse con anillo de progreso, filtros/ordenamiento, edición directa de metas, modal con plantillas rápidas y acceso directo al Simulador pre-cargado.
- **Herramientas financieras y Simulador (`Herramientas`):**
  - **Simulador de ahorro:** proyecta el tiempo en años y meses con fecha estimada, desglose visual entre aporte propio e intereses, ajuste por inflación y gráfico con línea de meta.
  - **¿Contado o cuotas?:** compara el costo real en plata de hoy ajustado por inflación.
  - **Horas de trabajo:** traduce cualquier compra a horas y días reales de tu esfuerzo.
  - **Radar de cuotas futuras de tarjeta:** proyecta los próximos 12 meses de pagos comprometidos en tarjeta.
  - **La Vaquita:** divide gastos entre amigos con el mínimo de transferencias, copia el resumen para WhatsApp y registra solo tu parte en Movimientos con un clic.

## Cómo publicar en GitHub Pages
1. Subí todos los archivos del proyecto a tu repositorio (incluyendo `.github/workflows/deploy.yml`).
2. En GitHub, entrá a **Settings → Pages**.
3. En **Build and deployment → Source**, elegí **GitHub Actions**.
4. Esperá ~1 minuto a que termine el workflow en la pestaña **Actions** y abrí el link que te genera GitHub Pages.

## Modo PWA (Progressive Web App)
- Incluye `public/manifest.webmanifest`, íconos cuadrados/maskable (`192x192`, `512x512` y `180x180` para iOS) y Service Worker (`public/sw.js`) con soporte **offline**.
- Compatible con subrutas de **GitHub Pages** (`./`).
- En producción (`npm run build` + `npm run preview` o al publicarla en GitHub Pages por HTTPS), se activa el botón **Instalar app (PWA)** y el funcionamiento sin conexión.
- **Semáforo de salud financiera (`Inicio`):** resume tu mes en un puntaje (`0–100`) y tres estados visuales (*Ordenado*, *Atento* o *En alerta*) evaluando ahorro, topes, gastos hormiga y tarjeta pendiente, con una acción concreta semanal.
