const gradients = [
  'linear-gradient(135deg, #7c2d12 0%, #d97706 100%)',
  'linear-gradient(135deg, #1e3a2f 0%, #15803d 100%)',
  'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #7f1d1d 0%, #be123c 100%)',
  'linear-gradient(135deg, #0c4a6e 0%, #0891b2 100%)',
  'linear-gradient(135deg, #78350f 0%, #b45309 100%)',
  'linear-gradient(135deg, #581c1f 0%, #9a1c2e 100%)',
  'linear-gradient(135deg, #14532d 0%, #65a30d 100%)',
  'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)',
  'linear-gradient(135deg, #451a03 0%, #c2410c 100%)',
]

function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function getGradientForSeed(seed: string): string {
  return gradients[hashString(seed) % gradients.length]
}
