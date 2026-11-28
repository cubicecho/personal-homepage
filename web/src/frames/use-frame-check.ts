import { useQuery } from '@tanstack/react-query';
import { FrameCheckDocument } from '@/__generated__/graphql';
import { useDebouncedValue } from '@/components/ui/debounced-value';
import { request } from '@/core/gql';
import { checkUrl } from '@/pages/form-checks';

/** How long the server's answer is reused here; the server keeps its own copy for as long. */
const FRAME_CHECK_STALE_MS = 300_000;

/**
 * Asks the server whether a site may be shown in a frame.
 *
 * @param url - The address, as typed. Nothing is asked until it is a full http(s) address.
 * @param [delayMs] - How long the address must stop changing before it is asked about, for a field
 * being typed in. Default 0: at once.
 * @returns The query; its data is null until there is an address to check.
 */
export function useFrameCheck(url: string, delayMs = 0) {
  const typedUrl = url.trim();
  const debouncedUrl = useDebouncedValue(typedUrl, delayMs);
  // With no wait, follow the address on this render rather than one timer tick later.
  const settledUrl = delayMs === 0 ? typedUrl : debouncedUrl;
  const isCheckable = settledUrl !== '' && checkUrl(settledUrl) === undefined;
  return useQuery({
    queryKey: ['frameCheck', settledUrl],
    queryFn: async () => (await request(FrameCheckDocument, { url: settledUrl })).frameCheck,
    enabled: isCheckable,
    staleTime: FRAME_CHECK_STALE_MS,
    retry: false,
  });
}
