import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORY_LIST, cartonInfo } from '../data/albums.js'
import { deletePhoto, deleteProduct, reorderProducts, replaceCatalog, saveProduct, seedCatalog, uploadPhoto, useCollection } from './data.js'
import { Btn, ConfirmBtn, Empty, Field, IconBtn, PageHead, SearchBox, Select, Sheet, useToast } from './kit.jsx'
import { Icon } from './icons.jsx'
import { useSession } from './session.jsx'
import Thumb from './Thumb.jsx'

const MAX_PHOTOS = 8

/** Photos d'un album : la principale (image) puis la galerie. */
const photosOf = (p) => [
  ...(p?.image ? [{ image: p.image, imageSm: p.imageSm || p.image, w: p.w || 0, h: p.h || 0 }] : []),
  ...(Array.isArray(p?.gallery) ? p.gallery.filter((g) => g?.image) : []),
]

const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.name).localeCompare(String(b.name))

export default function Products() {
  const { items, loading, error } = useCollection('products')
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [state, setState] = useState('')
  const [seeding, setSeeding] = useState(false)
  const toast = useToast()
  const editing = params.get('p')
  const open = (id) => setParams(id ? { p: id } : {})

  const products = useMemo(() => [...items].sort(byOrder), [items])
  const categories = useMemo(() => [...new Set([...CATEGORY_LIST, ...products.map((p) => p.category).filter(Boolean)])], [products])

  const list = products.filter((p) => {
    if (cat && p.category !== cat) return false
    if (state === 'online' && p.visible === false) return false
    if (state === 'offline' && p.visible !== false) return false
    if (state === 'out' && !p.soldOut) return false
    if (state === 'trend' && !p.trend) return false
    if (q) {
      const hay = `${p.name} ${p.tagline} ${p.description} ${p.category}`.toLowerCase()
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false
    }
    return true
  })
  const filtered = q || cat || state

  const seed = async () => {
    setSeeding(true)
    try {
      await seedCatalog()
      toast('Les albums du site sont dans le catalogue : vous pouvez les modifier.')
    } catch {
      toast('Import impossible. Vérifiez la connexion et réessayez.', 'error')
    } finally {
      setSeeding(false)
    }
  }

  const replace = async () => {
    setSeeding(true)
    try {
      await replaceCatalog()
      toast('Catalogue remplacé par les albums du site.')
    } catch {
      toast('Remplacement impossible. Vérifiez la connexion et réessayez.', 'error')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="apage">
      <PageHead title="Albums" sub={loading ? 'Chargement…' : `${products.length} album${products.length > 1 ? 's' : ''} au catalogue · ${products.filter((p) => p.visible !== false).length} en ligne`}>
        {products.length > 0 && (
          <ConfirmBtn icon="layers" onConfirm={replace} busy={seeding} confirmLabel="Oui, remplacer tout le catalogue">
            Remplacer par les albums du site
          </ConfirmBtn>
        )}
        <Btn icon="plus" onClick={() => open('nouveau')}>Ajouter un album</Btn>
      </PageHead>

      <div className="afilters">
        <SearchBox value={q} onChange={setQ} placeholder="Rechercher un album…" />
        <Select value={cat} onChange={setCat} label="Catégorie">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={state} onChange={setState} label="État">
          <option value="">Tous les états</option>
          <option value="online">En ligne</option>
          <option value="offline">Masqués</option>
          <option value="out">Épuisés</option>
          <option value="trend">Dans « Les tendances »</option>
        </Select>
      </div>

      {error ? (
        <Empty icon="alert" title="Impossible de lire le catalogue">Vérifiez la connexion internet, puis rechargez la page.</Empty>
      ) : loading ? (
        <div className="avitrine" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="apiece apiece--skel"><span className="askel askel--photo" /><span className="askel askel--line" /><span className="askel askel--short" /></div>)}
        </div>
      ) : list.length === 0 ? (
        filtered
          ? <Empty icon="search" title="Aucun album ne correspond" action={<Btn variant="line" onClick={() => { setQ(''); setCat(''); setState('') }}>Effacer les filtres</Btn>}>Essayez une autre recherche ou un autre filtre.</Empty>
          : (
            <Empty icon="package" title="Le catalogue est vide"
              action={(
                <div className="aempty__acts">
                  <Btn icon="check" busy={seeding} onClick={seed}>Importer les albums du site</Btn>
                  <Btn variant="line" icon="plus" onClick={() => open('nouveau')}>Ajouter un album</Btn>
                </div>
              )}>
              Importez les albums déjà affichés sur le site pour pouvoir changer leurs prix, photos et textes.
            </Empty>
          )
      ) : (
        <ul className="avitrine">
          {list.map((p) => (
            <li key={p.id}>
              <button type="button" className={`apiece${p.visible === false ? ' is-off' : ''}`} onClick={() => open(p.id)}>
                <span className="apiece__photo">
                  <Thumb path={p.imageSm || p.image} />
                  <span className="apiece__tags">
                    {p.visible === false && <span className="apill apill--paper">Masqué</span>}
                    {p.soldOut && <span className="apill apill--brick">Épuisé</span>}
                    {p.trend && <span className="apill apill--amber">Tendance</span>}
                  </span>
                </span>
                <span className="apiece__meta">
                  <small>{p.category || 'Sans catégorie'}</small>
                  <b>{p.name}</b>
                  <span className="apiece__line">
                    <span>{cartonInfo(p)}</span>
                    <span className="apiece__stock">Modifier</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ProductEditor
          key={editing}
          productId={editing === 'nouveau' ? null : editing}
          product={editing === 'nouveau' ? null : products.find((p) => p.id === editing)}
          loading={loading}
          products={products}
          categories={categories}
          onClose={() => open(null)}
        />
      )}
    </div>
  )
}

const blank = (n) => ({
  name: '', tagline: '', description: '', specs: '', perCarton: '', category: CATEGORY_LIST[0],
  visible: true, soldOut: false, trend: false, photos: [], position: n + 1,
})
const toForm = (p, i) => ({
  name: p.name || '', tagline: p.tagline || '', description: p.description || '',
  specs: (p.specs || []).join('\n'), perCarton: p.perCarton ? String(p.perCarton) : '', category: p.category || CATEGORY_LIST[0],
  visible: p.visible !== false, soldOut: Boolean(p.soldOut), trend: Boolean(p.trend),
  photos: photosOf(p), position: i + 1,
})

function ProductEditor({ productId, product, loading, products, categories, onClose }) {
  const { me } = useSession()
  const toast = useToast()
  const index = productId ? products.findIndex((p) => p.id === productId) : -1
  const [f, setF] = useState(() => (product ? toForm(product, index) : blank(products.length)))
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState('')
  const [dirty, setDirty] = useState(false)
  const uploaded = useRef([]) // photos envoyées pendant cette édition (supprimées si on annule)
  const fileRef = useRef(null)

  useEffect(() => {
    if (product && !dirty) setF(toForm(product, index))
  }, [product]) // eslint-disable-line react-hooks/exhaustive-deps

  if (productId && !product) {
    return (
      <Sheet open title="Album" onClose={onClose}>
        {loading ? <p className="afield__hint">Chargement…</p> : <Empty icon="package" title="Album introuvable">Il a peut-être été supprimé.</Empty>}
      </Sheet>
    )
  }

  const set = (k, v) => {
    setF((x) => ({ ...x, [k]: v }))
    setDirty(true)
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  // Plusieurs photos d'un coup : envoyées une par une, ajoutées à la suite.
  const pick = async (fileList) => {
    const files = [...(fileList || [])].slice(0, MAX_PHOTOS - f.photos.length)
    if (!files.length) return
    setBusy('photo')
    let failed = 0
    let reason = ''
    for (const file of files) {
      try {
        const { id, w, h } = await uploadPhoto(file, me?.uid)
        uploaded.current.push(id)
        setF((x) => ({ ...x, photos: [...x.photos, { image: id, imageSm: id, w, h }].slice(0, MAX_PHOTOS) }))
        setDirty(true)
        setErrors((e) => ({ ...e, image: undefined }))
      } catch (err) {
        failed += 1
        reason = err?.message || reason
      }
    }
    if (failed) {
      toast(reason === 'too-big' ? 'Une photo est trop lourde, même compressée. Essayez-en une autre.'
        : reason === 'not-image' ? 'Un des fichiers n’est pas une photo.'
          : `${failed} photo${failed > 1 ? 's' : ''} non envoyée${failed > 1 ? 's' : ''}. Vérifiez la connexion et réessayez.`, 'error')
    }
    setBusy('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const movePhoto = (i, dir) => {
    setF((x) => {
      const list = [...x.photos]
      const j = i + dir
      if (j < 0 || j >= list.length) return x
      ;[list[i], list[j]] = [list[j], list[i]]
      return { ...x, photos: list }
    })
    setDirty(true)
  }
  const dropPhoto = (i) => {
    setF((x) => ({ ...x, photos: x.photos.filter((_, k) => k !== i) }))
    setDirty(true)
  }

  const close = () => {
    // Photos envoyées mais pas gardées : on les efface pour ne pas encombrer la base.
    const kept = new Set(photosOf(product).map((ph) => ph.image))
    uploaded.current.filter((id) => !kept.has(id)).forEach((id) => deletePhoto(id))
    onClose()
  }

  const save = async (e) => {
    e?.preventDefault()
    const er = {}
    if (f.name.trim().length < 2) er.name = 'Indiquez le nom de l’album.'
    const perCarton = Math.round(Number(f.perCarton))
    if (!Number.isFinite(perCarton) || perCarton <= 0) er.perCarton = 'Indiquez combien d’albums il y a dans un carton (ex. 24).'
    if (!f.photos.length) er.image = 'Ajoutez au moins une photo de l’album.'
    setErrors(er)
    if (Object.keys(er).length) return
    setBusy('save')
    const main = f.photos[0]
    const data = {
      name: f.name.trim(),
      tagline: f.tagline.trim(),
      description: f.description.trim(),
      specs: f.specs.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 12),
      perCarton,
      category: f.category,
      visible: f.visible,
      soldOut: f.soldOut,
      trend: f.trend,
      image: main.image,
      imageSm: main.imageSm || main.image,
      w: main.w || 1000,
      h: main.h || 1200,
      gallery: f.photos.slice(1).map((ph) => ({ image: ph.image, imageSm: ph.imageSm || ph.image, w: ph.w || 1000, h: ph.h || 1200 })),
      order: product?.order ?? products.length,
    }
    try {
      const id = await saveProduct(productId, data, me, products.map((p) => p.id))
      // Nouvelle position : on renumérote la liste entière (1 = premier affiché).
      const others = products.filter((p) => p.id !== id)
      const pos = Math.min(Math.max(1, Number(f.position) || 1), others.length + 1) - 1
      const next = [...others.slice(0, pos), { id }, ...others.slice(pos)]
      if (next.some((p, i) => (p.id === id ? data.order : products.find((x) => x.id === p.id)?.order) !== i)) {
        await reorderProducts(next).catch(() => {})
      }
      // Photos retirées de l'album, ou envoyées puis enlevées : effacées de la base.
      const now = new Set(f.photos.map((ph) => ph.image))
      const gone = [...photosOf(product).map((ph) => ph.image), ...uploaded.current].filter((x) => !now.has(x))
      await Promise.all([...new Set(gone)].map((x) => deletePhoto(x)))
      uploaded.current = []
      toast(productId ? 'Album enregistré : le site est à jour.' : 'Album ajouté au site.')
      onClose()
    } catch {
      toast('Enregistrement impossible. Vérifiez la connexion et réessayez.', 'error')
      setBusy('')
    }
  }

  const remove = async () => {
    setBusy('delete')
    try {
      await deleteProduct(product)
      toast('Album supprimé du site.')
      onClose()
    } catch {
      toast('Suppression impossible.', 'error')
      setBusy('')
    }
  }

  const count = productId ? products.length : products.length + 1

  return (
    <Sheet open wide onClose={close} locked={busy === 'save' || busy === 'delete'}
      title={productId ? product.name : 'Nouvel album'}
      sub={productId ? `Page du site : /album/${productId}` : 'Il apparaît sur le site dès l’enregistrement.'}
      footer={(
        <>
          {productId && <ConfirmBtn onConfirm={remove} busy={busy === 'delete'} confirmLabel="Oui, supprimer l’album">Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          <Btn variant="line" onClick={close} disabled={busy === 'save'}>Annuler</Btn>
          <Btn icon="check" busy={busy === 'save'} disabled={busy === 'photo'} onClick={save}>{productId ? 'Enregistrer' : 'Ajouter l’album'}</Btn>
        </>
      )}>
      <form className="aform" onSubmit={save} noValidate>
        <section className="aform__block">
          <div className="aphotos-head">
            <span className="afield__label">Photos <span>· {f.photos.length}/{MAX_PHOTOS}</span></span>
            <p className="afield__hint">La première est la photo principale (rayons, panier). Les autres s’affichent dans la galerie de la page de l’album.</p>
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => pick(e.target.files)} />
          <ul className="aphotos">
            {f.photos.map((ph, i) => (
              <li key={ph.image}>
                <figure className="aphoto">
                  <Thumb path={ph.imageSm || ph.image} alt={i === 0 ? 'Photo principale' : `Photo ${i + 1}`} />
                  {i === 0 && <span className="aphoto__main">Principale</span>}
                  <span className="aphoto__tools">
                    <IconBtn icon="chevronLeft" label="Avancer la photo" disabled={i === 0} onClick={() => movePhoto(i, -1)} />
                    <IconBtn icon="trash" label="Retirer la photo" onClick={() => dropPhoto(i)} />
                    <IconBtn icon="chevronRight" label="Reculer la photo" disabled={i === f.photos.length - 1} onClick={() => movePhoto(i, 1)} />
                  </span>
                </figure>
              </li>
            ))}
            {busy === 'photo' && (
              <li><figure className="aphoto aphoto--up"><span className="aphoto__spin abtn__spin" aria-label="Envoi des photos…" /></figure></li>
            )}
            {f.photos.length < MAX_PHOTOS && busy !== 'photo' && (
              <li>
                <button type="button" className={`aphoto aphoto--add${errors.image ? ' is-error' : ''}`} onClick={() => fileRef.current?.click()}>
                  <Icon name="imagePlus" size={22} stroke={1.5} />
                  <span>{f.photos.length ? 'Ajouter des photos' : 'Ajouter les photos'}</span>
                  <small>Plusieurs à la fois possible</small>
                </button>
              </li>
            )}
          </ul>
          {errors.image && <p className="afield__error" role="alert">{errors.image}</p>}
        </section>

        <section className="aform__block">
          <Field label="Nom de l’album" error={errors.name}>
            {(id) => <input id={id} className="ainput" value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex. Album Ourson" maxLength={80} />}
          </Field>
          <div className="agrid2">
            <Field label="Albums par carton" error={errors.perCarton} hint="Le client commande au carton (1 minimum).">
              {(id) => (
                <label className="ainput-unit ainput-unit--word">
                  <input id={id} className="ainput num" inputMode="numeric" value={f.perCarton} onChange={(e) => set('perCarton', e.target.value.replace(/[^\d]/g, '').slice(0, 4))} placeholder="24" />
                  <span>albums</span>
                </label>
              )}
            </Field>
            <Field label="Catégorie" hint="« Enfants » et « Naissance » vont dans le rayon Enfants ; les autres dans Mariage & classiques.">
              {(id) => (
                <span className="aselect aselect--field">
                  <select id={id} value={f.category} onChange={(e) => set('category', e.target.value)}>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Icon name="chevronDown" size={15} />
                </span>
              )}
            </Field>
          </div>
          <Field label="Accroche" optional hint="Une ligne sous le nom, sur la page de l’album.">
            {(id) => <input id={id} className="ainput" value={f.tagline} onChange={(e) => set('tagline', e.target.value)} placeholder="Ex. Ourson, cœur rose et ruban." maxLength={120} />}
          </Field>
          <Field label="Description" optional>
            {(id) => <textarea id={id} className="ainput" rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={1200} />}
          </Field>
          <Field label="Caractéristiques" optional hint="Une par ligne. Ex. 300 photos, Couverture rigide…">
            {(id) => <textarea id={id} className="ainput" rows={3} value={f.specs} onChange={(e) => set('specs', e.target.value)} />}
          </Field>
        </section>

        <section className="aform__block">
          <div className="aswitches">
            <label className="aswitch">
              <input type="checkbox" checked={f.visible} onChange={(e) => set('visible', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> En ligne sur le site
            </label>
            <label className="aswitch">
              <input type="checkbox" checked={f.soldOut} onChange={(e) => set('soldOut', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> Épuisé (visible, mais pas commandable)
            </label>
            <label className="aswitch">
              <input type="checkbox" checked={f.trend} onChange={(e) => set('trend', e.target.checked)} />
              <span className="aswitch__ui" aria-hidden="true" /> Dans le rayon « Les tendances »
            </label>
          </div>
          <Field label="Position d’affichage" hint={`1 = affiché en premier dans les rayons (sur ${count}).`}>
            {(id) => (
              <span className="aselect aselect--field aprod-pos">
                <select id={id} value={f.position} onChange={(e) => set('position', Number(e.target.value))}>
                  {Array.from({ length: count }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                </select>
                <Icon name="chevronDown" size={15} />
              </span>
            )}
          </Field>
        </section>
      </form>
    </Sheet>
  )
}
