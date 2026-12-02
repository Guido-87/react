import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const AUDIO_EXTENSIONS = new Set(['mp3', 'flac', 'wav', 'm4a', 'ogg', 'aac', 'opus', 'webm'])
const ACCEPTED_AUDIO = '.mp3,.flac,.wav,.m4a,.ogg,.aac,.opus,.webm,audio/*'

const glyphs = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  play: <path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none" />,
  pause: <><path d="M8 5h3v14H8zM15 5h3v14h-3z" fill="currentColor" stroke="none" /></>,
  next: <><path d="m5 5 10 7-10 7z" fill="currentColor" stroke="none" /><path d="M19 5v14" /></>,
  previous: <><path d="m19 5-10 7 10 7z" fill="currentColor" stroke="none" /><path d="M5 5v14" /></>,
  shuffle: <><path d="m16 3 4 4-4 4M4 20l6-6M14 10l6-6M4 4l5 5M14 14l6 6" /><path d="M16 17h4v4" /></>,
  repeat: <><path d="m17 2 4 4-4 4M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4M21 13v3a2 2 0 0 1-2 2H3" /></>,
  volume: <><path d="M4 10v4h4l5 4V6l-5 4z" /><path d="M17 9a5 5 0 0 1 0 6M19 5a10 10 0 0 1 0 14" /></>,
  library: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8" /></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M3 10h18" /></>,
  headphones: <><path d="M3 13v-1a9 9 0 0 1 18 0v1" /><rect x="3" y="12" width="5" height="8" rx="2" /><rect x="16" y="12" width="5" height="8" rx="2" /></>,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
}

function Icon({ name, size = 18, ...props }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>{glyphs[name]}</svg>
}

function getTrack(file) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!file.type.startsWith('audio/') && !AUDIO_EXTENSIONS.has(extension)) return null
  const filename = file.name.replace(/\.[^.]+$/, '')
  const split = filename.match(/^(.+?)\s+[-–—]\s+(.+)$/)
  return {
    id: crypto.randomUUID(),
    file,
    url: URL.createObjectURL(file),
    title: split ? split[2].trim() : filename,
    artist: split ? split[1].trim() : 'Artista desconocido',
    format: extension.toUpperCase(),
    signature: `${file.name}:${file.size}:${file.lastModified}`,
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remaining}`
}

function App() {
  const [tracks, setTracks] = useState([])
  const [activeTrackId, setActiveTrackId] = useState(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [query, setQuery] = useState('')
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.78)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState('all')
  const [isDragging, setIsDragging] = useState(false)
  const [notice, setNotice] = useState('')
  const audioRef = useRef(null)
  const fileInputRef = useRef(null)
  const folderInputRef = useRef(null)
  const searchInputRef = useRef(null)
  const objectUrlsRef = useRef(new Set())
  const activeTrack = tracks.find((track) => track.id === activeTrackId) ?? null

  const visibleTracks = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase()
    if (!normalized) return tracks
    return tracks.filter((track) => `${track.title} ${track.artist}`.toLocaleLowerCase().includes(normalized))
  }, [query, tracks])

  useEffect(() => () => {
    for (const url of objectUrlsRef.current) URL.revokeObjectURL(url)
    objectUrlsRef.current.clear()
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!activeTrack) {
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      return
    }
    audio.src = activeTrack.url
    audio.load()
    setCurrentTime(0)
    setDuration(0)
  }, [activeTrack?.url])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!activeTrack) {
      audio.pause()
      return
    }
    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false)
        setNotice('No se pudo reproducir este archivo. El formato o contenido puede no ser compatible con el navegador.')
      })
    } else {
      audio.pause()
    }
  }, [activeTrack?.url, isPlaying])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
      if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setQuery('')
        searchInputRef.current.blur()
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 5000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function addFiles(fileList) {
    const files = Array.from(fileList ?? [])
    const existing = new Set(tracks.map((track) => track.signature))
    const accepted = []
    let ignored = 0
    for (const file of files) {
      const track = getTrack(file)
      if (!track) {
        ignored += 1
        continue
      }
      objectUrlsRef.current.add(track.url)
      if (existing.has(track.signature)) {
        ignored += 1
        URL.revokeObjectURL(track.url)
        objectUrlsRef.current.delete(track.url)
        continue
      }
      existing.add(track.signature)
      const metadataAudio = new Audio(track.url)
      metadataAudio.preload = 'metadata'
      metadataAudio.addEventListener('loadedmetadata', () => {
        const trackDuration = metadataAudio.duration
        if (Number.isFinite(trackDuration)) {
          setTracks((current) => current.map((item) => item.id === track.id ? { ...item, duration: trackDuration } : item))
        }
      }, { once: true })
      accepted.push(track)
    }
    if (accepted.length) {
      setTracks((current) => [...current, ...accepted])
      if (!activeTrackId) {
        setActiveTrackId(accepted[0].id)
        setIsPlaying(true)
      }
    }
    if (!accepted.length && files.length) {
      setNotice('No encontré archivos de audio nuevos compatibles. Probá con MP3, FLAC, WAV, M4A u OGG.')
    } else if (ignored) {
      setNotice(`${accepted.length} canción${accepted.length === 1 ? '' : 'es'} añadida${accepted.length === 1 ? '' : 's'}; ${ignored} archivo${ignored === 1 ? '' : 's'} omitido${ignored === 1 ? '' : 's'}.`)
    } else if (accepted.length) {
      setNotice(`${accepted.length} canción${accepted.length === 1 ? '' : 'es'} añadida${accepted.length === 1 ? '' : 's'} a tu biblioteca.`)
    }
  }

  function startTrack(id) {
    setActiveTrackId(id)
    setIsPlaying(true)
  }

  function playNext() {
    if (!tracks.length) return
    const currentIndex = tracks.findIndex((track) => track.id === activeTrackId)
    let nextIndex
    if (shuffle && tracks.length > 1) {
      const options = tracks.map((_, index) => index).filter((index) => index !== currentIndex)
      nextIndex = options[Math.floor(Math.random() * options.length)]
    } else {
      nextIndex = currentIndex + 1
      if (nextIndex >= tracks.length) nextIndex = repeat === 'all' ? 0 : currentIndex
    }
    if (nextIndex !== currentIndex) startTrack(tracks[nextIndex].id)
    else setIsPlaying(false)
  }

  function playPrevious() {
    const audio = audioRef.current
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0
      setCurrentTime(0)
      return
    }
    const index = tracks.findIndex((track) => track.id === activeTrackId)
    const previous = index > 0 ? tracks[index - 1] : repeat === 'all' ? tracks.at(-1) : null
    if (previous) startTrack(previous.id)
    else if (audio) audio.currentTime = 0
  }

  function handleEnded() {
    if (repeat === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => setIsPlaying(false))
      return
    }
    playNext()
  }

  function removeTrack(id) {
    const removedIndex = tracks.findIndex((track) => track.id === id)
    const removed = tracks[removedIndex]
    if (removed) {
      URL.revokeObjectURL(removed.url)
      objectUrlsRef.current.delete(removed.url)
    }
    const remaining = tracks.filter((track) => track.id !== id)
    setTracks(remaining)
    if (activeTrackId === id) {
      const next = remaining[removedIndex] ?? remaining[removedIndex - 1] ?? null
      setActiveTrackId(next?.id ?? null)
      setIsPlaying(Boolean(next))
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    addFiles(event.dataTransfer.files)
  }

  function toggleRepeat() {
    setRepeat((current) => current === 'all' ? 'one' : current === 'one' ? 'off' : 'all')
  }

  return (
    <div className="app-shell" onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false) }} onDrop={handleDrop}>
      <aside className="sidebar">
        <a className="brand" href="#inicio" aria-label="Sonora, inicio">
          <span className="brand-mark"><Icon name="headphones" size={22} /></span>
          <span>sonora<span className="brand-dot">.</span></span>
        </a>
        <div className="sidebar-label">TU ESPACIO</div>
        <button className="nav-link nav-link-active" type="button"><Icon name="library" /><span>Mi biblioteca</span></button>
        <button className="nav-link" type="button" onClick={() => fileInputRef.current?.click()}><Icon name="plus" /><span>Añadir música</span></button>
        <div className="sidebar-rule" />
        <div className="sidebar-label">COLECCIÓN</div>
        <div className="sidebar-empty"><span className="sidebar-dot" />{tracks.length ? `${tracks.length} canciones` : 'Tus canciones aparecerán aquí'}</div>
        <div className="sidebar-note"><span className="note-icon">✳</span><span>Tu música se queda en tu dispositivo.</span></div>
      </aside>

      <main className="main-view" id="inicio">
        <header className="topbar">
          <div className="breadcrumb"><span>Biblioteca</span><span className="breadcrumb-separator">/</span><strong>Mi música</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Icon name="search" size={17} />
              <input ref={searchInputRef} aria-label="Buscar canciones" placeholder="Buscar en tu música" value={query} onChange={(event) => setQuery(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className="avatar" type="button" aria-label="Perfil">G</button>
          </div>
        </header>

        <div className="library-content">
          <section className="welcome-section">
            <div className="welcome-copy">
              <div className="eyebrow"><span className="eyebrow-line" /> TU MÚSICA, A TU MANERA</div>
              <h1>Escuchá lo que<br /><span>te mueve.</span></h1>
              <p>Un espacio simple para volver a tus canciones favoritas. Sin algoritmos, solo vos y tu música.</p>
              <div className="welcome-actions">
                <button className="button-primary" type="button" onClick={() => fileInputRef.current?.click()}><Icon name="plus" size={18} />Añadir canciones</button>
                <button className="button-secondary" type="button" onClick={() => folderInputRef.current?.click()}><Icon name="folder" size={17} />Elegir carpeta</button>
              </div>
              <div className="privacy-note"><span className="privacy-dot" />Tus archivos se reproducen localmente y no se suben. Al elegir una carpeta, solo se importan sus archivos de audio.</div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
              <div className="hero-disc"><div className="disc-groove groove-one" /><div className="disc-groove groove-two" /><div className="disc-groove groove-three" /><div className="disc-center"><Icon name="music" size={29} /></div></div>
              <div className="hero-spark spark-one">✳</div><div className="hero-spark spark-two">✳</div><div className="hero-tag">SIDE A<br /><span>YOUR MUSIC</span></div>
            </div>
          </section>

          <section className="library-section" aria-labelledby="library-title">
            <div className="section-heading">
              <div><div className="section-overline">TU COLECCIÓN</div><h2 id="library-title">Canciones <span className="count-pill">{tracks.length}</span></h2></div>
              <div className="section-actions"><button className="icon-button" type="button" aria-label="Añadir archivos" onClick={() => fileInputRef.current?.click()}><Icon name="plus" /></button><button className="sort-button" type="button" onClick={() => setQuery('')}><span>Recientes</span><span className="sort-caret">⌄</span></button></div>
            </div>

            {notice && <div className="notice" role="status"><span>{notice}</span><button type="button" aria-label="Cerrar aviso" onClick={() => setNotice('')}><Icon name="close" size={15} /></button></div>}

            {!tracks.length ? (
              <div className="empty-library">
                <div className="empty-illustration"><Icon name="music" size={26} /></div>
                <h3>Tu biblioteca empieza acá</h3>
                <p>Importá archivos de audio o arrastralos a esta ventana para escucharlos.</p>
                <button className="empty-link" type="button" onClick={() => fileInputRef.current?.click()}>Elegir archivos <span>→</span></button>
                <div className="format-hint">Solo se importan audios: MP3 · FLAC · WAV · M4A · OGG y otros formatos compatibles</div>
                <div className="format-hint streaming-hint">Las descargas protegidas de Spotify no se pueden abrir en este reproductor.</div>
              </div>
            ) : visibleTracks.length ? (
              <div className="track-table" role="table" aria-label="Biblioteca de canciones">
                <div className="track-table-head" role="row"><span>#</span><span>TÍTULO</span><span>ARTISTA</span><span>FORMATO</span><span>TIEMPO</span><span /></div>
                {visibleTracks.map((track) => {
                  const index = tracks.findIndex((item) => item.id === track.id)
                  const isActive = track.id === activeTrackId
                  return <div className={`track-row ${isActive ? 'track-row-active' : ''}`} role="row" key={track.id}>
                    <span className="track-index">{isActive && isPlaying ? <span className="playing-bars"><i /><i /><i /></span> : String(index + 1).padStart(2, '0')}</span>
                    <button className="track-main" type="button" onClick={() => startTrack(track.id)} aria-label={`Reproducir ${track.title} de ${track.artist}`}>
                      <span className={`track-cover cover-${index % 5}`}><Icon name="music" size={17} /></span>
                      <span className="track-title-wrap"><strong>{track.title}</strong><small>{track.artist}</small></span>
                    </button>
                    <span className="track-artist">{track.artist}</span>
                    <span className="track-format">{track.format || 'AUDIO'}</span>
                    <span className="track-duration">{track.id === activeTrackId ? formatTime(duration) : track.duration ? formatTime(track.duration) : '—:—'}</span>
                    <button className="remove-track" type="button" aria-label={`Quitar ${track.title}`} onClick={() => removeTrack(track.id)}><Icon name="close" size={15} /></button>
                  </div>
                })}
              </div>
            ) : (
              <div className="empty-search"><Icon name="search" /><span>No hay canciones que coincidan con “{query}”.</span></div>
            )}

            {tracks.length > 0 && <div className="library-footer"><span>Mostrando {visibleTracks.length} de {tracks.length} canciones</span><button type="button" onClick={() => { tracks.forEach((track) => { URL.revokeObjectURL(track.url); objectUrlsRef.current.delete(track.url) }); setTracks([]); setActiveTrackId(null); setIsPlaying(false); setNotice('Biblioteca vaciada.') }}>Vaciar biblioteca</button></div>}
          </section>

          <footer className="page-footer">
            <div className="footer-brand">
              <span>SONORA · TU MÚSICA, SIEMPRE CERCA</span>
              <span>ARCHIVOS LOCALES · SIN SUBIDAS</span>
              <small>© 2026 Guido · Sonora</small>
            </div>
            <aside className="support-box" aria-label="Apoyar el proyecto">
              <div className="support-copy">
                <span>☕ Apoyar proyecto ☕</span>
                <strong>Alias: Guido-87.mp</strong>
              </div>
              <a href="https://mercadopago.com.ar" target="_blank" rel="noopener noreferrer" className="support-link">Colaborar con Mercado Pago <span aria-hidden="true">↗</span></a>
            </aside>
          </footer>
        </div>
      </main>

      <section className="player-bar" aria-label="Reproductor">
        <div className="player-track">
          <div className={`player-cover cover-${Math.max(0, tracks.findIndex((track) => track.id === activeTrackId) % 5)}`}><Icon name={activeTrack ? 'music' : 'headphones'} size={20} /></div>
          <div className="player-meta"><strong>{activeTrack?.title ?? 'Elegí una canción'}</strong><span>{activeTrack?.artist ?? 'Tu biblioteca local'}</span></div>
          <span className="player-local">LOCAL</span>
        </div>
        <div className="player-center">
          <div className="transport-controls">
            <button className={`control-button ${shuffle ? 'control-active' : ''}`} type="button" aria-label="Alternar aleatorio" aria-pressed={shuffle} onClick={() => setShuffle((value) => !value)}><Icon name="shuffle" size={17} /></button>
            <button className="control-button" type="button" aria-label="Canción anterior" onClick={playPrevious}><Icon name="previous" size={18} /></button>
            <button className="play-button" type="button" aria-label={isPlaying ? 'Pausar' : 'Reproducir'} onClick={() => { if (!activeTrack && tracks[0]) startTrack(tracks[0].id); else setIsPlaying((value) => !value) }}><Icon name={isPlaying ? 'pause' : 'play'} size={18} /></button>
            <button className="control-button" type="button" aria-label="Canción siguiente" onClick={playNext}><Icon name="next" size={18} /></button>
            <button className={`control-button ${repeat !== 'off' ? 'control-active' : ''}`} type="button" aria-label={`Repetición: ${repeat === 'all' ? 'cola' : repeat === 'one' ? 'canción' : 'desactivada'}`} onClick={toggleRepeat}><Icon name="repeat" size={17} />{repeat === 'one' && <span className="repeat-one">1</span>}</button>
          </div>
          <div className="progress-row"><span>{formatTime(currentTime)}</span><input aria-label="Posición de reproducción" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={(event) => { const value = Number(event.target.value); if (audioRef.current) audioRef.current.currentTime = value; setCurrentTime(value) }} style={{ '--range-value': `${duration ? currentTime / duration * 100 : 0}%` }} /><span>{formatTime(duration)}</span></div>
        </div>
        <div className="player-volume"><Icon name="volume" size={17} /><input aria-label="Volumen" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => { const value = Number(event.target.value); setVolume(value); if (audioRef.current) audioRef.current.volume = value }} style={{ '--range-value': `${volume * 100}%` }} /></div>
      </section>

      {isDragging && <div className="drop-overlay"><div className="drop-card"><span className="drop-icon"><Icon name="plus" size={24} /></span><strong>Soltá tu música acá</strong><span>Se añade a tu biblioteca local</span></div></div>}
      <input ref={fileInputRef} className="visually-hidden" type="file" accept={ACCEPTED_AUDIO} multiple onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} />
      <input ref={folderInputRef} className="visually-hidden" type="file" accept={ACCEPTED_AUDIO} multiple webkitdirectory="" onChange={(event) => { addFiles(event.target.files); event.target.value = '' }} />
      <audio ref={audioRef} preload="metadata" onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onEnded={handleEnded} onError={() => { if (activeTrack) setNotice('El navegador no puede decodificar este archivo. Probá con otro formato de audio.') }} />
    </div>
  )
}

export default App
