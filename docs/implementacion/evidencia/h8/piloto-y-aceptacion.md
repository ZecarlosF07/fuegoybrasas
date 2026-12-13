# Piloto pendiente de ejecución

**Actualización 22/10:** revisión técnica delegada ejecutada y aprobación de textos/activación recibida ([DC-26](../../../diseno-tecnico/21-aprobacion-y-activacion-tarjeta.md)); la [evidencia técnica](whatsapp-sin-pago-2026-10-21/README.md) se registra aparte. Las casillas humanas siguientes no se marcan por automatización. En diciembre se ofrece una preferencia de pago opcional sin cobro web. Véase el [estado vigente](../../../diseno-tecnico/25-estado-vigente-y-operacion.md).

**Actualización DC-22:** [personal sin MFA](personal-sin-mfa/README.md) sustituye la exigencia de segundo factor. Evidencia previa conserva su fecha; el preflight actual ya no exige ADMINISTRATOR_MFA.

**Estado:** guía preparada; ninguna casilla de este piloto se considera ejecutada. Usar datos sintéticos locales o un entorno productivo controlado expresamente autorizado, nunca reset/seed sintético sobre el Supabase oficial.

## Participantes y preparación

Propietario como administrador; una persona de atención con cuenta propia; Roberto recibe solicitudes en WhatsApp; cliente participante. Técnico observa y registra versión/origen, fecha, dispositivo/navegador, pasos, tiempo, resultado y defectos sin PII. El propietario define quién cubrirá alertas y recuperación de acceso.

Metas propuestas: encontrar/agregar producto en 30 s y preparar pedido simple en 2 min. Son metas de evaluación; no resultados demostrados ni límites que generen una operación nueva al vencer.

## Recorridos a aprobar

- [ ] Cliente sin registro busca «1/4», compara el Mostrito de ⅛ con la promoción y vuelve a su plato. Verifica P05 y la coordinación de entrega por chat.
- [ ] Pedido individual/familiar: agregar/modificar cantidades/indicaciones, recargar, volver y conservar borrador. Cambiar precio/disponibilidad requiere revisión expresa.
- [ ] Preparar solicitud, abrir/copiar WhatsApp; Roberto confirma **recepción real** del mensaje correcto. Volver a navegador y conservar borrador. No inferir venta desde apertura.
- [ ] Crear tarjeta con celular y PIN sin SMS. Abrir en **otro dispositivo real**, comprobar rechazo del PIN incorrecto y distinguir la ayuda de migración de la recuperación presencial.
- [ ] Atención comprende pagado/entregado; registra visita y recibe resultado. Décimo sello muestra premio separado de 0/10; canje posterior sin compra.
- [ ] Simular pérdida de respuesta en local: usar mismo UUID para consultar/reintentar, nunca duplicar sello/canje.
- [ ] Administrador consulta próximos a premio/pendientes, corrige con motivo y revisa incidente. Confirmar premio no entregado, restituir mismo premio y conservar historial.
- [ ] Administrador recupera tarjeta presencialmente con referencia/historial; acceso antiguo falla. Concilia una caída con fecha de entrega real, una sola vez.
- [ ] Mantener carta: publicar válido, agotar, retirar/restaurar; restauración no publica. Atención no edita ni abre métricas.
- [ ] Pausar programa/stock conservando derechos; pedido invitado continúa si puede validarse.

Usar Android/iOS físicos y navegador integrado previsto; registrar cuáles efectivamente se probaron. Chrome automatizado y viewport no acreditan móviles físicos ni lectura por Narrador.

## Accesibilidad humana

- [ ] Recorrer con teclado: salto al contenido, orden de foco, etiquetas, errores, diálogo, carrito/dock, acceso, tarjeta y panel. Foco completamente visible.
- [ ] Zoom **real del navegador** 200 % y 400 %; acciones alcanzables sin pérdida de texto. Capturas de reflujo a 320 px son complementarias.
- [ ] Narrador u otro lector: anunciar etiqueta/ayuda/error/resumen, carga y resultado autorizado; conteo y premio independientes. Comprobar el acceso con celular y PIN.
- [ ] Revisar contraste renderizado, movimiento reducido, objetivos táctiles y lectura clara. Originales de logo/fotos pendientes usan fallback textual.

La revisión automática usa UI/UX Pro Max y sistema canónico; los resultados de axe no certifican WCAG ni sustituyen estas tareas. Conservar la [guía H6](../h6/acceso-sin-sms/revision-manual.md) para su cierre humano.

## Registro de aceptación

| Campo | Completar después del piloto |
| --- | --- |
| SHA / URL / migraciones / fecha | Pendiente |
| Participantes autorizados / dispositivos | Pendiente; omitir datos privados en acta compartida |
| Recorridos y tiempos observados | Pendiente |
| Defectos, severidad y comprobación de correcciones | Pendiente |
| Privacidad/términos/costo real/pagos/acceso | Pendiente |
| Copia externa y restauración productiva controlada | Pendiente |
| Recepción WhatsApp y capacitación | Pendiente |
| Aceptación del propietario y alcance a activar | Pendiente |

No aceptar H8 mientras falle un control crítico de permisos, precio, progreso, historial, canje o privacidad. Si se propone lanzamiento parcial, obtener el acuerdo sobre ese alcance y sus bloqueos antes de activar. Guardar resolución y motivo de cualquier excepción; no reemplazar «pendiente» por aprobado automáticamente.
