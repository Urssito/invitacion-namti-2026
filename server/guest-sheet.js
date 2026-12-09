import { createSign, randomBytes } from 'node:crypto'
import { RequestError } from './http.js'

const columns = ['Nombre', 'Código', 'Estado', 'Actualizado']
const guestStatuses = new Set(['pending', 'accepted', 'declined'])
const tokenPattern = /^[A-Za-z0-9_-]{32}$/
const tokenEndpoint = 'https://oauth2.googleapis.com/token'
let cachedToken
let tokenRequest

async function getGoogleToken() {
  let serviceAccount
  try {
    serviceAccount = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON ?? '')
  } catch {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON debe contener el JSON de la cuenta de servicio.')
  }

  if (serviceAccount?.type !== 'service_account' || typeof serviceAccount.client_email !== 'string'
    || typeof serviceAccount.private_key !== 'string') {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON no contiene una cuenta de servicio válida.')
  }

  const issuedAt = Math.floor(Date.now() / 1000)
  const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url')
  const header = encode({ alg: 'RS256', typ: 'JWT' })
  const payload = encode({
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: tokenEndpoint,
    iat: issuedAt,
    exp: issuedAt + 3600,
  })
  const unsigned = `${header}.${payload}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(serviceAccount.private_key, 'base64url')
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(6000),
  })

  if (!response.ok) {
    throw new Error(`Google OAuth devolvió HTTP ${response.status}. Revisá la clave de la cuenta de servicio.`)
  }

  const data = await response.json()
  if (typeof data.access_token !== 'string' || !Number.isFinite(data.expires_in)) {
    throw new Error('Google OAuth no devolvió un token válido.')
  }

  cachedToken = { value: data.access_token, expiresAt: issuedAt + data.expires_in - 60 }
  return cachedToken.value
}

function googleToken() {
  if (cachedToken && cachedToken.expiresAt > Math.floor(Date.now() / 1000)) {
    return cachedToken.value
  }

  tokenRequest ??= getGoogleToken().finally(() => { tokenRequest = undefined })
  return tokenRequest
}

async function sheetsValues(range, method = 'GET', values) {
  const id = process.env.GOOGLE_SHEETS_ID
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
    throw new Error('Configurá GOOGLE_SHEETS_ID con el identificador de la hoja de cálculo.')
  }

  const tab = process.env.GOOGLE_SHEETS_TAB?.trim() || 'Invitados'
  const escapedRange = encodeURIComponent(`'${tab.replaceAll("'", "''")}'!${range}`)
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${escapedRange}`
  const parameters = {
    GET: '?valueRenderOption=UNFORMATTED_VALUE&fields=values',
    PUT: '?valueInputOption=RAW',
    POST: ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',
  }
  const response = await fetch(`${base}${parameters[method]}`, {
    method,
    headers: {
      Authorization: `Bearer ${await googleToken()}`,
      'Content-Type': 'application/json',
    },
    body: values === undefined ? undefined : JSON.stringify({ values }),
    signal: AbortSignal.timeout(6000),
  })

  if (!response.ok) {
    if (response.status === 401) cachedToken = undefined
    throw new Error(`Google Sheets devolvió HTTP ${response.status}. Revisá el acceso y la pestaña de invitados.`)
  }

  return response.json()
}

async function guestRows() {
  const { values = [] } = await sheetsValues('A1:D')
  const [header = [], ...rows] = values

  if (!columns.every((column, index) => header[index] === column)) {
    throw new Error('La primera fila de la pestaña de invitados debe ser: Nombre, Código, Estado, Actualizado.')
  }

  return rows.flatMap((cells, index) => {
    const values = cells.map((cell) => typeof cell === 'string' ? cell.trim() : cell)
    const [name, token, storedStatus, updatedAt = ''] = values
    const status = storedStatus == null || storedStatus === '' ? 'pending' : storedStatus

    if ([name, token, updatedAt].every((cell) => cell == null || cell === '') && status === 'pending') return []

    if (typeof name !== 'string' || !name || typeof token !== 'string'
      || !tokenPattern.test(token) || !guestStatuses.has(status)) {
      throw new Error(`La fila ${index + 2} de la pestaña de invitados contiene datos inválidos.`)
    }

    return [{ row: index + 2, guest: { name, token, status, updatedAt } }]
  })
}

export async function listGuests() {
  const rows = await guestRows()
  return rows.map(({ guest }) => guest)
}

export async function createGuest(input) {
  const name = typeof input === 'string' ? input.trim() : ''
  if (!name || name.length > 120 || /[\u0000-\u001f\u007f]/u.test(name)) {
    throw new RequestError(400, 'Ingresá un nombre de hasta 120 caracteres, en una sola línea.')
  }

  await guestRows()
  const guest = { name, token: randomBytes(24).toString('base64url'), status: 'pending', updatedAt: '' }
  await sheetsValues('A1:D', 'POST', [[guest.name, guest.token, guest.status, guest.updatedAt]])
  return guest
}

async function findGuest(token) {
  if (typeof token === 'string' && tokenPattern.test(token)) {
    const rows = await guestRows()
    const matches = rows.filter(({ guest }) => guest.token === token)
    if (matches.length === 1) return matches[0]
    if (matches.length > 1) throw new Error('La pestaña de invitados contiene códigos duplicados.')
  }

  throw new RequestError(404, 'No encontramos la invitación. Revisá que el enlace esté completo.')
}

export async function guestResponse(token) {
  const { guest: { name, status } } = await findGuest(token)
  return { name, status }
}

export async function saveGuestResponse(token, status) {
  if (status !== 'accepted' && status !== 'declined') {
    throw new RequestError(400, 'Elegí si vas a poder venir.')
  }

  const { row, guest } = await findGuest(token)
  const updatedAt = new Date().toISOString()
  await sheetsValues(`C${row}:D${row}`, 'PUT', [[status, updatedAt]])
  return { name: guest.name, status }
}
