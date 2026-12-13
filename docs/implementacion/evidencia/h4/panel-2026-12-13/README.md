# Verificación local del panel · 13 de diciembre de 2026

Implementación sobre c1f33dd. Chrome y Supabase aislado, con datos sintéticos. [Guía de uso](../../../../diseno-tecnico/26-panel-y-mantenimiento.md).

- [Panel móvil](panel-390.png) y [escritorio](panel-1280.png). Se muestra la parte superior con indicadores del catálogo, sin fichas de clientes.
- [Productos en móvil](productos.png) y [escritorio](productos-escritorio.png). Se confirmó la carga de una miniatura, disponibilidad, precio y acciones.
- [Edición en móvil](editor-390.png). Comprobación de ancho y accesibilidad automática en el editor a 320, 360, 390, 768 y 1280 px.

Se consultó ui-ux-pro-max sobre navegación móvil y confirmaciones de formulario. Se conservaron las acciones del panel con sesión por rol. La primera captura dejó los productos fuera de la pantalla inicial. Se compactaron cabecera y filtros y se agrupó la navegación.

Pasaron ESLint, 157 pruebas unitarias y de componentes, 41 de integración de catálogo y 15 de navegador de administración y gestión. La edición por lote incluye conflicto con reversión y repetición de recibo. En navegador se probó el precio web, la copia en borrador, la vista previa, la recuperación de datos, la disponibilidad y el orden con flechas antes de cancelar.

El 13/12/2026 el propietario autorizó la migración y publicación. La simulación remota detectó solo la migración prevista. Se aplicó 20261213000000 en Supabase oficial, se comprobó su presencia en el historial remoto y la carta pública respondió con productos. La versión del despliegue web se verifica por separado mediante `/api/health`. Quedan pendientes el ensayo con personal en un teléfono físico, el arrastre táctil real y la lectura asistida manual.
