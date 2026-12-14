import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { normalizePhone } from '../data/shop.js'
import { deleteMessage, millis, setMessageStatus, useCollection } from './data.js'
import { Btn, ConfirmBtn, Empty, fmtDate, PageHead, SearchBox, Sheet, useToast } from './kit.jsx'
import { Icon } from './icons.jsx'
import { useSession } from './session.jsx'
import { SkeletonRows } from './Dashboard.jsx'

const TABS = [
  { id: 'non lu', label: 'Non lus' },
  { id: 'traité', label: 'Traités' },
  { id: 'all', label: 'Tous' },
]
const intl = (phone) => `213${String(phone).replace(/^0/, '')}`

export default function Messages() {
  const { items, loading, error } = useCollection('messages')
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('non lu')
  const [q, setQ] = useState('')
  const openId = params.get('m')

  const msgs = useMemo(() => items.map((m) => ({ ...m, ms: millis(m.createdAt) })).sort((a, b) => b.ms - a.ms), [items])
  const unread = msgs.filter((m) => m.status === 'non lu').length
  const list = msgs.filter((m) => {
    if (q) {
      const hay = `${m.name} ${m.contact} ${m.subject} ${m.message}`.toLowerCase()
      return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))
    }
    return tab === 'all' || (tab === 'non lu' ? m.status === 'non lu' : m.status !== 'non lu')
  })
  const active = msgs.find((m) => m.id === openId)

  return (
    <div className="apage">
      <PageHead title="Messages" sub={loading ? 'Chargement…' : `${msgs.length} message${msgs.length > 1 ? 's' : ''} · ${unread} non lu${unread > 1 ? 's' : ''}`} />
      <div className="atabs" role="tablist" aria-label="Messages">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id && !q} className={`atab${tab === t.id && !q ? ' is-on' : ''}`} onClick={() => { setTab(t.id); setQ('') }}>
            {t.label}
            <span className="num">{t.id === 'all' ? msgs.length : t.id === 'non lu' ? unread : msgs.length - unread}</span>
          </button>
        ))}
      </div>
      <div className="afilters">
        <SearchBox value={q} onChange={setQ} placeholder="Nom, téléphone, e-mail, mot du message…" />
      </div>

      {error ? (
        <Empty icon="alert" title="Impossible de lire les messages">Vérifiez la connexion internet, puis rechargez la page.</Empty>
      ) : loading ? <SkeletonRows n={5} /> : list.length === 0 ? (
        <Empty icon="inbox" title={q ? 'Aucun message trouvé' : msgs.length ? 'Rien dans cette liste' : 'Pas encore de message'}>
          {q ? 'Essayez un autre mot.' : 'Les messages envoyés depuis la page Contact arrivent ici en direct.'}
        </Empty>
      ) : (
        <ul className="arows amsgs">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" className={`arow${m.status === 'non lu' ? ' is-unread' : ''}`} onClick={() => setParams({ m: m.id })}>
                <span className="arow__main">
                  <b>{m.name} <span className="amsgs__subject">· {m.subject}</span></b>
                  <small>{m.message}</small>
                </span>
                <span className="arow__side">
                  <small className="num">{fmtDate(m.ms)}</small>
                  {m.status === 'non lu' && <span className="apill apill--ink">Non lu</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {openId && <MessageSheet key={openId} msg={active} loading={loading} onClose={() => setParams({})} />}
    </div>
  )
}

function MessageSheet({ msg, loading, onClose }) {
  const { isAdmin } = useSession()
  const toast = useToast()
  const [busy, setBusy] = useState('')

  if (!msg) {
    return (
      <Sheet open title="Message" onClose={onClose}>
        {loading ? <SkeletonRows n={3} /> : <Empty icon="inbox" title="Message introuvable">Il a peut-être été supprimé.</Empty>}
      </Sheet>
    )
  }

  const phone = normalizePhone(msg.contact)
  const email = !phone && /@/.test(msg.contact) ? msg.contact : ''
  const setStatus = async (status) => {
    setBusy(status)
    try {
      await setMessageStatus(msg.id, status)
      toast(status === 'traité' ? 'Message marqué comme traité.' : 'Message remis en non lu.')
      if (status === 'traité') onClose()
    } catch {
      toast('Changement impossible. Réessayez.', 'error')
    } finally {
      setBusy('')
    }
  }
  const remove = async () => {
    setBusy('delete')
    try { await deleteMessage(msg.id); toast('Message supprimé.'); onClose() } catch { toast('Suppression impossible.', 'error'); setBusy('') }
  }

  return (
    <Sheet open onClose={onClose} title={msg.subject || 'Message'} sub={`Reçu le ${fmtDate(msg.ms)}`}
      footer={(
        <>
          {isAdmin && <ConfirmBtn onConfirm={remove} busy={busy === 'delete'} confirmLabel="Oui, supprimer">Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          {msg.status === 'non lu'
            ? <Btn icon="check" busy={busy === 'traité'} onClick={() => setStatus('traité')}>Marquer comme traité</Btn>
            : <Btn variant="line" busy={busy === 'non lu'} onClick={() => setStatus('non lu')}>Remettre en non lu</Btn>}
        </>
      )}>
      <div className="aorder">
        <section className="aorder__block">
          <h3>De</h3>
          <p className="aorder__big">{msg.name}</p>
          <p className="num">{msg.contact}</p>
          <div className="aorder__acts">
            {phone && <a className="abtn abtn--ink abtn--sm" href={`tel:${phone}`}><Icon name="phone" size={16} /> Appeler</a>}
            {phone && <a className="abtn abtn--line abtn--sm" href={`https://wa.me/${intl(phone)}`} target="_blank" rel="noreferrer"><Icon name="message" size={16} /> WhatsApp</a>}
            {email && <a className="abtn abtn--ink abtn--sm" href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${msg.subject || 'votre message'}`)}`}><Icon name="mail" size={16} /> Répondre par e-mail</a>}
          </div>
        </section>
        <section className="aorder__block">
          <h3>Message</h3>
          <p className="aorder__note amsg__text">{msg.message}</p>
        </section>
      </div>
    </Sheet>
  )
}
