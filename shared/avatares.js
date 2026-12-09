export const personajes = [
  { id: 'hello-kitty', nombre: 'Hello Kitty' },
  { id: 'my-melody', nombre: 'My Melody' },
  { id: 'kuromi', nombre: 'Kuromi' },
  { id: 'cinnamoroll', nombre: 'Cinnamoroll' },
  { id: 'pompompurin', nombre: 'Pompompurin' },
  { id: 'gato-atigrado', nombre: 'Gatito atigrado' },
]

const avataresAdicionales = [
  // Cada archivo se guarda en public/avatares/.
  { id: 'desepeinao', nombre: 'Desepeinao', archivo: 'desepeinao.png' },
  { id: 'foto-carnet', nombre: 'Foto carnet', archivo: 'foto-carnet.png' },
  { id: 'ke', nombre: 'Ke', archivo: 'ke.png' },
  { id: 'michi-chikito', nombre: 'Michi chikito', archivo: 'michi-chikito.png' },
  { id: 'michi-formal', nombre: 'Michi formal', archivo: 'michi-formal.png' },
  { id: 'michi-formal2', nombre: 'Michi formal 2', archivo: 'michi-formal2.png' },
  { id: 'michi-loco', nombre: 'Michi loco', archivo: 'michi-loco.png' },
  { id: 'noajo', nombre: 'Noajo', archivo: 'noajo.png' },
  { id: 'pichicho-felis', nombre: 'Pichicho felis', archivo: 'pichicho-felis.png' },
  { id: 'pichicho-que', nombre: 'Pichicho qué', archivo: 'pichicho-que.png' },
  { id: 'wewencha', nombre: 'Wewencha', archivo: 'wewencha.png' },
]

export const avatares = [...personajes, ...avataresAdicionales]
