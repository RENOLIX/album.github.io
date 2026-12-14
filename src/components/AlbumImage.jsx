import { usePhoto } from '../lib/photos.js'

/** Photo d'un album : petite (vignettes, rayons) ou grande (fiche produit). `photo` : une autre photo de la galerie. */
export default function AlbumImage({ album, photo, large = false, ...rest }) {
  const p = photo || album.image
  const src = usePhoto(large ? p.src : p.srcSm)
  if (!src) return <span className={`img-wait ${rest.className || ''}`.trim()} aria-hidden="true" />
  return <img src={src} width={p.w} height={p.h} alt="" draggable="false" {...rest} />
}
