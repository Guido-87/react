# Spec Delta

## Purpose

Permite escuchar desde el navegador archivos de audio que el usuario ya tiene en su dispositivo, con una biblioteca temporal y controles básicos de reproducción.

## ADDED Requirements

### Requirement: Tema oscuro inicial
The system SHALL present the local music library and playback controls using a dark color theme by default.

#### Scenario: Abrir Sonora
- **WHEN** el usuario abre la aplicación
- **THEN** la biblioteca, sus controles y el reproductor inferior se muestran con fondos oscuros y texto legible de alto contraste

### Requirement: Importación local de audio
The system SHALL allow the user to import multiple local audio files through a file picker or drag and drop.

#### Scenario: Importar archivos compatibles
- **WHEN** el usuario selecciona o suelta archivos de audio compatibles con el navegador
- **THEN** el sistema añade esos archivos a la biblioteca y a la cola actual

#### Scenario: Soltar archivos no compatibles
- **WHEN** el usuario suelta archivos que no son audio compatible
- **THEN** el sistema conserva la biblioteca y muestra un aviso para elegir archivos compatibles

### Requirement: Biblioteca temporal y búsqueda
The system SHALL show imported tracks with a readable title and allow filtering them by title or artist.

#### Scenario: Buscar una canción
- **WHEN** el usuario escribe una consulta en el campo de búsqueda
- **THEN** la biblioteca muestra solamente las canciones cuyo título o artista coincide

#### Scenario: Cerrar o recargar la página
- **WHEN** el usuario cierra o recarga la página
- **THEN** los archivos importados de esa sesión no se conservan y el usuario debe volver a seleccionarlos

### Requirement: Reproducción de la cola
The system SHALL let the user play a selected track and control playback from the player.

#### Scenario: Reproducir una canción seleccionada
- **WHEN** el usuario inicia una canción desde la biblioteca
- **THEN** el reproductor muestra la canción activa y comienza a reproducirla si el formato es compatible

#### Scenario: Controlar la reproducción
- **WHEN** el usuario usa los controles del reproductor
- **THEN** puede pausar o reanudar, avanzar o retroceder, buscar una posición, ajustar volumen, activar aleatorio y elegir repetición

#### Scenario: Terminar una canción
- **WHEN** termina una canción con repetición desactivada
- **THEN** el reproductor avanza a la siguiente canción si existe

### Requirement: Archivos protegidos de servicios de streaming
The system SHALL only play audio files that the browser can decode and SHALL not decrypt or convert protected offline downloads from streaming services.

#### Scenario: Intentar reproducir un archivo no decodificable
- **WHEN** el navegador no puede reproducir un archivo importado
- **THEN** el sistema informa que el formato o contenido no es compatible y mantiene disponible la biblioteca
