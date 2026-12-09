import React, { useEffect, useState } from 'react'

const opciones = [
  { estado: 'accepted', etiqueta: 'Voy', clase: 'boton-principal' },
  { estado: 'declined', etiqueta: 'No puedo ir', clase: 'boton-secundario' },
]

const leyendas = {
  accepted: 'Tu respuesta guardada es «Voy».',
  declined: 'Tu respuesta guardada es «No puedo ir».',
}

async function leerRespuesta(url, opciones) {
  const respuesta = await fetch(url, opciones)
  const datos = await respuesta.json().catch(() => null)
  if (!respuesta.ok || !datos?.guest) {
    throw new Error(datos?.error || 'Hubo un problema al conectar. Probá de nuevo.')
  }
  return datos.guest
}

export default function Respuesta({ token }) {
  const [invitado, setInvitado] = useState(null)
  const [cargando, setCargando] = useState(Boolean(token))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    if (!token) return
    const controlador = new AbortController()

    leerRespuesta(`/api/rsvp?token=${encodeURIComponent(token)}`, { signal: controlador.signal })
      .then(setInvitado)
      .catch((error) => {
        if (!controlador.signal.aborted) setError(error.message)
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false)
      })

    return () => controlador.abort()
  }, [token, intento])

  function reintentar() {
    setError('')
    setCargando(true)
    setIntento((intento) => intento + 1)
  }

  async function guardar(estado) {
    setGuardando(true)
    setError('')

    try {
      const actualizado = await leerRespuesta('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, status: estado }),
      })
      setInvitado(actualizado)
    } catch (error) {
      setError(error.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="respuesta-invitacion" aria-labelledby="titulo-respuesta">
      <h3 id="titulo-respuesta">¿Venís a la fiesta?</h3>
      {!token && <p>Para responder, abrí el enlace personal que te enviaron.</p>}
      {cargando && <p role="status">Buscando tu invitación…</p>}
      {invitado && (
        <>
          <p>Invitación para <strong>{invitado.name}</strong></p>
          <div className="acciones-respuesta">
            {opciones.map(({ estado, etiqueta, clase }) => (
              <button
                key={estado}
                className={`boton ${clase}`}
                type="button"
                disabled={guardando || invitado.status === estado}
                onClick={() => guardar(estado)}
              >
                {etiqueta}
              </button>
            ))}
          </div>
          <div role="status">
            {(guardando || leyendas[invitado.status]) && (
              <p>{guardando ? 'Guardando tu respuesta…' : leyendas[invitado.status]}</p>
            )}
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {error && !invitado && (
        <button className="boton boton-secundario" type="button" onClick={reintentar}>
          Volver a intentar
        </button>
      )}
    </section>
  )
}
