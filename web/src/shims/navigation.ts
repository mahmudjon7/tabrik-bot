import { useContext, useMemo } from 'react';
import { SearchOverride, useLocation } from './router';

// next/navigation o'rnini bosadi
export function useSearchParams(): URLSearchParams {
  const override = useContext(SearchOverride);
  const loc = useLocation();
  return useMemo(() => override ?? new URLSearchParams(loc.split('?')[1] ?? ''), [override, loc]);
}
