import { ArrowRight, Building2, Briefcase, Lightbulb, Package, Mail, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useHomeDirectory } from '@/hooks/use-home-directory'
import { ListingLocationButton } from '@/components/ListingLocationButton'
import type { ListingItem, ListingType } from '@/services/listings'

const TYPE_LABEL: Record<ListingType, string> = {
  empresa: 'Empresa',
  negocio: 'Negócio Local',
  solucao: 'Solução',
  produto: 'Produto',
  servico: 'Serviço',
}

const TYPE_ICON: Record<ListingType, typeof Building2> = {
  empresa: Building2,
  negocio: Briefcase,
  solucao: Lightbulb,
  produto: Package,
  servico: Briefcase,
}

/** Fallback de imagem: mesma estratégia visual usada no /diretorio (placeholder por query). */
function listingPhotoUrl(item: ListingItem): string {
  if (item.photo) {
    if (item.photo.startsWith('http')) return item.photo
    const base = import.meta.env.VITE_POCKETBASE_URL || ''
    return `${base.replace(/\/$/, '')}${item.photo}`
  }
  const keywordMap: Record<ListingType, string> = {
    empresa: 'office',
    negocio: 'store',
    solucao: 'technology',
    produto: 'product',
    servico: 'service',
  }
  const kw = keywordMap[item.type] || 'business'
  return `https://img.usecurling.com/p/640/360?q=${kw}&color=gray`
}

function DirectoryCard({ item }: { item: ListingItem }) {
  const Icon = TYPE_ICON[item.type] || Building2

  return (
    <Card className="border border-border bg-card rounded shadow-subtle hover:shadow-elevation hover:-translate-y-1 transition-all duration-200 overflow-hidden">
      <Link
        to={`/detalhe/${item.id}`}
        aria-label={`Ver detalhes de ${item.name}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className="aspect-[16/9] w-full overflow-hidden bg-muted">
          <img
            src={listingPhotoUrl(item)}
            alt={`Foto de ${item.name}`}
            width={640}
            height={360}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
        <CardContent className="p-4 pb-2 space-y-2">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <h3 className="font-bold text-foreground text-sm truncate">{item.name}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="text-[10px] font-semibold">
              {TYPE_LABEL[item.type] || 'Anúncio'}
            </Badge>
            {(item.city || item.state) && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {[item.city, item.state].filter(Boolean).join(' - ')}
              </span>
            )}
          </div>
        </CardContent>
      </Link>

      {/* Ações: E-mail + Localização (fora do Link — sem interativos aninhados) */}
      <div className="flex items-stretch gap-2 px-4 pb-4">
        {item.email ? (
          <a
            href={`mailto:${item.email}`}
            aria-label={`Enviar e-mail para ${item.name}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Mail className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            E-mail
          </a>
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-muted/40 px-3 text-xs font-medium text-muted-foreground/60 cursor-not-allowed select-none"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            E-mail
          </span>
        )}
        <ListingLocationButton listing={item} fullWidth />
      </div>
    </Card>
  )
}

export function HomeDirectorySection() {
  const { status, items } = useHomeDirectory()

  // EMPTY e ERROR: esconder a seção inteira (erro só no console)
  if (status === 'empty' || status === 'error') {
    if (status === 'error') console.warn('[home-directory] falha ao carregar anúncios')
    return null
  }

  return (
    <section
      aria-label="Diretório de Negócios e Soluções"
      className="w-full py-8 sm:py-12 border-t border-border/60 animate-fade-in motion-reduce:animate-none"
    >
      <div className="text-center mb-8 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Diretório de Negócios e Soluções
        </h2>
        <p className="mt-2 text-sm sm:text-base text-muted-foreground">
          Descubra empresas, produtos e serviços perto de você
        </p>
      </div>

      {status === 'loading' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border overflow-hidden">
              <Skeleton className="aspect-[16/9] w-full rounded-none" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <DirectoryCard key={item.id} item={item} />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              to="/diretorio"
              aria-label="Explorar o diretório completo de negócios e soluções"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:hover:scale-100"
            >
              Explorar Diretório
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  )
}
