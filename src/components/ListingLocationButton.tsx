import { useState } from 'react'
import { MapPin, Navigation, ExternalLink } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export interface ListingLocationData {
  name: string
  cep?: string
  address?: string
  city?: string
  state?: string
  pinEnabled?: boolean
  pinLat?: number
  pinLng?: number
}

interface ListingLocationButtonProps {
  listing: ListingLocationData
  className?: string
  /** Estica o botão para ocupar a largura disponível (ex.: lado a lado com E-mail no card). */
  fullWidth?: boolean
}

/**
 * Botão "Localização" + pop-up com mapa do anúncio.
 * Reutilizado pelo card do diretório na Home e pelo ListingCard do /diretório.
 * Abordagem de mapa idêntica à da página de Detalhe: iframe do Google Maps
 * embed com coordenadas do pin ou, sem pin, pelo CEP do anúncio.
 */
export function ListingLocationButton({
  listing,
  className,
  fullWidth = false,
}: ListingLocationButtonProps) {
  const [open, setOpen] = useState(false)
  const [mapLoaded, setMapLoaded] = useState(false)

  const hasCoords = Boolean(listing.pinEnabled && listing.pinLat && listing.pinLng)
  const hasCep = Boolean(listing.cep)
  const hasLocation = hasCoords || hasCep

  const mapQuery = hasCoords
    ? `${listing.pinLat},${listing.pinLng}`
    : hasCep
      ? `${listing.cep}, Brasil`
      : ''

  const embedUrl = mapQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&hl=pt-BR&z=15&output=embed`
    : ''

  const mapsUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : ''

  const wazeUrl = hasCoords
    ? `https://waze.com/ul?ll=${listing.pinLat},${listing.pinLng}&navigate=yes`
    : hasCep
      ? `https://waze.com/ul?q=${encodeURIComponent(`${listing.cep}, Brasil`)}`
      : ''

  const openDirections = () => {
    if (mapsUrl) window.open(mapsUrl, '_blank', 'noopener,noreferrer')
  }

  const openWaze = () => {
    if (wazeUrl) window.open(wazeUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          setMapLoaded(false)
          setOpen(true)
        }}
        className={`gap-1.5 min-h-[44px] min-w-[44px] text-xs font-medium focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${fullWidth ? 'flex-1' : ''} ${className || ''}`}
        aria-label={`Ver localização de ${listing.name} no mapa`}
      >
        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Localização</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
              Localização de {listing.name}
            </DialogTitle>
            <DialogDescription>
              {hasLocation
                ? [listing.address, listing.city, listing.state].filter(Boolean).join(' - ') ||
                  `CEP ${listing.cep}`
                : 'Localização não informada'}
            </DialogDescription>
          </DialogHeader>

          {hasLocation ? (
            <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border bg-muted">
              <iframe
                title={`Mapa de localização de ${listing.name}`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={embedUrl}
                onLoad={() => setMapLoaded(true)}
              />
            </div>
          ) : (
            <div className="h-32 rounded-xl border border-dashed bg-muted/40 flex items-center justify-center text-sm text-muted-foreground">
              Localização não informada
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="min-h-[44px]"
            >
              Fechar
            </Button>
            <Button
              type="button"
              onClick={openDirections}
              disabled={!mapLoaded || !hasLocation}
              className="min-h-[44px] gap-1.5 font-semibold"
              aria-label={
                hasLocation ? 'Abrir rota no Google Maps em nova aba' : 'Localização não informada'
              }
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span>Ir lá</span>
            </Button>
          </DialogFooter>

          {hasLocation && mapLoaded && wazeUrl && (
            <button
              type="button"
              onClick={openWaze}
              className="mx-auto mb-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded px-2 py-1 min-h-[44px]"
            >
              Abrir no Waze
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
