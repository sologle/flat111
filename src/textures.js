import * as T from 'three'

// Текстуры упакованы в HTML при сборке, поэтому file:// работает без сервера.
export async function loadTextures() {
  const loader = new T.TextureLoader()
  const entries = await Promise.all(
    Object.entries(BUNDLED_MAPS).map(async ([name, uri]) => {
      const t = await loader.loadAsync(uri)
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 4
      return [name, { value: t }]
    }),
  )
  return Object.fromEntries(entries)
}
