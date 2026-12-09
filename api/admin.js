import { login, logout, requireAdmin } from '../server/admin-session.js'
import { createGuest, listGuests } from '../server/guest-sheet.js'
import { errorResponse, json, methodNotAllowed, readJson, RequestError } from '../server/http.js'

export default {
  async fetch(request) {
    try {
      if (request.method === 'GET') {
        requireAdmin(request)
        return json({ guests: await listGuests() })
      }
      if (request.method !== 'POST') return methodNotAllowed()

      const { action, name, password } = await readJson(request)
      if (action === 'login') {
        return json({ ok: true }, 200, { 'Set-Cookie': login(request, password) })
      }
      if (action === 'logout') {
        return json({ ok: true }, 200, { 'Set-Cookie': logout(request) })
      }

      requireAdmin(request)
      if (action === 'create') return json({ guest: await createGuest(name) }, 201)

      throw new RequestError(400, 'Acción no válida.')
    } catch (error) {
      return errorResponse(error)
    }
  },
}
