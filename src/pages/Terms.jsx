import { useEffect } from 'react'
import { Link } from 'react-router-dom'

// Conditions générales de vente Sublimax.
// Texte type à relire par le gérant : délais, zones et contacts sont à ajuster à la réalité de la boutique.
const UPDATED = '13 décembre 2026'

const SECTIONS = [
  {
    id: 'objet',
    title: 'Objet',
    body: (
      <>
        <p>
          Les présentes conditions générales de vente encadrent les commandes passées sur le site Sublimax, boutique en
          ligne d’albums photo destinée aux clients en Algérie.
        </p>
        <p>Passer une commande sur le site vaut acceptation de ces conditions, dans leur version en ligne le jour de la commande.</p>
      </>
    ),
  },
  {
    id: 'produits',
    title: 'Produits',
    body: (
      <>
        <p>
          Chaque album est présenté avec ses photos et ses caractéristiques (nombre de photos, format, couverture).
          Nous faisons au mieux pour que les photos soient fidèles, mais de légers écarts de couleur peuvent exister
          selon l’écran utilisé.
        </p>
        <p>Les articles restent disponibles dans la limite des stocks. Un album épuisé est signalé sur sa page et ne peut pas être commandé.</p>
      </>
    ),
  },
  {
    id: 'carton',
    title: 'Vente au carton',
    body: (
      <>
        <p>
          Nos albums se vendent <strong>uniquement au carton</strong>. La commande minimum est d’<strong>un carton</strong> par
          modèle. Le nombre d’albums contenus dans un carton est indiqué sur la page de chaque modèle.
        </p>
        <p>Il est possible de commander plusieurs cartons d’un même modèle, et plusieurs modèles dans une même commande.</p>
      </>
    ),
  },
  {
    id: 'prix',
    title: 'Prix',
    body: (
      <>
        <p>
          Les prix ne sont pas affichés sur le site. Après chaque commande, notre équipe appelle le client au numéro
          indiqué pour lui communiquer le prix des cartons commandés et les frais de livraison.
        </p>
        <p>
          La commande n’est préparée qu’après l’accord du client sur ce prix lors de cet appel. Sans accord, ou si le
          client reste injoignable, la commande est annulée sans aucun frais.
        </p>
      </>
    ),
  },
  {
    id: 'commande',
    title: 'Commande et confirmation',
    body: (
      <>
        <p>
          Pour commander, le client remplit le formulaire de commande : nom, numéro de téléphone, wilaya, commune et,
          pour une livraison à domicile, l’adresse. Une référence de commande s’affiche à la fin.
        </p>
        <p>
          Le client s’engage à donner des informations exactes. Une commande avec un numéro faux ou incomplet ne
          peut pas être confirmée.
        </p>
      </>
    ),
  },
  {
    id: 'livraison',
    title: 'Livraison',
    body: (
      <>
        <p>
          Nous livrons dans les wilayas d’Algérie, à domicile ou au bureau du transporteur selon les possibilités de la
          wilaya. Les modes proposés s’affichent au moment de la commande.
        </p>
        <p>
          Le délai de livraison est donné lors de l’appel de confirmation. Il peut varier selon la wilaya et le
          transporteur ; un retard ne donne pas lieu à indemnité mais le client peut annuler une commande non encore
          expédiée.
        </p>
      </>
    ),
  },
  {
    id: 'paiement',
    title: 'Paiement',
    body: (
      <p>
        Le paiement se fait <strong>à la livraison</strong>, en espèces, au livreur ou au bureau de retrait. Aucun
        paiement n’est demandé sur le site.
      </p>
    ),
  },
  {
    id: 'reception',
    title: 'Réception et réclamations',
    body: (
      <>
        <p>
          Le client vérifie l’état des cartons à la réception. Un colis abîmé peut être refusé auprès du livreur.
        </p>
        <p>
          Pour un article défectueux ou non conforme à la commande, le client nous contacte dans les 48 heures après
          la réception, avec si possible une photo. Après vérification, nous proposons un échange ou un avoir.
        </p>
      </>
    ),
  },
  {
    id: 'annulation',
    title: 'Annulation et retours',
    body: (
      <>
        <p>
          Le client peut annuler sa commande gratuitement tant qu’elle n’a pas été expédiée, par téléphone ou via la
          page de contact.
        </p>
        <p>
          Une commande refusée à la livraison sans motif valable peut entraîner le refus des commandes suivantes du
          même numéro.
        </p>
      </>
    ),
  },
  {
    id: 'donnees',
    title: 'Données personnelles',
    body: (
      <>
        <p>
          Les informations saisies (nom, téléphone, adresse) servent uniquement à traiter la commande, à appeler le
          client et à organiser la livraison. Elles ne sont ni vendues ni cédées, et sont transmises au transporteur
          seulement pour la livraison.
        </p>
        <p>
          Le client peut demander à consulter, corriger ou supprimer ses données en nous contactant, conformément à la
          loi n° 18-07 relative à la protection des personnes physiques dans le traitement des données à caractère
          personnel.
        </p>
      </>
    ),
  },
  {
    id: 'droit',
    title: 'Droit applicable',
    body: (
      <p>
        Ces conditions sont soumises au droit algérien, notamment à la loi n° 18-05 relative au commerce électronique.
        En cas de désaccord, une solution amiable est recherchée en priorité.
      </p>
    ),
  },
]

export default function Terms() {
  useEffect(() => {
    document.title = 'Conditions générales de vente — Sublimax'
    return () => {
      document.title = 'Sublimax — Albums photo'
    }
  }, [])

  return (
    <main id="contenu" className="page legal-page">
      <header className="legal-head">
        <p className="legal-eyebrow">Informations légales</p>
        <h1 className="legal-title">Conditions générales de vente</h1>
        <p className="legal-lede">
          Vente au carton, prix communiqué par téléphone, paiement à la livraison : voici les règles qui s’appliquent à
          chaque commande Sublimax.
        </p>
        <p className="legal-date">Dernière mise à jour : {UPDATED}</p>
      </header>

      <div className="legal-layout">
        <nav className="legal-toc" aria-label="Sommaire">
          <p className="legal-toc__title">Sommaire</p>
          <ol>
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}>
                  <span>{String(i + 1).padStart(2, '0')}</span> {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="legal-body">
          {SECTIONS.map((s, i) => (
            <section key={s.id} id={s.id} className="legal-section" aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}

          <aside className="legal-contact">
            <div>
              <h2>Une question sur une commande ?</h2>
              <p>Notre équipe vous répond par téléphone ou par message.</p>
            </div>
            <Link className="btn btn-primary" to="/contact">
              Nous contacter
            </Link>
          </aside>
        </div>
      </div>
    </main>
  )
}
