import React from 'react'
import { avatares } from '../shared/avatares.js'
import kitty from './assets/hello-kitty.png'
import melody from './assets/my-melody.png'
import kuromi from './assets/kuromi.png'
import cinnamoroll from './assets/cinnamoroll.png'
import pompompurin from './assets/pompompurin.png'
import atigrado from './assets/gato-atigrado.png'

const imagenesPersonajes = {
  'hello-kitty': kitty,
  'my-melody': melody,
  kuromi,
  cinnamoroll,
  pompompurin,
  'gato-atigrado': atigrado,
}

export const avataresPorId = new Map(avatares.map((avatar) => [avatar.id, avatar]))

export function Retrato({ avatar }) {
  const imagen = avatar.archivo
    ? `${import.meta.env.BASE_URL}avatares/${encodeURIComponent(avatar.archivo)}`
    : imagenesPersonajes[avatar.id]

  return (
    <span className="retrato">
      <img
        className={avatar.archivo ? undefined : 'imagen-pixel'}
        src={imagen}
        alt=""
        width="52"
        height="52"
      />
    </span>
  )
}
