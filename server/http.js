export class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

export function methodNotAllowed(allow = 'GET, POST') {
  return json({ error: 'Método no permitido.' }, 405, { Allow: allow })
}

export function errorResponse(error) {
  if (error instanceof RequestError) {
    return json({ error: error.message }, error.status)
  }

  console.error('Error en la API de invitaciones', error)
  return json({ error: 'No se pudo completar la operación. Probá de nuevo en unos minutos.' }, 500)
}

export async function readJson(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    throw new RequestError(403, 'Origen no permitido.')
  }

  const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (contentType !== 'application/json') {
    throw new RequestError(415, 'Se esperaba una solicitud en formato JSON.')
  }

  const body = await request.text()
  if (body.length > 4096) {
    throw new RequestError(413, 'La solicitud es demasiado grande.')
  }

  let data
  try {
    data = JSON.parse(body)
  } catch {
    throw new RequestError(400, 'La solicitud no contiene JSON válido.')
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new RequestError(400, 'Se esperaba un objeto JSON.')
  }

  return data
}
