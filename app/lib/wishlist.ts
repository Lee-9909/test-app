/** 로그인 없이 쓰는 찜 목록. 브라우저 localStorage에 선물 아이디어·상품의 고유 ID 배열로 저장한다. */
export const WISHLIST_KEY = "giftfinder:wishlist:v1";
export const MAX_COMPARE = 3;
/** 같은 탭 안에서 찜 목록이 바뀌었음을 알리는 이벤트 (storage 이벤트는 다른 탭에서만 발생) */
export const WISHLIST_EVENT = "giftfinder:wishlist-change";

/**
 * 저장된 문자열을 ID 배열로 읽는다. 깨진 값·중복·알 수 없는 ID는 버린다.
 * isKnown을 주면 현재 데이터에 없는 ID(삭제된 상품 등)도 걸러낸다.
 */
export function parseWishlist(raw: string | null | undefined, isKnown?: (id: string) => boolean): string[] {
  if (!raw) return [];
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  const ids: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || ids.includes(item)) continue;
    if (isKnown && !isKnown(item)) continue;
    ids.push(item);
  }
  return ids;
}

/** 있으면 빼고, 없으면 맨 뒤에 추가한다 */
export function toggleWishlistId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}

/** 비교 대상 선택. 이미 있으면 빼고, MAX_COMPARE개가 차 있으면 그대로 둔다 */
export function toggleCompareId(ids: string[], id: string, max = MAX_COMPARE): string[] {
  if (ids.includes(id)) return ids.filter((value) => value !== id);
  if (ids.length >= max) return ids;
  return [...ids, id];
}

/** 찜에서 정리한(지금 데이터에 없는) 항목 수를 한 번만 알리기 위한 저장 키 */
export const WISHLIST_NOTICE_KEY = "giftfinder:wishlist:removed-notice:v1";

/**
 * 저장값에서 지금 데이터에 없는 ID를 골라낸다. ids = 남길 찜(순서 유지·중복 제거), removed = 정리할 ID.
 * 깨진 저장값은 정리 대상으로 세지 않는다 (무엇이 있었는지 알 수 없으므로).
 */
export function pruneWishlist(raw: string | null | undefined, isKnown: (id: string) => boolean): { ids: string[]; removed: string[] } {
  const all = parseWishlist(raw);
  return { ids: all.filter(isKnown), removed: all.filter((id) => !isKnown(id)) };
}

/** 안내 저장값을 읽는다. 정리한 개수가 1 이상일 때만 숫자를 돌려준다 */
export function parseRemovedNotice(raw: string | null | undefined): number | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { count?: unknown };
    return typeof value.count === "number" && Number.isInteger(value.count) && value.count > 0 ? value.count : null;
  } catch {
    return null;
  }
}
