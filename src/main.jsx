import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import '@fontsource-variable/pixelify-sans'
import { invitacion } from './invitacion.js'
import { PixelIcon } from './PixelIcon.jsx'
import Respuesta from './Respuesta.jsx'
import fiesta from './assets/fiesta-pixel.webp'
import kitty from './assets/hello-kitty.png'
import melody from './assets/my-melody.png'
import kuromi from './assets/kuromi.png'
import cinnamoroll from './assets/cinnamoroll.png'
import pompompurin from './assets/pompompurin.png'
import atigrado from './assets/gato-atigrado.png'
import './styles.css'

const personajes = [
  { nombre: 'Hello Kitty', imagen: kitty },
  { nombre: 'My Melody', imagen: melody },
  { nombre: 'Kuromi', imagen: kuromi },
  { nombre: 'Cinnamoroll', imagen: cinnamoroll },
  { nombre: 'Pompompurin', imagen: pompompurin },
  { nombre: 'Gatito atigrado', imagen: atigrado },
]

function Ventana({ dialogRef, id, icono, titulo, children }) {
  return (
    <dialog
      ref={dialogRef}
      className="dialogo"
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
  const [invitacionAbierta, setInvitacionAbierta] = useState(false)
  const token = new URLSearchParams(window.location.search).get('invitacion')

  function abrirInvitacion() {
    if (minijuegoRef.current.open) minijuegoRef.current.close()
    setInvitacionAbierta(true)
    invitacionRef.current.showModal()
  }

  const detalles = [
    { icono: 'calendar', etiqueta: 'Fecha', valor: invitacion.fecha },
    { icono: 'clock', etiqueta: 'Horario', valor: invitacion.horario },
    { icono: 'pin', etiqueta: 'Lugar', valor: invitacion.lugar },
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
                onClick={() => minijuegoRef.current.showModal()}
              >
                <PixelIcon name="game" />
                <span className="boton-etiqueta">Minijuego <small>Próximamente</small></span>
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
            {personajes.map(({ nombre, imagen }) => (
              <li key={nombre}>
                <span className="retrato"><img src={imagen} alt="" width="52" height="52" /></span>
                <span>{nombre}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="pie"><PixelIcon name="heart" /> ¡Nos vemos en la fiesta!</footer>

      <Ventana dialogRef={invitacionRef} id="titulo-invitacion" icono="envelope" titulo={`El cumple de ${invitacion.nombre}`}>
        <dl className="detalles">
          {detalles.map(({ icono, etiqueta, valor }) => (
            <div key={etiqueta}>
              <dt><PixelIcon name={icono} /> {etiqueta}</dt>
              <dd>{valor || 'Por confirmar'}</dd>
            </div>
          ))}
        </dl>
        {invitacionAbierta && <Respuesta token={token} />}
      </Ventana>

      <Ventana dialogRef={minijuegoRef} id="titulo-minijuego" icono="game" titulo="Minijuego">
        <p>Pronto vas a poder jugar desde tu celu o compu para descubrir la invitación.</p>
        <button className="boton boton-principal" type="button" onClick={abrirInvitacion}>
          <PixelIcon name="envelope" /> Omitir y ver invitación
        </button>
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
