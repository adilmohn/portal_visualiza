import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { searchListings, type ListingItem } from '@/services/listings'

export type DirectorySectionStatus = 'loading' | 'success' | 'empty' | 'error'

/**
 * Carrega até 6 anúncios aprovados via endpoint público existente
 * GET /backend/v1/listings/search?page=1 — sem criar endpoint novo.
 */
export function useHomeDirectory(): { status: DirectorySectionStatus; items: ListingItem[] } {
  const [status, setStatus] = useState<DirectorySectionStatus>('loading')
  const [items, setItems] = useState<ListingItem[]>([])

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    searchListings({ page: 1 })
      .then((res) => {
        if (cancelled) return
        const list = (res?.items ?? []).slice(0, 6)
        setItems(list)
        setStatus(list.length === 0 ? 'empty' : 'success')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return { status, items }
}

export { searchListings, Link }
