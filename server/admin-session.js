import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { RequestError } from './http.js'

const sessionDuration = 8 * 60 * 60

function credentials() {
  const password = process.env.ADMIN_PASSWORD
  const secret = process.env.ADMIN_SESSION_SECRET

  if (!password || password.length < 16) {
    throw new Error('Configurá ADMIN_PASSWORD con al menos 16 caracteres.')
  }
  if (!secret || secret.length < 32) {
    throw new Error('Configurá ADMIN_SESSION_SECRET con al menos 32 caracteres.')
  }

  return { password, secret }
}

function digest(value) {
  return createHash('sha256').update(value).digest()
}

function sign(value, { password, secret }) {
  return createHmac('sha256', secret).update(digest(password)).update(value).digest('base64url')
}

function sessionCookie(request, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:'
  const name = secure ? '__Secure-namti-admin' : 'namti-admin'
  const cookie = `${name}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`
  return secure ? `${cookie}; Secure` : cookie
}

export function login(request, suppliedPassword) {
  const config = credentials()
  if (typeof suppliedPassword !== 'string' || !timingSafeEqual(digest(suppliedPassword), digest(config.password))) {
    throw new RequestError(401, 'La contraseña es incorrecta.')
  }

  const expires = Math.floor(Date.now() / 1000) + sessionDuration
  const session = `${expires}.${randomBytes(18).toString('base64url')}`
  return sessionCookie(request, `${session}.${sign(session, config)}`, sessionDuration)
}

export function logout(request) {
  return sessionCookie(request, '', 0)
}

export function requireAdmin(request) {
  const name = new URL(request.url).protocol === 'https:' ? '__Secure-namti-admin' : 'namti-admin'
  const cookie = request.headers.get('cookie')?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)
  const match = cookie?.match(/^(\d{10})\.([\w-]{24})\.([\w-]{43})$/)

  if (match) {
    const [, expires, nonce, signature] = match
    const now = Math.floor(Date.now() / 1000)
    const expectedSignature = sign(`${expires}.${nonce}`, credentials())

    if (Number(expires) > now && timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return
    }
  }

  throw new RequestError(401, 'Ingresá al panel para continuar.')
}
