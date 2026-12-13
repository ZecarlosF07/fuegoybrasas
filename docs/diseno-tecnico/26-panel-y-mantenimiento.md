# Panel del local y mantenimiento de la carta

13 de diciembre de 2026 · H4 y H7 · [Sistema visual](../../.agents/brand/sistema-visual.md)

## Trabajo del responsable

Entrar por Personal y abrir Panel del local. Los accesos de estado filtran los registros administrativos. Publicados cuenta el estado editorial y puede incluir una promoción fuera de vigencia. Sin foto propia comprende platos con imágenes de referencia. Por revisar señala posibles faltas de confirmación, precio, habilitación, categoría o promoción. Los filtros se superponen y la publicación sigue sujeta a la validación de servidor.

- Elegir Productos, Categorías, Promociones o Adicionales. Adicionales empieza por elegir el producto al que corresponde el grupo.
- Buscar por nombre, porción o código. Usar Agotar o Habilitar para cambiar la disponibilidad. Se pide confirmación en el panel y se mantienen las demás condiciones de publicación.
- Con una categoría seleccionada y sin búsqueda, usar Ordenar productos. Arrastrar el asa o usar las flechas, revisar el orden y guardar.
- Para una corrección puntual, usar Precio. Para varias, filtrar y pulsar Editar precios. Solo se confirman filas modificadas. Cada precio web actualiza las modalidades online existentes sin alterar mesa. Si no existe ninguna se crea entrega, salvo restricciones de origen. Una modalidad retirada debe restaurarse y revisarse antes de intentar reutilizarla.
- Para un producto nuevo guardar los datos en borrador y completar precio, opciones, foto y publicación. Se genera un identificador editable. Duplicar prepara una ficha nueva con los textos, tipo y categoría. Revisar los datos y completar fotos, precios, grupos y vigencia por separado. C01 y P05 no admiten este atajo.
- Al reclasificar un plato, seleccionar una categoría activa y volver a confirmar el contenido. Vista previa muestra los textos de la ficha en edición junto con la fotografía y el precio guardados. La disponibilidad final depende del catálogo público.
- Para subir una foto autorizada y vincularla en un paso, elegir Subir y asociar foto. Se conserva la subida separada con revisión y recuperación de incidencias.
- Los borradores de datos de producto se recuperan en la misma pestaña al reabrir la ficha de la misma versión o el mismo formulario de alta. Se separan por responsable y se limpian al guardar, descartar o cerrar sesión. Las fotos y la edición de precios requieren guardado explícito.

## Contrato de escritura

La [migración](../../supabase/migrations/20261213000000_catalog_workspace.sql) conserva la firma de `update_catalog_item`. Se admite `category_id` en la edición del producto y se valida que el destino esté activo. Los demás padres y modalidades siguen inmutables.

Una petición con `web_changes` contiene de 1 a 100 productos distintos. Cada entrada lleva `id`, `revision` y uno de `price_cents` o `sort_order`. El primer producto y revisión coinciden con los argumentos de la operación. Se valida al responsable y se comprueba el recibo del lote. Las mutaciones internas mantienen las comprobaciones de negocio, revisión y auditoría por registro. Un conflicto revierte la transacción completa. Ante pérdida de respuesta se consulta el recibo antes de repetir el cambio.

La navegación usa `/administracion/carta?ver=productos`, `categorias`, `promociones` y `adicionales`. Los filtros de estado se abren desde `/administracion`. Los enlaces y roles del personal conservan las restricciones del servidor.
