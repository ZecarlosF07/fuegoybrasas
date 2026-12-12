# Acceso a Mi tarjeta con celular y PIN

El propietario aprobó el 8 de diciembre de 2026 iniciar sesión con **celular y PIN**, sin SMS. La creación pide apodo, celular peruano, PIN de seis dígitos, confirmación y aceptación de condiciones.

La sesión se conserva en el dispositivo con una cookie HttpOnly. Tiene hasta 365 días de vigencia. Cerrar sesión revoca ese acceso. Se puede entrar en otro dispositivo con el mismo celular y PIN. Cinco intentos fallidos suspenden nuevos intentos durante la ventana de 15 minutos del primer fallo.

Los clientes con una tarjeta anterior pueden crear un PIN desde su sesión guardada o al abrir su enlace histórico. Configurar el PIN invalida el acceso histórico sin modificar tarjeta, sellos ni premios. Si se pierde el acceso o se olvida el PIN, el administrador verifica una referencia de compra y el historial de forma presencial. La recuperación invalida el PIN anterior y sus sesiones. El QR entregado al titular permite configurar otro PIN.

La huella del PIN usa HMAC con el secreto de servidor ya configurado y un propósito exclusivo de fidelización, seguido de bcrypt con sal independiente por tarjeta. Cambiar `STAFF_AUTH_FLOW_SECRET` invalida los PIN configurados hasta que se recuperen. Las sesiones conservan solamente la huella de claves aleatorias. Ambas tablas se ubican en `app_private` con RLS y acceso mediante RPC reservadas al servidor. La huella y el teléfono completo quedan fuera de la vista pública. [Almacenamiento de credenciales](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

## Verificación

El 11 de diciembre se aplicó `20261208000000_card_pin_login.sql` a Supabase oficial después de reconstruir la base local y aprobar sus 155 comprobaciones SQL. Las nueve pruebas de fidelización y las nueve de administración en Chrome se ejecutaron con datos sintéticos locales. Se verificaron el alta, el acceso desde otro navegador, el rechazo de credenciales incorrectas y la recuperación presencial. Vercel publicó `4d6cae5`. En producción se revisaron las pantallas a 320, 390 y 1280 px y se comprobó que la tarjeta exige una sesión válida.
