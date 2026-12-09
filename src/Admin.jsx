import React, { useEffect, useRef, useState } from 'react'
import { invitacion } from './invitacion.js'
import { PixelIcon } from './PixelIcon.jsx'
import './admin.css'

const estados = {
  accepted: 'Aceptó',
  declined: 'Declinó',
  pending: 'Pendiente',
}

const etiquetasResumen = {
  accepted: 'Aceptaron',
  declined: 'Declinaron',
  pending: 'Pendientes',
}

const formatoFecha = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' })

async function solicitarAdmin(datos, signal) {
  const respuesta = await fetch('/api/admin', {
    method: datos ? 'POST' : 'GET',
    headers: datos ? { 'Content-Type': 'application/json' } : undefined,
    body: datos ? JSON.stringify(datos) : undefined,
    cache: 'no-store',
    signal,
  })

  if (respuesta.status === 204) return null

  const esJson = respuesta.headers.get('content-type')?.includes('application/json')
  const contenido = esJson ? await respuesta.json() : null
  if (!respuesta.ok || !esJson) {
    const mensaje = contenido?.error || 'No pudimos conectar con el panel. Probá de nuevo.'
    throw Object.assign(new Error(mensaje), { status: respuesta.status })
  }

  return contenido
}

function enlaceInvitacion(token) {
  const url = new URL('/', window.location.origin)
  url.searchParams.set('invitacion', token)
  return url.href
}

function FechaRespuesta({ fecha }) {
  if (!fecha) return null
  const instante = new Date(fecha)
  if (Number.isNaN(instante.getTime())) return null
  return <time dateTime={fecha}>{formatoFecha.format(instante)}</time>
}

export default function Admin() {
  const [vista, setVista] = useState('cargando')
  const [invitados, setInvitados] = useState([])
  const [clave, setClave] = useState('')
  const [nombre, setNombre] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [operacion, setOperacion] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [copiaManual, setCopiaManual] = useState(null)
  const campoCopia = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    solicitarAdmin(undefined, controller.signal)
      .then(({ guests }) => {
        setInvitados(guests)
        setVista('panel')
      })
      .catch((fallo) => {
        if (controller.signal.aborted) return
        setVista('ingreso')
        if (fallo.status !== 401) setError(fallo.message)
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (copiaManual) {
      campoCopia.current.focus()
      campoCopia.current.select()
    }
  }, [copiaManual])

  function cerrarPanel() {
    setVista('ingreso')
    setInvitados([])
    setNombre('')
    setFiltro('todos')
    setCopiaManual(null)
  }

  async function ejecutar(accion, datos, completar) {
    setOperacion(accion)
    setError('')
    setAviso('')

    try {
      await completar(await solicitarAdmin(datos))
    } catch (fallo) {
      if (fallo.status === 401 && accion !== 'ingresar') {
        cerrarPanel()
        setError('La sesión terminó. Volvé a ingresar al panel.')
      } else {
        setError(fallo.message)
      }
    } finally {
      setOperacion('')
    }
  }

  async function ingresar(evento) {
    evento.preventDefault()
    await ejecutar('ingresar', { action: 'login', password: clave }, async () => {
      setClave('')
      const { guests } = await solicitarAdmin()
      setInvitados(guests)
      setVista('panel')
    })
  }

  async function agregarInvitado(evento) {
    evento.preventDefault()
    const nombreLimpio = nombre.trim()
    if (!nombreLimpio) return

    await ejecutar('agregar', { action: 'create', name: nombreLimpio }, ({ guest }) => {
      setInvitados((actuales) => [...actuales, guest])
      setNombre('')
      setFiltro('todos')
      setAviso(`Agregaste a ${guest.name}. Ya podés copiar su enlace.`)
    })
  }

  async function copiar(invitado) {
    const enlace = enlaceInvitacion(invitado.token)
    setCopiaManual(null)
    setAviso('')

    try {
      await navigator.clipboard.writeText(enlace)
      setAviso(`Enlace de ${invitado.name} copiado.`)
    } catch {
      setCopiaManual({ nombre: invitado.name, enlace })
    }
  }

  const ocupado = Boolean(operacion)
  const conteos = { accepted: 0, declined: 0, pending: 0 }
  for (const invitado of invitados) conteos[invitado.status] += 1
  const invitadosVisibles = filtro === 'todos' ? invitados : invitados.filter((invitado) => invitado.status === filtro)

  return (
    <div className="pagina admin">
      <header className="cabecera">
        <a className="marca" href="/">
          <span className="marca-icono"><PixelIcon name="cat" /></span>
          <span>El cumple de {invitacion.nombre}</span>
        </a>
        {vista === 'panel' && (
          <button
            className="boton boton-secundario admin-boton-compacto"
            type="button"
            disabled={ocupado}
            onClick={() => ejecutar('salir', { action: 'logout' }, cerrarPanel)}
          >
            {operacion === 'salir' ? 'Cerrando…' : 'Cerrar sesión'}
          </button>
        )}
      </header>

      <main className="ventana">
        <div className="barra-ventana">
          <span><PixelIcon name="envelope" /> Administración</span>
          <div className="luces" aria-hidden="true"><i /><i /><i /></div>
        </div>

        <div className="admin-contenido">
          <h1>Panel de invitados</h1>

          {vista === 'cargando' && <p role="status">Verificando la sesión…</p>}

          {vista === 'ingreso' && (
            <form className="admin-formulario admin-ingreso" onSubmit={ingresar}>
              <label htmlFor="admin-clave">Contraseña del panel</label>
              <input
                id="admin-clave"
                type="password"
                autoComplete="current-password"
                value={clave}
                onChange={(evento) => setClave(evento.target.value)}
                required
              />
              <button className="boton boton-principal" type="submit" disabled={ocupado}>
                {ocupado ? 'Ingresando…' : 'Ingresar'}
              </button>
            </form>
          )}

          {error && <p className="admin-error" role="alert">{error}</p>}

          {vista === 'panel' && (
            <>
              <dl className="admin-resumen" aria-label="Resumen de respuestas">
                <div><dt>Invitaciones</dt><dd>{invitados.length}</dd></div>
                {Object.entries(etiquetasResumen).map(([estado, etiqueta]) => (
                  <div key={estado} className={`admin-${estado}`}>
                    <dt>{etiqueta}</dt><dd>{conteos[estado]}</dd>
                  </div>
                ))}
              </dl>

              <form className="admin-formulario admin-alta" onSubmit={agregarInvitado}>
                <label htmlFor="admin-nombre">Nombre del invitado</label>
                <input
                  id="admin-nombre"
                  value={nombre}
                  onChange={(evento) => setNombre(evento.target.value)}
                  maxLength={120}
                  required
                />
                <button className="boton boton-principal" type="submit" disabled={ocupado || !nombre.trim()}>
                  {operacion === 'agregar' ? 'Agregando…' : 'Agregar invitado'}
                </button>
              </form>

              <p className="admin-aviso" role="status">{aviso}</p>
              {copiaManual && (
                <div className="admin-formulario admin-copia">
                  <label htmlFor="admin-enlace">Copiá el enlace de {copiaManual.nombre}</label>
                  <input id="admin-enlace" ref={campoCopia} value={copiaManual.enlace} readOnly />
                </div>
              )}

              <section className="admin-listado" aria-labelledby="admin-lista-titulo">
                <div className="admin-listado-cabecera">
                  <h2 id="admin-lista-titulo">Invitados</h2>
                  <div className="admin-listado-acciones">
                    <label htmlFor="admin-filtro">Estado</label>
                    <select id="admin-filtro" value={filtro} onChange={(evento) => setFiltro(evento.target.value)}>
                      <option value="todos">Todos</option>
                      {Object.entries(estados).map(([estado, etiqueta]) => (
                        <option key={estado} value={estado}>{etiqueta}</option>
                      ))}
                    </select>
                    <button
                      className="boton boton-secundario admin-boton-compacto"
                      type="button"
                      disabled={ocupado}
                      onClick={() => ejecutar('actualizar', undefined, ({ guests }) => {
                        setInvitados(guests)
                        setAviso('Lista actualizada.')
                      })}
                    >
                      {operacion === 'actualizar' ? 'Actualizando…' : 'Actualizar'}
                    </button>
                  </div>
                </div>

                {invitadosVisibles.length ? (
                  <table className="admin-tabla">
                    <thead>
                      <tr><th scope="col">Nombre</th><th scope="col">Estado</th><th scope="col">Invitación</th></tr>
                    </thead>
                    <tbody>
                      {invitadosVisibles.map((invitado) => (
                        <tr key={invitado.token}>
                          <th scope="row">{invitado.name}</th>
                          <td>
                            <span className={`admin-estado admin-${invitado.status}`}>{estados[invitado.status]}</span>
                            <FechaRespuesta fecha={invitado.updatedAt} />
                          </td>
                          <td>
                            <button
                              className="boton boton-secundario admin-boton-compacto"
                              type="button"
                              aria-label={`Copiar enlace de ${invitado.name}`}
                              disabled={ocupado}
                              onClick={() => copiar(invitado)}
                            >
                              Copiar enlace
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>{invitados.length ? 'No hay invitados con ese estado.' : 'Todavía no agregaste invitados.'}</p>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
