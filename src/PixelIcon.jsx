import React from 'react'

const icons = {
  cat: ['1000001', '1100011', '1111111', '1011101', '1111111', '0111110'],
  heart: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'],
  sparkle: ['0001000', '0001000', '0011100', '1111111', '0011100', '0001000', '0001000'],
  envelope: ['1111111', '1100011', '1010101', '1001001', '1000001', '1111111'],
  game: ['001111100', '011111110', '110110111', '100011101', '110111111', '111000111', '010000010'],
  calendar: ['0100010', '1111111', '1000001', '1111111', '1010101', '1000001', '1111111'],
  clock: ['0011100', '0100010', '1001001', '1001101', '1000001', '0100010', '0011100'],
  pin: ['0011100', '0111110', '1100011', '1100011', '0111110', '0011100', '0001000'],
  close: ['10001', '01010', '00100', '01010', '10001'],
}

export function PixelIcon({ name, className = '' }) {
  const rows = icons[name]
  const pixels = rows.flatMap((row, y) =>
    [...row].flatMap((pixel, x) =>
      pixel === '1' ? `calc(${x} * var(--unit)) calc(${y} * var(--unit)) currentColor` : [],
    ),
  )

  return (
    <span
      className={`pixel-icon ${className}`}
      style={{ '--columns': rows[0].length, '--rows': rows.length, '--pixels': pixels.join(',') }}
      aria-hidden="true"
    />
  )
}
