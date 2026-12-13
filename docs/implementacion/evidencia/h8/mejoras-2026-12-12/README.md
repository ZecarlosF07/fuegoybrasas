# H8 · Verificación de mejoras del 12 de diciembre de 2026

Cambios locales frente a la [auditoría de 7c1c69f](../../../auditoria-integral-2026-12-12.md). [Acuerdos vigentes](../../../../diseno-tecnico/25-estado-vigente-y-operacion.md). Sin despliegue ni cambios de datos comerciales en producción.

## Resultados medidos

Chrome a 390 × 844, compilación local con la lectura pública de 23 platos y solicitudes de escritura bloqueadas. El primer botón para agregar pasó de 1597 a 554 px desde el inicio gracias al acceso de promoción. La página pasó de 14 926 a 11 863 px. Tras pulsar «Ver la carta» el borde inferior del primer botón de la lista quedó a 769 px. Al volver del último criollo, el inicio de su tarjeta quedó a 127 px del borde superior, antes a 2958 px. Son mediciones de composición, sin inferir cambios en ventas.

| Portada | Carta | Criollos |
| --- | --- | --- |
| ![Promoción](inicio-390.jpg) | ![Precio y acción](menu.jpg) | ![Platos sin foto](criollos.jpg) |

| Ancho CSS | Primera acción, px desde arriba | Evidencia |
| ---: | ---: | --- |
| 320 | 610 | [Inicio](inicio-320.jpg) |
| 360 | 554 | [Inicio](inicio-360.jpg) |
| 390 | 554 | [Inicio](inicio-390.jpg) |
| 768 | 505 | [Inicio](inicio-768.jpg) |
| 1280 | 445 | [Inicio](inicio-1280.jpg) |

Sin desbordamiento horizontal en estas cinco mediciones. El buscador mostró dos resultados para 1/4 en la [prueba local](search.jpg). [Comparación de Mostrito](compare.jpg) y [pedido con tres platos](carrito-tres-platos-390.png). Los PNG proceden de pruebas con datos y horarios de prueba. Sistema visual 1.2, con las consultas de ui-ux-pro-max sobre foco e imágenes de la auditoría.

## Cambios según el número de hallazgo

- **01.** Aprobación expresa del párrafo de privacidad registrada y verificada en el build de Yarn. El proveedor externo no se reconfiguró.
- **02–06.** Equivalencias de porciones, comparación de dos pares de platos, portada y carta compactas, marcadores pequeños y vuelta con foco. Se mantienen precios y condiciones. Pendiente confirmar diferencias comerciales y aportar fotos reales de Lomo saltado, Tallarín saltado, Chaufa de pollo, Chaufa de carne, Mollejitas y Caldo de gallina.
- **07–09.** Se distingue la salida a WhatsApp, el envío pendiente y el cierre de horario. La prueba SQL de recuperación comprueba las cuatro tablas nuevas y la conciliación. Quedan el [piloto humano](../piloto-y-aceptacion.md) y el ensayo externo integral de infraestructura y Storage.
- **10–13.** Sugerencias identificadas, flechas vectoriales en platos, ayuda separada de PIN y copia de pedidos largos.
- **14–17.** Fallos parciales del panel, incidencias actuales, actividad inicial diferenciada de venta, telemetría de escrituras y diagnóstico externo bajo demanda. El diagnóstico público respondió ready. No se programaron alertas.
- **18–20.** Respuesta temporal del sitemap, metadatos sociales, índice vigente y guion de piloto actualizado.

## Pruebas

Node 22.16.0, Yarn 1.22.22, Next 16.3.8, Supabase local y Chrome. Pasaron 9 de publicación, 156 unitarias, 165 SQL, 116 de integración y 64 de Playwright. Tras el último ajuste de encuadre y navegación se repitieron 30 de las de Playwright con éxito. Las pruebas de integración ahora comprueban horario confirmado y ocultación al desconfirmar. La conciliación de navegador usa segundos del reloj de PostgreSQL para evitar que el redondeo al minuto sitúe la visita antes del alta.

Pasaron lint, tipos, compilación local y habitual, frontera de servidor y revisión de 37 recursos estáticos del cliente. La automatización incluye pruebas de teclado y axe en estados seleccionados. Quedan pendientes lector de pantalla, zoom real, red móvil, dispositivos físicos, recepción de WhatsApp y correo real. No se declara aceptación integral de H8.
