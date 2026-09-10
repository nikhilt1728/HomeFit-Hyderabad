'use client';

import { useCallback, useEffect, useState } from 'react';

export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    fetch('/api/favorites')
      .then(async (response) =>
        response.ok
          ? ((await response.json()) as { listingIds?: string[] })
          : { listingIds: [] },
      )
      .then((data) => setIds(data.listingIds ?? []))
      .catch(() => setIds([]))
      .finally(() => setLoaded(true));
  }, []);
  const toggle = useCallback(
    async (listingId: string) => {
      const saved = !ids.includes(listingId);
      setIds((current) =>
        saved
          ? [...current, listingId]
          : current.filter((id) => id !== listingId),
      );
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ listingId, saved }),
      }).catch(() => null);
      if (!response?.ok)
        setIds((current) =>
          saved
            ? current.filter((id) => id !== listingId)
            : [...current, listingId],
        );
      return response?.ok ?? false;
    },
    [ids],
  );
  return { ids, loaded, toggle };
}
