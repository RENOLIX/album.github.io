import { usePhoto } from '../lib/photos.js'

// Photo d'album dans le panel : chemin du site (« albums/… ») ou photo téléversée (« m:… »).
const resolve = (p) => (!p ? '' : p.startsWith('m:') || /^(https?:|data:|\/)/.test(p) ? p : import.meta.env.BASE_URL + p)

export default function Thumb({ path, alt = '' }) {
  const src = usePhoto(resolve(path))
  return src ? <img src={src} alt={alt} loading="lazy" decoding="async" draggable="false" /> : <span className="photo-wait" aria-hidden="true" />
}
