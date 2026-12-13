# Estado vigente y operación de Fuego y Brasas

12 de diciembre de 2026 · Guía de lectura del código y los acuerdos. La publicación se comprueba por separado.

## Carta, pedido y cobro

- El invitado busca por nombre, ingredientes o porción. Se equiparan las fracciones de cuarto, medio y octavo con sus nombres y glifos. Al volver se conservan categoría y búsqueda y se enfoca el plato, o la carta si dejó de existir.
- La portada enlaza directamente con la carta y la ubicación del local. Las promociones aparecen en la carta. Las opciones obligatorias se resuelven en ficha. El Mostrito de ⅛ y el pollo entero permiten comparar con la otra opción disponible. No se presume equivalencia ni descuento. Se mantienen céntimos PEN.
- En horario cerrado se puede editar el borrador. El horario confirmado de Lima se actualiza al cambiar de minuto y recuperar foco. La pausa del negocio tiene prioridad. El servidor revalida antes de abrir WhatsApp.
- Las antiguas rutas de datos y continuación redirigen a `/pedido`. La preferencia de pago es opcional. El envío y el pago se coordinan en el chat. No se cobra en la web ni se solicita dirección. Abrir el chat no acredita envío ni venta.
- `POST /api/cart/validate` recibe líneas comerciales. Las indicaciones y preferencia de pago se incluyen en el mensaje local. Los pedidos largos permiten copiar el texto con revisión vigente. Si el portapapeles falla se conserva la selección manual.

## Tarjeta y privacidad

- [Acceso desde el 8 de diciembre](24-acceso-a-tarjeta-con-pin.md) con celular y PIN de seis dígitos sin SMS. El enlace anterior permite migrar una tarjeta existente. [Personal](19-acceso-del-personal-sin-mfa.md) con correo, contraseña y rol activo.
- [Operación H7](17-administracion-y-operacion-h7.md). DC-14 resuelve PT-08 con recuperación presencial y conciliación. DC-13 resuelve PT-13 con restitución del mismo premio, motivo e historial tras confirmar falta de entrega.
- [Aprobación registrada](../../src/features/loyalty/config/documents-approval.json). El propietario aprobó el párrafo de actividad el 12 de diciembre. Los plazos de conservación y el procedimiento de solicitudes siguen pendientes según el aviso. La compilación habitual exige la prueba de integridad documental.

## Indicadores y disponibilidad

- `POST /api/cart/activity` registra unidades iniciales al agregar o intentos de apertura del chat. No registra ajustes posteriores. Los siete días incluyen hoy en Lima. Las incidencias son el saldo abierto en la consulta. Se aíslan fallos de lectura por sección sin mostrar el panel ante denegación de permisos.
- Con telemetría de servidor habilitada, agrupar eventos de operación `cart.activity` por resultado para medir fallos de escritura. El servidor desconoce eventos que nunca llegaron. Evitar registrar mensajes, credenciales o datos de visitantes.
- `yarn check:catalog` consulta una vez la API pública oficial e informa de duración y estado. Distingue carta vacía, configuración pendiente, tiempo agotado e indisponibilidad. Solo devuelve código cero si hay platos. Complementa la comprobación de versión y configuración de `/api/health`. No instala tareas periódicas.
- El sitemap respeta la pausa de indexación, devuelve 503 con reintento al fallar la lectura y conserva la portada en una carta vacía válida. Las vistas previas usan foto de Storage o mesa referencial sin precios fijos.
- [Auditoría](../implementacion/auditoria-integral-2026-12-12.md) y [piloto](../implementacion/evidencia/h8/piloto-y-aceptacion.md). La recuperación SQL y Auth local no acredita una restauración productiva de infraestructura y archivos.
