// Défile jusqu'à une section de la page d'accueil (après navigation si besoin).
export function scrollToSection(id, instant = false) {
  const el = document.getElementById(id)
  if (!el) return false
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: instant || reduced ? 'auto' : 'smooth', block: 'start' })
  return true
}
