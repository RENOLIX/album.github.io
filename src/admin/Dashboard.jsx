import { Link } from 'react-router-dom'
import { cartons } from '../data/albums.js'

const cartonsOf = (os) => os.reduce((s, o) => s + (o.items || []).reduce((n, i) => n + (i.qty || 0), 0), 0)
import { millis, useCollection } from './data.js'
import { Empty, fmtDate, PageHead, StatusPill } from './kit.jsx'
import { Icon } from './icons.jsx'
import { useSession } from './session.jsx'
import Thumb from './Thumb.jsx'

const DAY = 86_400_000

export default function Dashboard() {
  const { staff } = useSession()
  const orders = useCollection('orders')
  const messages = useCollection('messages')
  const prods = useCollection('products')
  const loading = orders.loading || prods.loading || messages.loading

  const list = orders.items.map((o) => ({ ...o, ms: millis(o.createdAt) })).sort((a, b) => b.ms - a.ms)
  const fresh = list.filter((o) => o.status === 'nouvelle')
  const toShip = list.filter((o) => o.status === 'confirmée')
  const unread = messages.items.filter((m) => m.status === 'non lu').map((m) => ({ ...m, ms: millis(m.createdAt) })).sort((a, b) => b.ms - a.ms)
  const online = prods.items.filter((p) => p.visible !== false)
  const out = prods.items.filter((p) => p.soldOut && p.visible !== false)

  const now = Date.now()
  const startDay = new Date().setHours(0, 0, 0, 0)
  const today = list.filter((o) => o.ms >= startDay && o.status !== 'annulée')
  const week = list.filter((o) => o.ms >= now - 7 * DAY && !['annulée', 'retournée'].includes(o.status))
  const delivered30 = list.filter((o) => o.ms >= now - 30 * DAY && o.status === 'livrée')
  const hello = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir'
  const todo = fresh.length + toShip.length + unread.length + out.length

  return (
    <div className="apage">
      <PageHead title={`${hello}${staff?.name ? `, ${staff.name.split(' ')[0]}` : ''}`}
        sub={loading ? 'Chargement…' : todo ? 'Voici ce qui attend aujourd’hui.' : 'Rien en attente : tout est à jour.'} />

      <dl className="aledger" aria-busy={loading}>
        <div><dt>Commandes aujourd’hui</dt><dd>{loading ? '–' : today.length}</dd></div>
        <div><dt>Sur 7 jours</dt><dd>{loading ? '–' : `${week.length} · ${cartons(cartonsOf(week))}`}</dd></div>
        <div><dt>Livrées (30 j)</dt><dd>{loading ? '–' : `${delivered30.length} · ${cartons(cartonsOf(delivered30))}`}</dd></div>
        <div><dt>Albums en ligne</dt><dd>{loading ? '–' : online.length}</dd></div>
      </dl>

      <div className="adash">
        <section className="apanel" aria-labelledby="todo-orders">
          <header className="apanel__head">
            <h2 id="todo-orders">Commandes à traiter</h2>
            <Link to="/admin/commandes" className="alink">Toutes les commandes <Icon name="arrowRight" size={16} /></Link>
          </header>
          {loading ? <SkeletonRows n={4} /> : fresh.length + toShip.length === 0 ? (
            <Empty icon="orders" title="Aucune commande en attente">Les nouvelles commandes du site arrivent ici en direct.</Empty>
          ) : (
            <ul className="arows">
              {[...fresh, ...toShip].slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link to={`/admin/commandes?o=${encodeURIComponent(o.id)}`} className="arow">
                    <span className="arow__main">
                      <b>{o.customer?.name || 'Client'}</b>
                      <small>{o.number || o.id} · {o.customer?.wilaya || '—'} · {fmtDate(o.ms)}</small>
                    </span>
                    <span className="arow__side">
                      <span className="num">{cartons(cartonsOf([o]))}</span>
                      <StatusPill status={o.status}>{o.status === 'nouvelle' ? 'À appeler' : 'À expédier'}</StatusPill>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="apanel" aria-labelledby="todo-msgs">
          <header className="apanel__head">
            <h2 id="todo-msgs">Messages non lus</h2>
            <Link to="/admin/messages" className="alink">Tous les messages <Icon name="arrowRight" size={16} /></Link>
          </header>
          {loading ? <SkeletonRows n={3} /> : unread.length === 0 ? (
            <Empty icon="inbox" title="Aucun message en attente">Les messages du formulaire Contact arrivent ici.</Empty>
          ) : (
            <ul className="arows">
              {unread.slice(0, 6).map((m) => (
                <li key={m.id}>
                  <Link to={`/admin/messages?m=${encodeURIComponent(m.id)}`} className="arow">
                    <span className="arow__main">
                      <b>{m.name}</b>
                      <small>{m.subject} · {fmtDate(m.ms)}</small>
                    </span>
                    <span className="arow__side"><span className="apill apill--ink">Non lu</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!loading && out.length > 0 && (
            <>
              <header className="apanel__head apanel__head--sub">
                <h2>Albums épuisés</h2>
                <Link to="/admin/produits" className="alink">Gérer <Icon name="arrowRight" size={16} /></Link>
              </header>
              <ul className="arows">
                {out.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link to={`/admin/produits?p=${p.id}`} className="arow">
                      <span className="arow__thumb"><Thumb path={p.imageSm || p.image} /></span>
                      <span className="arow__main"><b>{p.name}</b><small>{p.category}</small></span>
                      <span className="apill apill--brick">Épuisé</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export function SkeletonRows({ n = 3 }) {
  return (
    <ul className="arows" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <li key={i} className="arow arow--skel"><span className="askel askel--line" /><span className="askel askel--short" /></li>
      ))}
    </ul>
  )
}
