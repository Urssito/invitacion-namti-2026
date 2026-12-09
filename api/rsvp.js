import { guestResponse, saveGuestResponse } from '../server/guest-sheet.js'
import { errorResponse, json, methodNotAllowed, readJson } from '../server/http.js'

export default {
  async fetch(request) {
    try {
      if (request.method === 'GET') {
        const token = new URL(request.url).searchParams.get('token')
        return json({ guest: await guestResponse(token) })
      }
      if (request.method === 'POST') {
        const { token, status, avatarId } = await readJson(request)
        return json({ guest: await saveGuestResponse(token, status, avatarId) })
      }

      return methodNotAllowed()
    } catch (error) {
      return errorResponse(error)
    }
  },
}
