# Design

## Context

La aplicación parte de Vite y React sin backend. El navegador puede decodificar varios formatos de audio, pero el soporte depende del navegador y el sistema operativo. Los objetos URL de archivos locales viven solo mientras la página permanece abierta.

## Goals / Non-Goals

**Goals:**
- Mantener la reproducción dentro del navegador y en el dispositivo del usuario.
- Entregar una interfaz sencilla que funcione con ratón, teclado y pantallas pequeñas.
- Abrir con un tema oscuro cálido, coherente en la biblioteca, los estados vacíos y la barra del reproductor.
- Evitar dependencias adicionales para reproducir formatos que ya soporte el navegador.

**Non-Goals:**
- Extraer audio desde Spotify, descifrar descargas protegidas o conectarse a un servicio de streaming.
- Guardar archivos de audio en un servidor o conservarlos después de recargar.
- Sincronización en la nube, playlists persistentes o lectura completa de etiquetas ID3.

## Decisions

- Usar el elemento HTML `audio` para reproducir archivos seleccionados como `File` y generar object URLs locales. Esto evita backend y dependencias de reproducción; como alternativa, una biblioteca especializada podría ofrecer decodificación uniforme, pero aumentaría el tamaño y complejidad del MVP.
- Usar React para separar el estado de biblioteca, selección y transporte de la interfaz. Vite ya está configurado en el proyecto.
- Definir una paleta oscura como tema predeterminado con variables CSS y ajustes por componente. Esto conserva el mismo diseño en escritorio y móvil y evita depender de la preferencia del sistema para el aspecto inicial.
- Derivar artista y título del nombre del archivo cuando incluya `artista - título`; en los demás casos mostrar el nombre sin extensión. La lectura de etiquetas embebidas queda fuera del primer MVP.
- Mantener la biblioteca solo en memoria. La persistencia con IndexedDB o permisos de directorio se evaluará después de probar el flujo básico.

## Risks / Trade-offs

- [Un formato puede no reproducirse en ciertos navegadores] → Mostrar un aviso cuando falle la decodificación y explicar que depende del soporte del navegador.
- [Al recargar se pierde la selección] → Aclararlo en la interfaz y ofrecer importar archivos y carpetas de nuevo.
- [Los archivos locales pueden ser grandes] → Crear object URLs, evitar leerlos enteros en memoria y revocarlas al quitar canciones o desmontar la app.

## Migration Plan

No hay migración de datos ni despliegue de backend. Para volver atrás, retirar la interfaz añadida en `src/` y conservar la configuración base de Vite.
