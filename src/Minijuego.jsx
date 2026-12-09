import React, { useEffect, useRef, useState } from 'react'
import { PixelIcon } from './PixelIcon.jsx'
import living from './assets/living-anabela.webp'
import almohadon from './assets/escondite-almohadon.webp'
import caja from './assets/escondite-caja.webp'
import canasto from './assets/escondite-canasto.webp'
import anabela from './assets/gato-atigrado.png'
import './minijuego.css'

const escondites = [
  { id: 'almohadon', objeto: 'el almohadón', lugar: 'del almohadón', imagen: almohadon },
  { id: 'caja', objeto: 'la caja', lugar: 'de la caja', imagen: caja },
  { id: 'canasto', objeto: 'el canasto', lugar: 'del canasto', imagen: canasto },
]

export default function Minijuego({ abrirInvitacion, recuperarInvitacion }) {
  const [secreto] = useState(() => escondites[Math.floor(Math.random() * escondites.length)])
  const [revisados, setRevisados] = useState([])
  const botonInvitacion = useRef(null)
  const sobre = useRef(null)
  const ultimo = revisados.at(-1)
  const encontrado = ultimo === secreto

  useEffect(() => {
    if (!encontrado) return

    botonInvitacion.current.focus({ preventScroll: true })
    const apertura = window.setTimeout(() => recuperarInvitacion(sobre.current), 1100)
    return () => window.clearTimeout(apertura)
  }, [encontrado, recuperarInvitacion])

  function levantar(escondite) {
    if (encontrado || revisados.includes(escondite)) return
    setRevisados([...revisados, escondite])
  }

  return (
    <div className="busqueda">
      <p className="busqueda-pista" id="instrucciones-busqueda" role="status">
        {encontrado
          ? '¡Encontraste a Anabela con el sobre!'
          : ultimo
            ? `La Anabela no está debajo ${ultimo.lugar}. Buscá en otro lugar.`
            : '¡La Anabela se robó la invitación! Levantá los objetos para encontrarla.'}
      </p>

      <div className="busqueda-escena" role="group" aria-label="Living de Anabela" aria-describedby="instrucciones-busqueda">
        <img className="busqueda-fondo" src={living} alt="" draggable="false" />
        {escondites.map((escondite) => {
          const { id, objeto, imagen } = escondite
          const revisado = revisados.includes(escondite)
          const ocultaAnabela = encontrado && secreto === escondite

          return (
            <button
              key={id}
              className={`busqueda-escondite busqueda-${id}`}
              type="button"
              aria-label={revisado ? `${objeto}, ${ocultaAnabela ? 'acá está Anabela' : 'ya revisado'}` : `Levantar ${objeto}`}
              aria-disabled={revisado || encontrado}
              disabled={encontrado}
              data-levantado={revisado}
              onClick={() => levantar(escondite)}
            >
              <span className="busqueda-sombra" aria-hidden="true" />
              {ocultaAnabela && (
                <span className="busqueda-anabela" aria-hidden="true">
                  <img src={anabela} alt="" draggable="false" />
                  <span ref={sobre} className="sobre-carta busqueda-sobre" />
                </span>
              )}
              <img className="busqueda-objeto" src={imagen} alt="" draggable="false" />
            </button>
          )
        })}
      </div>

      <button
        ref={botonInvitacion}
        className={`boton ${encontrado ? 'boton-principal' : 'boton-secundario'}`}
        type="button"
        onClick={encontrado ? () => recuperarInvitacion(sobre.current) : abrirInvitacion}
      >
        <PixelIcon name="envelope" /> {encontrado ? 'Abrir invitación' : 'Omitir y ver invitación'}
      </button>
    </div>
  )
}
