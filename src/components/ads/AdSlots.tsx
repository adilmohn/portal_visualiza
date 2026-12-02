import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { useActiveAds, type AdItem, type AdStatus } from '@/hooks/use-active-ads'

// Rótulo comercial exigido em todo elemento publicitário
export function AdLabel() {
  return (
    <span
      className="inline-flex items-center rounded-full border border-amber-300/60 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"
      aria-label="Publicidade"
    >
      Publicidade
    </span>
  )
}

function isSessionDismissed(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function dismissForSession(key: string) {
  try {
    sessionStorage.setItem(key, '1')
  } catch {
    // silencioso
  }
}

/** Resolve a URL do criativo (arquivo PocketBase ou URL externa). */
export function getCreativeUrl(ad: AdItem): string {
  if (ad.creativeFileUrl) return ad.creativeFileUrl
  if (ad.creativeUrl) return ad.creativeUrl
  return ''
}

interface AdCreativeProps {
  ad: AdItem
  className?: string
}

function AdCreative({ ad, className }: AdCreativeProps) {
  const url = getCreativeUrl(ad)
  if (!url) return null
  return (
    <img
      src={url}
      alt={`Publicidade de ${ad.advertiserName}`}
      width={800}
      height={400}
      loading="lazy"
      className={className}
    />
  )
}

interface AdLinkProps {
  ad: AdItem
  trackClick: (saleId: string) => Promise<string>
  children: React.ReactNode
  className?: string
  ariaLabel: string
}

function AdLink({ ad, trackClick, children, className, ariaLabel }: AdLinkProps) {
  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    try {
      const url = await trackClick(ad.id)
      const target = url || ad.targetUrl || ''
      if (target) {
        window.open(target, '_blank', 'noopener,noreferrer')
      }
    } catch {
      // silencioso
    }
  }
  return (
    <a
      href={ad.targetUrl || '#'}
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}

/** Skeleton sutil (sem salto de layout) usado enquanto os anúncios carregam. */
export function AdSkeleton({ className = 'h-24' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl border border-border/60 bg-muted/40 ${className}`}
      aria-hidden="true"
    />
  )
}

// ---------------------------------------------------------------------------
// Slot 1 — Destaque no diretório (antes dos orgânicos)
// ---------------------------------------------------------------------------

interface DirectoryHighlightsProps {
  organicIds: string[]
  renderCard: (ad: AdItem) => React.ReactNode
}

export function DirectoryHighlights({ organicIds, renderCard }: DirectoryHighlightsProps) {
  const { status, byGroup, trackImpression, trackClick } = useActiveAds()
  const ads = byGroup('destaque_diretorio')
  const [impressed, setImpressed] = useState<Set<string>>(new Set())

  // Impressão 1x por slot renderizado (sem recarregar)
  useEffect(() => {
    if (status !== 'success') return
    const next = new Set(impressed)
    let changed = false
    for (const ad of ads) {
      if (organicIds.includes(ad.id)) continue
      if (!next.has(ad.id)) {
        next.add(ad.id)
        changed = true
        trackImpression(ad.id)
      }
    }
    if (changed) setImpressed(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, ads.map((a) => a.id).join(','), organicIds.join(',')])

  if (status === 'loading') {
    return (
      <div className="mb-6">
        <AdSkeleton className="h-24 w-full" />
      </div>
    )
  }
  if (status !== 'success') return null // EMPTY/ERROR: não renderiza nada

  const sponsored = ads.filter((ad) => !organicIds.includes(ad.id))
  if (sponsored.length === 0) return null

  return (
    <section aria-label="Anúncios patrocinados" className="mb-6 space-y-3 animate-fade-in">
      {sponsored.map((ad) => (
        <div
          key={ad.id}
          className="relative rounded-xl border border-amber-300/50 bg-amber-500/5 p-3"
        >
          <div className="mb-2 flex items-center justify-between">
            <AdLabel />
            <span className="text-[11px] text-muted-foreground">Patrocinado</span>
          </div>
          {renderCard(ad)}
        </div>
      ))}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Slot 2 — Banner lateral (desktop: coluna; mobile: card inline entre resultados)
// ---------------------------------------------------------------------------

interface SidebarBannerProps {
  inlineOnMobile?: boolean
}

export function SidebarBanner({ inlineOnMobile = false }: SidebarBannerProps) {
  const { status, byGroup, trackImpression, trackClick } = useActiveAds()
  const ads = byGroup('banner_lateral')
  const [impressed, setImpressed] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (status !== 'success') return
    const next = new Set(impressed)
    let changed = false
    for (const ad of ads) {
      if (!next.has(ad.id)) {
        next.add(ad.id)
        changed = true
        trackImpression(ad.id)
      }
    }
    if (changed) setImpressed(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, ads.map((a) => a.id).join(',')])

  if (status === 'loading') {
    return <AdSkeleton className={`w-full ${inlineOnMobile ? 'md:hidden' : 'hidden lg:block'}`} />
  }
  if (status !== 'success') return null

  return (
    <div
      className={
        inlineOnMobile
          ? 'space-y-3 md:hidden animate-fade-in'
          : 'hidden lg:block space-y-3 animate-fade-in'
      }
    >
      {ads.length === 0 ? null : (
        <section aria-label="Publicidade lateral" className="space-y-3">
          {ads.map((ad) => (
            <div
              key={ad.id}
              className="rounded-xl border border-border bg-card overflow-hidden shadow-sm"
            >
              <div className="px-3 pt-2 pb-1">
                <AdLabel />
              </div>
              <AdLink
                ad={ad}
                trackClick={trackClick}
                ariaLabel={`Abrir site do anunciante ${ad.advertiserName} em nova aba`}
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <AdCreative ad={ad} className="w-full h-auto object-cover aspect-[2/1]" />
              </AdLink>
              <p className="px-3 py-2 text-xs text-muted-foreground truncate">
                {ad.advertiserName}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Slot 3 — Banner inferior (barra fixa no rodapé, fechar só na sessão)
// ---------------------------------------------------------------------------

const BOTTOM_BANNER_KEY = 'portal-ads:banner-inferior-dismissed'

export function BottomBanner() {
  const { status, byGroup, trackImpression, trackClick } = useActiveAds()
  const ads = byGroup('banner_inferior')
  const [visible, setVisible] = useState<boolean | null>(null)
  const [impressed, setImpressed] = useState<Set<string>>(new Set())

  // sessionStorage lido após montagem (evita divergência SSR/hidratação)
  useEffect(() => {
    setVisible(!isSessionDismissed(BOTTOM_BANNER_KEY))
  }, [])

  useEffect(() => {
    if (status !== 'success' || visible === false) return
    const next = new Set(impressed)
    let changed = false
    for (const ad of ads) {
      if (!next.has(ad.id)) {
        next.add(ad.id)
        changed = true
        trackImpression(ad.id)
      }
    }
    if (changed) setImpressed(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, visible, ads.map((a) => a.id).join(',')])

  if (visible === false) return null
  if (status === 'loading') return <AdSkeleton className="h-16 w-full" />
  if (status !== 'success') return null
  if (ads.length === 0) return null

  const ad = ads[0]

  return (
    <div
      role="complementary"
      aria-label="Publicidade"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] animate-fade-in"
    >
      <div className="container mx-auto px-4 py-2.5 flex items-center gap-3 max-w-7xl">
        <div className="shrink-0">
          <AdLabel />
        </div>
        <AdLink
          ad={ad}
          trackClick={trackClick}
          ariaLabel={`Abrir anúncio de ${ad.advertiserName} em nova aba`}
          className="flex-1 min-w-0 flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <AdCreative
            ad={ad}
            className="h-12 w-auto max-w-[180px] object-cover rounded-md hidden sm:block"
          />
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground truncate">
              {ad.advertiserName}
            </span>
            <span className="block text-xs text-muted-foreground truncate">
              Clique para conhecer
            </span>
          </span>
        </AdLink>
        <button
          type="button"
          onClick={() => {
            dismissForSession(BOTTOM_BANNER_KEY)
            setVisible(false)
          }}
          aria-label="Fechar publicidade"
          className="shrink-0 inline-flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Slot 4 — Popup (modal dispensável, máx. 1x por sessão; nunca em /admin nem /area)
// ---------------------------------------------------------------------------

const POPUP_KEY = 'portal-ads:popup-dismissed'

/** Só monte este componente em páginas onde o popup é permitido. */
export function AdPopup() {
  const { status, byGroup, trackImpression, trackClick } = useActiveAds()
  const ads = byGroup('popup')
  const [open, setOpen] = useState(false)
  const [impressed, setImpressed] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (status !== 'success') return
    if (ads.length === 0) return
    if (isSessionDismissed(POPUP_KEY)) return
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, ads.map((a) => a.id).join(',')])

  useEffect(() => {
    if (!open || status !== 'success') return
    const next = new Set(impressed)
    let changed = false
    for (const ad of ads) {
      if (!next.has(ad.id)) {
        next.add(ad.id)
        changed = true
        trackImpression(ad.id)
      }
    }
    if (changed) setImpressed(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, status, ads.map((a) => a.id).join(',')])

  const close = () => {
    dismissForSession(POPUP_KEY)
    setOpen(false)
  }

  if (!open) return null

  const ad = ads[0]
  if (!ad) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Publicidade"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in"
      onClick={close}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
      tabIndex={-1}
      ref={(el) => {
        el?.focus()
      }}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-border bg-card shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fechar publicidade"
          className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="px-4 pt-3">
          <AdLabel />
        </div>
        <AdLink
          ad={ad}
          trackClick={trackClick}
          ariaLabel={`Abrir anúncio de ${ad.advertiserName} em nova aba`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <AdCreative ad={ad} className="w-full h-auto object-cover" />
        </AdLink>
        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-foreground truncate">
            {ad.advertiserName}
          </span>
          <button
            type="button"
            onClick={close}
            aria-label="Agora não"
            className="text-xs font-medium text-muted-foreground hover:text-foreground min-h-[44px] px-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Agora não
          </button>
        </div>
      </div>
    </div>
  )
}

// Convenience re-exports
export type { AdItem, AdStatus }
