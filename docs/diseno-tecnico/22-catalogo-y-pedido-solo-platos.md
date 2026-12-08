# Catálogo y pedido de platos, coordinación por WhatsApp

**DC-27 · 22/10/2026.** El propietario solicita retirar modalidad y dejar el detalle del costo de envío a WhatsApp: «solo pedir los platos y ya». Pide mejorar carta/detalle con referentes de pollerías y UI/UX Pro Max. Sustituye las selecciones y condiciones logísticas públicas anteriores de H3/H5; no cambia precios comerciales, reglas de tarjeta o permisos.

## Pedido simplificado

- Cliente elige plato, cantidad y opciones reales. El carrito muestra Yape, Plin y Efectivo directamente en tarjetas con iconos y una marca de selección. Es opcional y se puede quitar. La preferencia se añade al mensaje y el pago se coordina con el local por WhatsApp.
- Los logos oficiales identifican Yape y Plin. Yape va sobre morado y Plin sobre blanco para distinguir su turquesa. Efectivo usa un billete blanco y una etiqueta sobre verde. La presentación por logotipos toma como referencia la sección de medios de pago de Intiwallpa. [Intiwallpa](https://intiwallpa.pe/) · [Logo de Yape](https://www.yape.com.pe/images/logo-yape_negative.png) · [Logo de Plin](https://plin.pe/wp-content/themes/plin/imgs/logo.png).
- `/pedido` muestra los platos con controles de cantidad y eliminación, un campo visible para escribir una nota opcional y el subtotal junto a **Pedir ya** en móvil. Las indicaciones frecuentes se gestionan en la tarjeta de fidelización. La edición de opciones aparece si el plato tiene opciones. El encabezado permite volver a la carta.
- **Pedir ya** revisa los precios y la disponibilidad en el mismo clic y abre WhatsApp con el texto preparado. Si hay cambios, el cliente los resuelve en el carrito. Un pedido cuyo texto excede el límite del enlace se puede copiar desde el mismo carrito. Las rutas antiguas `/pedido/datos` y `/pedido/continuar` redirigen a `/pedido`.
- Se muestra **subtotal de productos**. No se suma envío, se supone gratuito ni se promete un total final. Entrega, cobertura, dirección y costo de envío se coordinan por WhatsApp.
- Mensaje: productos, porciones, opciones, cantidades, precios y subtotal; preferencia de pago e indicaciones cuando se completan; una frase de coordinación por chat. La validación de precios sigue recibiendo únicamente los platos y sus opciones.
- Abrir WhatsApp no confirma envío, recepción, pago, venta o entrega. No hay tablas ni escrituras de pedidos.

## Contrato y precios

`POST /api/cart/validate` acepta estrictamente `{ lines }`, sin modalidad, zona o PII. Mantiene límites de 32 KiB, 30 líneas, 20 unidades por línea/120 totales, opciones, precios, revisiones, agotados, pausa/horario y vencimiento de validación. La respuesta conserva líneas canónicas, problemas, fingerprint, revisión y vencimiento; `totals` contiene solo `subtotalCents`.

Los precios y sus modalidades internas siguen en el catálogo/administración por compatibilidad. La interfaz toma un precio único solo si todos los precios publicados del artículo coinciden, o existe uno solo. Ante precios contradictorios muestra «Precio por confirmar» e impide preparar esa línea automáticamente: no elige el menor ni inventa un precio web. Se conserva C01 fuera de la carta web. Las restricciones de atención de promociones se resuelven con el local; el cliente no autoriza otra modalidad desde la página.

Las 17 referencias publicadas se comprobaron mediante lectura del catálogo real: ninguna tiene precios contradictorios. No se modifican filas comerciales ni se necesitan migraciones para retirar selecciones y cálculos públicos. `payment_methods` y `delivery_zones` conservan sus tablas, historial y permisos, sin condicionar esta solicitud.

## Recuperación y privacidad

Se conservan las claves de almacenamiento v1 para recuperar pedidos existentes. Se acepta el campo antiguo `mode` únicamente al leer el formato comercial y se ignora. Al recuperar sesión se descartan nombre/dirección/referencia/zona/pago/vuelto, manteniendo productos, UUID e indicaciones. Las escrituras nuevas omiten esos campos. El carrito muestra los platos guardados de inmediato. Si han pasado más de siete días, un aviso indica que los precios y la disponibilidad se revisarán al pulsar **Pedir ya**. El cliente interviene si la validación encuentra cambios, el formato es incompatible, otra pestaña modifica el carrito o faltan indicaciones.

El aviso de datos actualiza exclusivamente la descripción del pedido invitado para reflejar la retirada solicitada. No cambia el tratamiento de identidad, tarjeta o historial aprobado en DC-26. Su registro de aprobación conserva la aprobación original y añade la modificación descriptiva autorizada por DC-27, con hash actualizado y fecha, sin fingir una nueva aprobación explícita de una política distinta.

La preferencia de pago se guarda en `sessionStorage` bajo `paymentPreference`. Los antiguos códigos de pago y el vuelto se descartan. El comprador puede volver al estado sin preferencia con «Quitar método de pago». Los borradores anteriores conservan las indicaciones de cada plato que puedan recuperarse y las incluyen en el mensaje. Las indicaciones nuevas se escriben en la nota general.

## Diseño y marca

Carta: fotos y títulos enlazados, porciones claras, inclusiones, precio y acción. Se puede agregar directamente un plato sin opciones obligatorias; los que necesitan una elección llevan al detalle. Categorías visibles al recorrer la carta, sin introducir popularidad ni descuentos inventados.

Pulsar una categoría activa vuelve a **Toda la carta** y conserva la búsqueda escrita. El filtro se aplica sobre la carta ya cargada y queda reflejado en la URL para compartirla y volver con el historial. El control conserva el foco. Un subrayado animado señala el filtro activo y el total se anuncia. Los resultados cambian con un fundido corto, mientras las tarjetas hacen su entrada al alcanzar el borde de la pantalla. Ambas animaciones respetan la preferencia de movimiento reducido.

**Visítanos** muestra un mapa de OpenStreetMap con carga diferida cuando el enlace de Google Maps verificado contiene el punto exacto. **Cómo llegar en Google Maps** funciona aunque el mapa integrado no se cargue. Si se configura un enlace corto, se conserva el acceso a indicaciones. La vista muestra la dirección comercial cuando existe y usa «Parcona, Ica» cuando solo se dispone del punto. Un horario sin confirmar se consulta con el local. [Mapa integrado](https://wiki.openstreetmap.org/wiki/Export_tab) · [Enlaces de indicaciones](https://developers.google.com/maps/documentation/urls/get-started).

El selector de categorías acompaña el recorrido por los platos. Una franja blanca continua con un separador inferior mantiene visibles los filtros mientras se desplaza la carta. Las categorías se centran cuando caben y se recorren horizontalmente en pantallas estrechas. Cambiar de categoría desde abajo lleva al inicio de la carta. El carrito usa el mismo botón de envío en móvil y escritorio. En móvil se mantiene a la vista junto al subtotal. Al cerrar el local, la validación conserva el carrito y muestra el estado del pedido.

La carta de Nando’s y su rediseño de navegación sirvieron como referencia para mantener los accesos a categorías separados del contenido. La marca y el filtro activo siguen el sistema de Fuego y Brasas. [Carta de Nando’s](https://www.nandos.co.uk/food/menu/) · [Caso de diseño de navegación](https://johnkavanagh.co.uk/case-studies/nandos-headless-replatform/).

La portada y el resumen flotante tienen una entrada breve. En la carta, agregar un plato cambia el botón a «Agregar otro» dentro del mismo espacio, con confirmación para lector de pantalla. El contador y las cantidades acompañan el cambio sin desplazar los controles. Los efectos respetan la preferencia de movimiento reducido y el flujo de pedido no depende de su duración.

La portada abre el plano de la foto y escalona el titular, la descripción y sus acciones. La carta anima las tarjetas y los separadores al entrar en pantalla, una vez por montaje de los resultados. En tablet y escritorio se escalona cada fila para que las tarjetas no entren a la vez. Todo el contenido está visible y funciona sin el observador. La ficha añade una entrada corta al encabezado. La composición de comida y texto se inspira en Nando’s, y la aparición de platos al recorrer la carta en los casos de 212 Chicken y Aristeia. [Nando’s](https://www.nandos.co.uk/) · [212 Chicken](https://www.keltoummalouki.com/en/projects/212chicken) · [Aristeia](https://artursdev.co.uk/work/aristeia).

Detalle: imagen amplia, contexto de categoría, porción/precio, inclusiones legibles y bloque compacto para cantidad y opciones. Las imágenes de apoyo quedan identificadas en el texto alternativo, con prioridad de fotos propias y respaldo cuando falte una foto. Los rótulos visibles se retiran de la portada, la carta y las miniaturas del carrito a petición del propietario. Componentes pequeños, tipos separados y lógica compartida entre alta desde tarjeta y detalle.

Se revisaron sitios oficiales y UI/UX Pro Max; [comparativa de colores](../marca/comparativa-colores-pollerias.md). El propietario aprobó la [propuesta 06](../marca/manual-propuesto-06-rojo-profundo.md) el 24/10: header rojo profundo, letras blancas y amarillo vivo en acciones, con cuerpo blanco/texto carbón. [DC-28](23-renovacion-ux-ui-y-marca.md) registra su aplicación; el sistema canónico es la única fuente productiva. No se copian recursos de competidores.

## Aceptación

Comprobar ausencia de modalidad/datos logísticos en detalle, carrito, API y mensaje; subtotal sin cargos aunque existan zonas configuradas; recuperación del formato anterior; precio cambiado, agotados/opciones, fallos/reintentos y expiración; acceso invitado ante fallo de preferencias; agregación directa desde carta; responsive/teclado/axe y compilación Yarn. Las pruebas sintéticas siguen exclusivamente en local. La evidencia se registra al ejecutarlas, sin atribuir pruebas físicas o recepción real de WhatsApp.
