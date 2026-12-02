# Proposal

## Why

El usuario necesita escuchar su colección personal desde el navegador, sin depender de un servicio de streaming. Un MVP local permite probar rápidamente la experiencia con archivos de audio que ya tiene disponibles.

## What Changes

- Añadir importación de archivos de audio locales y arrastrar y soltar.
- Mostrar una biblioteca en sesión con búsqueda y una cola reproducible.
- Incorporar controles de reproducción, progreso, volumen, aleatorio y repetición.
- Presentar una interfaz adaptable en español.
- Aclarar que las descargas protegidas de Spotify no son archivos reproducibles por esta app.

## Capabilities

### New Capabilities
- `local-audio-player`: Importación en sesión, búsqueda y reproducción de archivos locales compatibles.

### Modified Capabilities
- Ninguna.

## Impact

- Interfaz React/Vite en `src/`.
- Reproducción con el elemento de audio del navegador; sin backend ni envío de archivos.
- OpenSpec documenta el comportamiento y las tareas del MVP.
