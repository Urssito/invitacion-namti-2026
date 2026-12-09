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
]

export const avatares = [...personajes, ...avataresAdicionales]
