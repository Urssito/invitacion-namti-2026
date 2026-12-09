import { listPandilla } from '../server/guest-sheet.js'
import { errorResponse, json, methodNotAllowed } from '../server/http.js'

export default {
  async fetch(request) {
    if (request.method !== 'GET') return methodNotAllowed('GET')

    try {
      return json({ guests: await listPandilla() })
    } catch (error) {
      return errorResponse(error)
    }
  },
}
