import React, { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource-variable/pixelify-sans'
import { invitacion } from './invitacion.js'
import { PixelIcon } from './PixelIcon.jsx'
import Respuesta from './Respuesta.jsx'
import Minijuego from './Minijuego.jsx'
import fiesta from './assets/fiesta-pixel.webp'
import { personajes } from '../shared/avatares.js'
import { avataresPorId, Retrato } from './Avatar.jsx'
import './styles.css'

function Ventana({ dialogRef, id, icono, titulo, className = '', children }) {
  return (
    <dialog
      ref={dialogRef}
      className={`dialogo ${className}`}
      aria-labelledby={id}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current.close()
      }}
    >
      <div className="dialogo-contenido">
        <button
          className="boton-cerrar"
          type="button"
          aria-label="Cerrar"
          onClick={() => dialogRef.current.close()}
        >
          <PixelIcon name="close" />
        </button>
        <div className="dialogo-sello"><PixelIcon name={icono} /></div>
        <h2 id={id}>{titulo}</h2>
        {children}
      </div>
    </dialog>
  )
}

function App() {
  const invitacionRef = useRef(null)
  const minijuegoRef = useRef(null)
  const cubiertaRef = useRef(null)
  const animacionesInvitacion = useRef([])
  const [invitacionAbierta, setInvitacionAbierta] = useState(false)
  const [partida, setPartida] = useState(0)
  const [invitados, setInvitados] = useState([])
  const [revisionPandilla, setRevisionPandilla] = useState(0)
  const token = new URLSearchParams(window.location.search).get('invitacion')

  useEffect(() => {
    const controlador = new AbortController()

    async function cargarPandilla() {
      try {
        const respuesta = await fetch('/api/pandilla', { signal: controlador.signal })
        if (!respuesta.ok) return
        const { guests } = await respuesta.json()
        if (Array.isArray(guests) && !controlador.signal.aborted) setInvitados(guests)
      } catch {
        // La portada conserva sus personajes si la lista no está disponible.
      }
    }

    cargarPandilla()
    return () => controlador.abort()
  }, [revisionPandilla])

  function actualizarPandilla() {
    setRevisionPandilla((revision) => revision + 1)
  }

  const abrirInvitacion = useCallback(() => {
    animacionesInvitacion.current.forEach((animacion) => animacion.cancel())
    animacionesInvitacion.current = []
    if (minijuegoRef.current.open) minijuegoRef.current.close()
    flushSync(() => setInvitacionAbierta(true))
    invitacionRef.current.showModal()
  }, [])

  const recuperarInvitacion = useCallback((sobre) => {
    if (!minijuegoRef.current.open) return

    const origen = sobre.getBoundingClientRect()
    abrirInvitacion()

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !origen.width || !origen.height) return

    const panel = invitacionRef.current
    const destino = panel.getBoundingClientRect()
    const horizontal = origen.left - destino.left
    const vertical = origen.top - destino.top
    const escalaX = origen.width / destino.width
    const escalaY = origen.height / destino.height
    const duracion = 620

    animacionesInvitacion.current = [
      panel.animate([
        { transformOrigin: 'top left', transform: `translate(${horizontal}px, ${vertical}px) scale(${escalaX}, ${escalaY})` },
        { transformOrigin: 'top left', transform: 'none' },
      ], { duration: duracion, easing: 'cubic-bezier(0.2, 0.68, 0.25, 1)' }),
      cubiertaRef.current.animate([
        { opacity: 1 },
        { opacity: 1, offset: 0.32 },
        { opacity: 0, offset: 0.82 },
        { opacity: 0 },
      ], { duration: duracion }),
    ]
  }, [abrirInvitacion])

  function abrirMinijuego() {
    setPartida((actual) => actual + 1)
    minijuegoRef.current.showModal()
  }

  const detalles = [
    { icono: 'calendar', etiqueta: 'Fecha', valor: invitacion.fecha },
    { icono: 'clock', etiqueta: 'Horario', valor: invitacion.horario },
    { icono: 'pin', etiqueta: 'Lugar', valor: invitacion.lugar, enlace: invitacion.enlaceMaps },
  ]

  return (
    <div className="pagina">
      <div className="adornos" aria-hidden="true">
        <PixelIcon name="sparkle" className="adorno adorno-uno" />
        <PixelIcon name="heart" className="adorno adorno-dos" />
        <PixelIcon name="sparkle" className="adorno adorno-tres" />
        <PixelIcon name="sparkle" className="adorno adorno-cuatro" />
        <PixelIcon name="heart" className="adorno adorno-cinco" />
        <PixelIcon name="sparkle" className="adorno adorno-seis" />
      </div>

      <header className="cabecera">
        <div className="marca">
          <span className="marca-icono"><PixelIcon name="cat" /></span>
          <span>El cumple de {invitacion.nombre}</span>
        </div>
        <div className="cabecera-adornos" aria-hidden="true">
          <PixelIcon name="sparkle" />
          <PixelIcon name="heart" />
          <PixelIcon name="sparkle" />
        </div>
      </header>

      <main className="ventana">
        <div className="barra-ventana">
          <span><PixelIcon name="envelope" /> Invitación de cumpleaños</span>
          <div className="luces" aria-hidden="true"><i /><i /><i /></div>
        </div>

        <section className="portada" aria-labelledby="titulo-principal">
          <div className="portada-texto">
            <p className="saludo"><PixelIcon name="heart" /> ¡TE ESPERAMOS!</p>
            <h1 id="titulo-principal">¡Fiesta de<br /><span>cumpleaños!</span></h1>
            <p className="bienvenida">
              Los gatitos y sus amigos te esperan para festejar el cumple de {invitacion.nombre}. ¡Vení a celebrar!
            </p>
            <div className="acciones">
              <button className="boton boton-principal" type="button" aria-haspopup="dialog" onClick={abrirInvitacion}>
                <PixelIcon name="envelope" /> Ver invitación
              </button>
              <button
                className="boton boton-secundario"
                type="button"
                aria-haspopup="dialog"
                onClick={abrirMinijuego}
              >
                <PixelIcon name="game" />
                Buscar a Anabela
              </button>
            </div>
          </div>

          <div className="marco-escena">
            <img
              className="escena"
              src={fiesta}
              alt="Un gato marrón peludo y sus amigos de Sanrio celebran entre globos, con una torta de frutillas."
              fetchPriority="high"
            />
            <div className="sello-escena" aria-hidden="true"><PixelIcon name="heart" /></div>
          </div>
        </section>

        <section className="pandilla" aria-labelledby="titulo-pandilla">
          <h2 id="titulo-pandilla"><PixelIcon name="sparkle" /> La pandilla</h2>
          <ul className="personajes">
            {personajes.map((avatar) => (
              <li key={avatar.id}>
                <Retrato avatar={avatar} />
                <span>{avatar.nombre}</span>
              </li>
            ))}
            {invitados.map(({ name, avatarId }, index) => {
              const avatar = avataresPorId.get(avatarId)
              if (!avatar) return null

              return (
                <li key={`invitado-${index}`}>
                  <Retrato avatar={avatar} />
                  <span>{name}</span>
                </li>
              )
            })}
          </ul>
        </section>
      </main>

      <footer className="pie"><PixelIcon name="heart" /> ¡Nos vemos en la fiesta!</footer>

      <Ventana
        dialogRef={invitacionRef}
        id="titulo-invitacion"
        icono="envelope"
        titulo={`El cumple de ${invitacion.nombre}`}
        className="dialogo-invitacion"
      >
        <dl className="detalles">
          {detalles.map(({ icono, etiqueta, valor, enlace }) => (
            <div key={etiqueta}>
              <dt><PixelIcon name={icono} /> {etiqueta}</dt>
              <dd>
                {valor || (!enlace && 'Por confirmar')}
                {enlace && (
                  <a className="enlace-maps" href={enlace} target="_blank" rel="noopener noreferrer">
                    Ver en Google Maps
                  </a>
                )}
              </dd>
            </div>
          ))}
        </dl>
        {invitacionAbierta && <Respuesta token={token} alGuardar={actualizarPandilla} />}
        <span ref={cubiertaRef} className="sobre-carta invitacion-sobre" aria-hidden="true" />
      </Ventana>

      <Ventana
        dialogRef={minijuegoRef}
        id="titulo-minijuego"
        icono="game"
        titulo="¿Dónde está Anabela?"
        className="dialogo-minijuego"
      >
        {partida > 0 && (
          <Minijuego key={partida} abrirInvitacion={abrirInvitacion} recuperarInvitacion={recuperarInvitacion} />
        )}
      </Ventana>
    </div>
  )
}

const root = createRoot(document.getElementById('root'))

if (['/admin', '/admin/'].includes(window.location.pathname)) {
  document.title = `Invitados · El cumple de ${invitacion.nombre}`
  import('./Admin.jsx').then(({ default: Admin }) => root.render(<Admin />))
} else {
  document.title = `El cumple de ${invitacion.nombre}`
  root.render(<App />)
}
