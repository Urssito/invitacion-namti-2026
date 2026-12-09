import React, { useEffect, useState } from 'react'

import { avatares } from '../shared/avatares.js'
import { avataresPorId, Retrato } from './Avatar.jsx'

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

export default function Respuesta({ token, alGuardar }) {
  const [invitado, setInvitado] = useState(null)
  const [cargando, setCargando] = useState(Boolean(token))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [intento, setIntento] = useState(0)
  const [eligiendoAvatar, setEligiendoAvatar] = useState(false)
  const [avatarId, setAvatarId] = useState('')
  const confirmado = invitado?.status === 'accepted'
  const avatarGuardado = confirmado ? avataresPorId.get(invitado.avatarId) : undefined
  const puedeGuardarAvatar = !guardando && avatarId && avatarId !== avatarGuardado?.id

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

  function alternarSelector() {
    setAvatarId(avatarGuardado?.id ?? '')
    setEligiendoAvatar(!eligiendoAvatar)
    setError('')
  }

  async function guardar(estado, avatar) {
    setGuardando(true)
    setError('')

    try {
      const actualizado = await leerRespuesta('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, status: estado, avatarId: avatar }),
      })
      setInvitado(actualizado)
      setEligiendoAvatar(false)
      alGuardar()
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
            <button
              className="boton boton-principal"
              type="button"
              disabled={guardando}
              aria-expanded={eligiendoAvatar}
              aria-controls={eligiendoAvatar ? 'selector-avatar' : undefined}
              onClick={alternarSelector}
            >
              {confirmado ? (avatarGuardado ? 'Cambiar avatar' : 'Elegir avatar') : 'Voy'}
            </button>
            <button
              className="boton boton-secundario"
              type="button"
              disabled={guardando || invitado.status === 'declined'}
              onClick={() => guardar('declined')}
            >
              No puedo ir
            </button>
          </div>
          {eligiendoAvatar && (
            <form
              id="selector-avatar"
              onSubmit={(event) => {
                event.preventDefault()
                if (puedeGuardarAvatar) guardar('accepted', avatarId)
              }}
            >
              <fieldset className="selector-avatar" disabled={guardando} aria-describedby="visibilidad-avatar">
                <legend>Elegí tu avatar</legend>
                <p id="visibilidad-avatar">Tu primer nombre y tu avatar aparecerán en La pandilla.</p>
                <div className="opciones-avatar">
                  {avatares.map((avatar) => (
                    <label key={avatar.id} className="opcion-avatar">
                      <input
                        type="radio"
                        name="avatar"
                        value={avatar.id}
                        checked={avatarId === avatar.id}
                        onChange={() => setAvatarId(avatar.id)}
                      />
                      <span className="tarjeta-avatar">
                        <Retrato avatar={avatar} />
                        <span>{avatar.nombre}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="acciones-respuesta">
                <button className="boton boton-principal" type="submit" disabled={!puedeGuardarAvatar}>
                  {confirmado ? 'Guardar avatar' : 'Confirmar asistencia'}
                </button>
                {!confirmado && (
                  <button
                    className="boton boton-secundario"
                    type="button"
                    disabled={guardando}
                    onClick={() => guardar('accepted')}
                  >
                    Confirmar sin avatar
                  </button>
                )}
              </div>
            </form>
          )}
          <div role="status">
            {(guardando || leyendas[invitado.status]) && (
              <p>{guardando ? 'Guardando tu respuesta…' : leyendas[invitado.status]}</p>
            )}
            {!guardando && avatarGuardado && <p>Tu avatar en La pandilla es <strong>{avatarGuardado.nombre}</strong>.</p>}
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
