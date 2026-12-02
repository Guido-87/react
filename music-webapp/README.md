# Music Webapp

Reproductor web local para escuchar archivos de audio que ya tienes en tu dispositivo.

## Desarrollo

```bash
npm install
npm run dev
```

Abre la dirección local que muestre Vite. Desde la app puedes añadir archivos con el selector, elegir una carpeta o arrastrarlos a la ventana.

La biblioteca vive en la sesión del navegador: al cerrar o recargar la página, vuelve a importar tus archivos. La reproducción depende de los formatos que admita el navegador. Las descargas protegidas de Spotify no se pueden abrir como audio local en esta app.

## Compilar

```bash
npm run build
```
