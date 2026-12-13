# Auditoría integral de Fuego y Brasas

12 de diciembre de 2026 · Parcona, Ica · Revisión H8 · Código y [sitio publicado](https://fuegoybrasas.vercel.app/) en `7c1c69f`, verificado mediante el identificador de versión de la aplicación.

**Decisión recomendada.** Resolver la discrepancia de aprobación antes del siguiente despliegue. En la carta, priorizar que el cliente encuentre su porción, entienda qué gana con la promoción y vea cuánto cuesta sin desplazarse tanto. Conservar la identidad oficial, el pedido invitado, las categorías fijas y el subtotal visible.

## Lo que encuentra el cliente en un celular

| Al entrar | Tras tocar «Ver la carta» | Al buscar «1/4» |
| --- | --- | --- |
| ![Inicio móvil](evidencia/h8/auditoria-2026-12-12/audit-390.jpg) | ![Carta móvil](evidencia/h8/auditoria-2026-12-12/audit-menu.jpg) | ![Búsqueda sin resultados](evidencia/h8/auditoria-2026-12-12/audit-search.jpg) |

El encabezado y la fotografía ocupan juntos unos 636 px a 390 px de ancho. Tras saltar a la carta quedan dos filas de opciones, una pista de desplazamiento, el buscador, el título de sección y una foto grande antes del precio. En esa segunda pantalla se alcanza a leer el nombre del Mostrito, pero su precio y la acción quedan más abajo.

| Ancho de Chrome en px | Inicio de #carta | Primer plato | Primer botón de agregar |
| ---: | ---: | ---: | ---: |
| [320](evidencia/h8/auditoria-2026-12-12/audit-320.jpg) | 612 | 1157 | 1597 |
| [360](evidencia/h8/auditoria-2026-12-12/audit-360.jpg) | 630 | 1067 | 1537 |
| [390](evidencia/h8/auditoria-2026-12-12/audit-390.jpg) | 668 | 1105 | 1597 |
| [768](evidencia/h8/auditoria-2026-12-12/audit-768.jpg) | 568 | 1047 | 1536 |
| [1280](evidencia/h8/auditoria-2026-12-12/audit-1280.jpg) | 622 | 1045 | 1545 |

Posiciones verticales en píxeles CSS desde arriba, redondeadas, altura fija de 844 px. Ninguna portada excedió el ancho del navegador. La página completa a 390 px midió 14 926 px de alto. Estas medidas describen la composición. El efecto en pedidos requiere un piloto.

## Prioridades y criterios de cierre

P0 afecta el control de publicación. P1 afecta la decisión de compra o la operación diaria. P2 mejora calidad y mantenimiento. Las observaciones de código se distinguen de los comportamientos reproducidos.

### P0 · Publicación y privacidad

**01 · La versión en línea falla la verificación de aprobación.** Reproducido dos veces con `yarn test:release`, caso 8 de 9. El archivo [privacidad](../../src/app/privacidad/page.tsx) incorporó en `7444519` el párrafo sobre unidades agregadas e intentos de WhatsApp. El SHA-256 de la versión anterior coincide con [el registro aprobado](../../src/features/loyalty/config/documents-approval.json). El actual comienza por `9ade5e3e`. La prueba ya normaliza saltos de línea.

[La tarjeta](../../src/features/loyalty/server/access-settings.ts) consulta el indicador de aprobación y la versión de términos. [El flujo de CI](../../.github/workflows/verificacion.yml) ejecuta [la prueba de integridad](../../scripts/lib/deployment.test.mjs), pero el build puede terminar con éxito de forma independiente. Verificar las reglas de despliegue del proveedor. La causa exacta de que se publicara con este fallo no se comprobó.

- Revisar con el propietario el texto y el alcance de la medición. Documentar la decisión, actualizar la huella solo tras la conformidad y exigir la prueba para promover el mismo commit a producción. Evitar actualizar la huella automáticamente.
- Cierre verificable con 9/9, un cambio de texto de prueba rechazado en CI y coincidencia entre versión comprobada y desplegada. A futuro, separar el contenido aprobado de los estilos para evitar invalidarlo con simples cambios de presentación.

### P1 · Encontrar, comparar y pedir

**02 · Las porciones no se encuentran al escribirlas como en un teclado.** En producción, `1/4`, `1/2`, `1/8` y `cuarto` devolvieron cero platos. El control `mostrito` devolvió seis. [El buscador](../../src/features/catalog/services/presentation.ts) compara subcadenas y [la normalización](../../src/lib/search/normalize.ts) quita tildes, pero deja distintas las fracciones. Añadir equivalencias específicas de la carta entre ¼, 1/4 y cuarto, y sus equivalentes para medio y octavo. Probar «1/4 pollo», «medio pollo» y «mostrito 1/8», con categoría activa y en toda la carta. Evitar que «1/4» coincida con «1/8».

**03 · Es difícil comparar promociones con platos regulares.** En la carta publicada, Mostrito de ⅛ cuesta S/14.90 en promoción y S/15.00 regular, con guarniciones de descripción casi idéntica. El pollo entero en promoción cuesta S/44.90 e incluye ensalada. El regular cuesta S/59.90 y enumera papas y cremas. Las diferencias visibles son S/0.10 y S/15.00. Esto requiere revisión comercial y puede ser intencional. Confirmar tamaño de guarniciones, restricciones, vigencia y disponibilidad antes de anunciar un ahorro. Si son equivalentes, destacar la oferta aplicable sin duplicar la decisión. Si difieren, mostrar la diferencia junto al precio. Validar con cocina y caja que entienden el mismo producto al recibirlo.

**04 · El primer precio queda lejos incluso tras tocar «Ver la carta».** Probar una versión compacta de [portada](../../src/features/catalog/components/catalog-hero.tsx) con una sola promoción disponible, su porción, precio real y acción directa. Usar el espacio que hoy repite «Ver carta». Mantener el acceso a ubicación. En [la carta](../../src/features/catalog/components/catalog-menu.tsx), colocar nombre y precio juntos, reducir espacio vertical y ofrecer búsqueda desplegable cuando esté vacía. Mantenerla visible si hay consulta. Objetivo a 390 × 844 tras el salto a la carta, primer nombre, porción, precio y acción completos sin otro desplazamiento. En escritorio, comprobar al menos una fila con precios antes de seguir bajando tras el salto.

**05 · Seis de 23 platos carecen de foto, todos en criollos.** [Ejemplo de Lomo saltado](evidencia/h8/auditoria-2026-12-12/audit-criollos.jpg). También Tallarín saltado, Chaufa de pollo, Chaufa de carne, Mollejitas y Caldo de gallina. El [marco 4:3](../../src/features/catalog/components/product-image.tsx) reserva unos 267 px por imagen a 390 px. Son unos 1 600 px solo de marcadores. Mientras llegan fotos propias, usar una fila compacta con descripción confirmada, precio y botón. Fotografiar primero el Lomo saltado porque ya se destaca en portada. Mismo encuadre, plato servido y guarniciones reales. Revisar los seis en móvil y escritorio y diferenciar «sin foto» de «falló la descarga».

**06 · Volver de una ficha pierde el lugar.** Abrir Platos criollos, entrar al último plato y pulsar «Volver a la carta». La categoría se conservó y el último artículo quedó a 2 958 px del borde superior de la ventana. [La ficha](../../src/features/catalog/components/product-detail.tsx) vuelve a #carta. Guardar el plato de origen y devolver foco y posición a su tarjeta, despejada de ambas barras. Si ya no existe, volver al listado filtrado. Probar además Atrás del navegador, búsqueda y entrada directa desde un enlace compartido.

**07 · El botón promete más de lo que hace.** En [el pedido](evidencia/h8/auditoria-2026-12-12/audit-pedido.jpg) aparece «Pedir ya». [El flujo](../../src/features/cart/components/cart-flow.tsx) valida y abre el chat. Usar «Continuar por WhatsApp» y «Envía el mensaje en el chat para coordinar entrega y pago». Etiquetar el importe como subtotal de productos y recordar el envío pendiente junto al botón. Conservar un solo disparador. Probar texto a 320 px, cesta larga y vuelta del chat con borrador.

**08 · Con el local cerrado se ofrece una acción que el servidor rechazará.** Por código, el botón solo considera la pausa de pedidos y la validación en curso, mientras que [la validación](../../src/features/cart/services/validation.ts) rechaza el cierre. El estado visible usa la hora entregada al cargar. Mostrar el próximo horario confirmado en la carta y en la barra, permitir editar el borrador y actualizar al recuperar foco o cruzar apertura y cierre. Mantener la comprobación del servidor. Probar 11:59 → 12:00 y 22:59 → 23:00 de Lima sin recargar y con pausa manual.

**09 · Falta evidencia operativa del piloto y recuperación completa.** El [piloto](evidencia/h8/piloto-y-aceptacion.md) figura pendiente y la [restauración](evidencia/h8/restauracion.json) documenta datos sintéticos en el mismo clúster. Ensayar en destino aislado la recuperación de base, archivos, permisos y configuración. Registrar cuánto se tardó y hasta qué momento se recuperaron datos. En local físico comprobar con personal autorizado el pedido recibido, una operación de sello interrumpida, el canje y su incidencia. Conservar la entrega real del correo de recuperación como pendiente acordado. No hay evidencia suficiente aquí para concluir que estos servicios fallan.

### P2 · Experiencia, operación y mantenimiento

| N.º | Evidencia y efecto | Mejora y comprobación |
| --- | --- | --- |
| 10 | En móvil «Para uno», «Para compartir» y «A la carta» parecen filtros. [Los tres enlaces](../../src/features/catalog/components/category-highlights.tsx) abren platos particulares y ocultan el nombre en móvil. Si queda una sola sugerencia desaparece toda la fila. | Mostrar «Para uno · Mostrito · S/14.90» con el precio del catálogo o abrir una colección si el negocio la define. Probar con un destacado agotado y con solo uno disponible. |
| 11 | [Tras agregar](evidencia/h8/auditoria-2026-12-12/audit-added.jpg), la flecha de detalle se ve como un emoji azul en Chrome. [La tarjeta](../../src/features/catalog/components/product-card.tsx) usa el carácter ↗ y títulos de marca para todos los platos. | Sustituir la flecha por un icono vectorial decorativo coherente. Probar título de interfaz y porción junto al nombre para distinguir los cuatro Mostritos. Revisar Android, iOS y el [sistema visual](../../.agents/brand/sistema-visual.md). |
| 12 | En [Mi tarjeta](evidencia/h8/auditoria-2026-12-12/audit-tarjeta.jpg), la ayuda agrupa olvido de PIN y primer acceso. Crear tarjeta aparece después y el campo dice «Tu PIN». | Añadir «6 dígitos», distinguir «Ya tengo tarjeta y olvidé mi PIN» de «Tengo tarjeta sin PIN» y conservar el alta junto al premio. Probar los tres recorridos con personas nuevas y recurrentes sin revelar cuentas. |
| 13 | [El pedido largo](../../src/features/cart/components/cart-flow.tsx) pide copiar manualmente un texto en un área de solo lectura. El enlace abre un chat vacío. | Añadir «Copiar pedido» con confirmación, alternativa manual si el navegador lo impide y revalidación al expirar. Verificar que el texto conserva cantidades, notas y subtotal antes de salir. |
| 14 | [El panel](../../src/app/(admin)/administracion/page.tsx) oculta incluso la actividad disponible cuando falla la lectura de clientes o del resumen. [El bloque semanal](../../src/features/management/components/weekly-order-activity.tsx) mezcla intentos de siete días con incidencias abiertas. | Tras confirmar autorización, aislar errores por sección y aclarar si las incidencias corresponden al periodo o al saldo abierto. Simular fallo independiente de cada consulta y permisos revocados. Nunca sustituir un fallo por cero. |
| 15 | [Agregar desde la carta](../../src/features/cart/hooks/use-product-order.ts) suma unidades. [Editar la cantidad](../../src/features/cart/components/cart-line.tsx) en el carrito no genera ese evento. Una unidad que pasa a cinco sigue aportando una. | Definir el indicador como «Unidades al pulsar Agregar». Mantener intentos separados de ventas. Probar agregar, incrementar, quitar y volver a agregar. Si se necesita medir ventas, comenzar con conciliación manual agregada del local. |
| 16 | [La escritura de actividad](../../src/features/cart/services/activity.ts) es independiente del pedido. Si falla, queda un aviso en consola. El [resumen SQL](../../supabase/migrations/20261211001000_weekly_order_activity.sql) suma eventos recibidos. | Medir errores agregados de registro, indicar periodos incompletos y contrastar una muestra. Probar que una caída de estadísticas permite seguir comprando. No almacenar textos de WhatsApp ni identificar visitantes. |
| 17 | [Salud de la aplicación](../../src/lib/server/health.ts) valida configuración y versión. Puede estar en verde mientras [la carta](../../src/features/catalog/server/read.ts) falla o supera sus 12 segundos de espera. | Complementar con una comprobación externa de solo lectura que distinga carta válida, vacía y no disponible. Medir latencia y errores sin datos personales. Simular fallo en pruebas y verificar aviso y recuperación. |
| 18 | [El mapa del sitio](../../src/app/sitemap.ts) devuelve únicamente la raíz cuando falla la consulta de catálogo. En esta visita sí entregó 24 URL. | Diferenciar fallo temporal de catálogo vacío válido. Ensayar en entorno aislado una respuesta temporal de error ante caída y comprobar la recuperación de las 24 URL cuando la carta vuelva a estar disponible. |
| 19 | [Las fichas](../../src/app/productos/[slug]/page.tsx) tienen título, descripción y canonical. Falta una vista previa social específica del plato. | Usar foto propia autorizada, porción y nombre para enlaces compartidos, con alternativa de marca cuando falte foto. Probar el enlace sin parámetros de búsqueda. Evitar precios estáticos que se vuelvan obsoletos. |
| 20 | [Las reglas](../../.agents/rules/proyecto.md) aún presentan PT-13 como abierto, [H8](08-hito-8-piloto-y-lanzamiento.md) registra su resolución. [La navegación histórica](../diseno-tecnico/12-flujo-navegacion.md) conserva recorridos que ya cambiaron. | Publicar un índice vigente por fecha sobre PIN, personal sin MFA, preferencia opcional de pago, excepciones y medición. Marcar evidencia histórica y actualizar el guion del piloto. Verificar que una persona nueva puede seguirlo con las pantallas actuales. |

## Referentes consultados y aplicación local

Comparación de contenido y navegación pública. No se midieron conversiones ni se hicieron compras en estas cadenas.

| Referente | Patrón observado | Aplicación en Fuego y Brasas |
| --- | --- | --- |
| [Don Belisario](https://www.donbelisario.com.pe/menu) | Agrupa promociones personales, para dos y para compartir. | Aclarar si el acceso representa un grupo o un plato. Solo indicar número de comensales con confirmación de cocina. |
| [Pardos Chicken](https://www.pardoschicken.pe/categorias/promociones) | Reúne precio, acción y acceso al detalle en cada oferta. | Dar prioridad al precio y acción del Mostrito. Mantener visibles las inclusiones decisivas y plegar solo información secundaria. |
| [Mediterráneo](https://www.mediterraneo.com.pe/carta/1) | Distingue en el nombre platos de pollo con diferentes acompañamientos. | Probar «Pollo entero con papas y ensalada» cuando corresponda. Facilita entender la diferencia con el regular. |
| [Norky’s](https://norkys.pe/locales) | Presenta horario, dirección y acceso a la carta por local. | Aprovechar el único local de Parcona. Junto a «Cómo llegar», indicar el horario de hoy sin pedir ubicación. |
| [Bembos](https://www.bembos.com.pe/menu/combos/combo-mexicana) | Muestra cuántas elecciones faltan al personalizar y avisa del cierre cercano. | Usar progreso solo en opciones obligatorias y mostrar aviso al acercarse el cierre confirmado. |

## Plan de trabajo y medición

1. **Antes de publicar.** Responsable del negocio y desarrollo resuelven 01 y cotejan precios e inclusiones de 03. Confirmar que CI bloquea una promoción de versión sin aprobación.
2. **Primera entrega.** Desarrollo y diseño abordan 02, 06, 07 y 08. Cocina prepara las seis fotos de 05. Probar una portada compacta 04 con la identidad aprobada y comparar con las capturas actuales.
3. **Piloto.** Pedir a cinco participantes que encuentren un cuarto de pollo, distingan las dos ofertas de entero y preparen un pedido. Registrar cuántos terminan, tiempo, retrocesos y dudas sin guardar chats. Usar las metas existentes de 30 segundos para agregar y dos minutos para preparar. Comparar con la versión actual y alternar el orden de las variantes. La muestra sirve para detectar problemas, sin extrapolar datos de ventas.
4. **Operación.** Responsable del local y equipo técnico completan 09, 14–17 y 20. Las mejoras de presentación 10–13 y de difusión 18–19 se pueden comprobar por separado.

## Evidencia y límites

- **Repositorio.** Node 22.16.0 y Yarn 1.22.22. Pasaron lint, tipos, 146 pruebas unitarias en 31 archivos, comprobación de secretos del repositorio y build optimizado. La primera compilación quedó bloqueada por permisos de Windows para Sharp y el reintento autorizado terminó bien. Publicación obtuvo 8/9. El escaneo del repositorio cubrió 1 502 candidatos. Ningún componente TSX de src superó 170 líneas en el recuento.
- **Producción.** Chrome sin interfaz con Playwright, contexto nuevo y solicitudes distintas de GET bloqueadas. El carrito fue local. Se revisaron portada, categorías, búsqueda, [ficha](evidencia/h8/auditoria-2026-12-12/audit-plato.jpg), pedido, tarjeta y [acceso del personal](evidencia/h8/auditoria-2026-12-12/audit-personal.jpg). Dirección, horario de 12:00 a 23:00 todos los días, mapa y datos Restaurant ya aparecen. Robots y sitemap respondieron 200. La ficha externa del negocio queda sin cotejar.
- **Accesibilidad.** axe no reportó infracciones en portada a 1280 y en carta, pedido con un producto, ficha, tarjeta y acceso del personal a 390. En 12 pasos de Tab después de agregar, los centros de los controles enfocados quedaron visibles. Falta recorrido completo, lector, contraste manual, zoom de 200 y 400 %, dispositivos reales y conexiones limitadas. No se certifica conformidad.
- **Rendimiento.** Una carga de escritorio simulando ancho móvil registró unos 283 ms hasta el primer byte y 1,35 s para el mayor elemento visible observado, con unos 266 kB de cuerpos JS codificados en esa muestra. Sin limitación de red y con intercepción de solicitudes. Repetir con datos móviles y equipos reales antes de fijar metas de producción.
- **Criterios.** Sistema visual 1.1 y consultas de ui-ux-pro-max «focus not obscured» y «image sizes responsive». Se aplicaron al análisis del foco y la reserva de espacio de fotos, contrastando con la guía de imágenes de Next instalada. Se conserva la dirección visual aprobada.
- **Alcance técnico.** Lectura de código, contratos, migraciones y evidencia seleccionada para personal, administración y datos. Docker local no respondió. No se ejecutaron SQL, integración ni la suite E2E completa. Sin acceso autenticado, envíos, cambios en Supabase, validación final del pedido, prueba de correo ni restauración en esta revisión. No se modificó la aplicación.
