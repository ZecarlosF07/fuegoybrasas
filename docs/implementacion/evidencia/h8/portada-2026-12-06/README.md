# Portada de la carta · 6 de diciembre de 2026

La solicitud del propietario de incorporar animación y profundidad se aplica a la portada de la carta, dentro de H3 y H8. El encabezado mantiene la identidad de la [revisión de marca](../../../../diseno-tecnico/23-renovacion-ux-ui-y-marca.md).

- Tori prioriza la comida y coloca enlaces directos a su carta. La portada de Fuego y Brasas muestra el plato principal y una llamada a explorar la carta. [Tori](https://www.tori.pe/).
- Norky’s y Nando’s abren con imágenes centradas en productos. Aquí se concentra la composición en una escena única con el plato en primer plano. [Norky’s](https://norkys.pe/), [Nando’s](https://www.nandos.co.uk/).
- UI/UX Pro Max propuso tipografía protagonista y movimiento enfocado en uno o dos elementos. Se aplicaron a la tipografía y los colores aprobados. La entrada del plato dura 420 ms una vez. La escena se inclina con puntero y queda fija bajo la preferencia de movimiento reducido. React conserva el render inicial del hero sin código cliente adicional para animar.
- El nuevo WebP de 1250 × 937 px conserva transparencia. Se generó con ImageGen tomando como referencia la imagen del catálogo. Se identifica como «Imagen referencial» en pantalla y en el texto alternativo. [Recurso](../../../../../public/images/menu/hero-pollo-a-la-brasa.webp).

La compilación con Yarn y Webpack aprobó TypeScript. Pasaron 15 casos de Chrome con Supabase local y las 3 pruebas unitarias de recuperación de carta. Se revisaron pantallas de 360, 390, 768 y 1280 px con axe y reflujo a 320 px. El foco del enlace principal llega a la carta al activarlo con Enter. Chrome comprobó la inclinación al pasar el puntero y el estado estático con movimiento reducido. Las capturas locales quedaron en `.test-fixtures/hero-2026-12-06`. Esta revisión no incluye pruebas en dispositivos físicos ni con lector de pantalla.

## Ajuste para pantallas táctiles

La entrada ahora dura 650 ms y comienza al cargar la imagen. El plato gira suavemente y se asienta mientras se dibuja el halo. UI/UX Pro Max orientó la secuencia breve y la separación táctil. En móvil, el plato queda entre el título y el botón de ancho completo. Chrome aprobó 16 casos, incluido el toque en 375 × 667 y 667 × 375 px, el acceso con teclado y el estado estático con movimiento reducido. Las tres pruebas unitarias de recuperación también aprobaron. Capturas locales en `.test-fixtures/hero-mobile`.

El titular «Ven con hambre.» invita a comer en el local y la descripción presenta pollo a la brasa, mostritos, alitas y platos a la carta. «Cómo llegar al local» aparece cuando hay una dirección o un mapa verificado. El fondo combina el rojo profundo y el carbón, y los detalles dorados remiten al sello. La versión volvió a pasar los 16 casos de Chrome y las tres pruebas unitarias. Capturas locales en `.test-fixtures/hero-visita`.

## Portada de campaña

«Nos vemos en la mesa.» presenta la visita como un plan para encontrarse a comer. El banner panorámico toma la jerarquía de campaña de Norky’s y los accesos directos a carta y salón de Tori. Las categorías se sitúan antes de la búsqueda, siguiendo la agrupación por tipos de platos de Don Belisario. [Norky’s](https://norkys.pe/), [Tori](https://www.tori.pe/) y [Don Belisario](https://www.donbelisario.com.pe/menu).

La escena referencial de pollo, alitas y lomo saltado se generó para esta portada con ImageGen. El WebP usa tamaños adaptativos y una entrada de escala y perspectiva de 650 ms que comienza al cargar la imagen. Con movimiento reducido se presenta la escena fija. UI/UX Pro Max orientó el diseño móvil y el tamaño de los controles. [Imagen](../../../../../public/images/menu/hero-mesa-parcona.webp).

Pasaron 16 casos de Chrome de interfaz y catálogo y tres pruebas unitarias de recuperación. Se repitieron los diez casos de interfaz con el encuadre panorámico y la perspectiva definitivos. Capturas locales en `.test-fixtures/hero-campana`.

## Encuadre de borde a borde

El banner ocupa todo el ancho y centra el mensaje dentro de la foto, siguiendo la composición de campaña de Nando’s. Los platos enmarcan el texto desde los costados en escritorio y desde arriba y abajo en móvil. El contraste procede del fondo oscuro de la mesa, con los colores de los platos visibles en la fotografía. El navegador selecciona el encuadre con `picture` y la optimización de Next.js. ImageGen generó ambas escenas, identificadas como referenciales. [Nando’s](https://www.nandos.co.uk/).

Pasaron 16 casos de Chrome de portada y catálogo. Se inspeccionaron las capturas de 390 y 1920 px, y se verificó que la foto llegara a ambos bordes en escritorio y que los enlaces estuvieran al alcance en el viewport táctil de 375 × 667 px. Capturas locales en `.test-fixtures/hero-centro`.
