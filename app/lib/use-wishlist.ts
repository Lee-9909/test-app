"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { isKnownItemId } from "../data/gifts";
import {
  WISHLIST_EVENT,
  WISHLIST_KEY,
  WISHLIST_NOTICE_KEY,
  parseRemovedNotice,
  parseWishlist,
  pruneWishlist,
  toggleWishlistId,
} from "./wishlist";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(WISHLIST_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(WISHLIST_EVENT, onChange);
  };
}

function readKey(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    // 시크릿 모드 등에서 저장소를 쓸 수 없으면 빈 값
    return "";
  }
}

function writeKey(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // 저장할 수 없는 환경이면 조용히 무시 (화면은 그대로)
  }
  window.dispatchEvent(new Event(WISHLIST_EVENT));
}

const readRaw = () => readKey(WISHLIST_KEY);
const readNotice = () => readKey(WISHLIST_NOTICE_KEY);
// 서버 렌더링과 첫 hydration에서는 항상 빈 목록을 쓰고, 그다음 브라우저 저장값으로 바뀐다
const readServer = () => "";

function write(ids: string[]) {
  writeKey(WISHLIST_KEY, JSON.stringify(ids));
}

export function useWishlist() {
  const raw = useSyncExternalStore(subscribe, readRaw, readServer);
  const noticeRaw = useSyncExternalStore(subscribe, readNotice, readServer);
  const ids = useMemo(() => parseWishlist(raw, isKnownItemId), [raw]);

  // 지금 데이터에 없는 찜(삭제·비공개된 상품 등)은 저장값에서 정리하고, 정리한 개수를 한 번만 알린다.
  // 이미 예전에 다른 동작으로 지워진 항목은 알 수 없으므로 세지 않는다.
  useEffect(() => {
    const { ids: kept, removed } = pruneWishlist(readRaw(), isKnownItemId);
    if (removed.length === 0) return;
    const prevCount = parseRemovedNotice(readNotice()) ?? 0;
    write(kept);
    writeKey(WISHLIST_NOTICE_KEY, JSON.stringify({ count: prevCount + removed.length }));
  }, []);

  const toggle = useCallback((id: string) => write(toggleWishlistId(parseWishlist(readRaw(), isKnownItemId), id)), []);
  const remove = useCallback((id: string) => write(parseWishlist(readRaw(), isKnownItemId).filter((value) => value !== id)), []);
  const dismissRemovedNotice = useCallback(() => writeKey(WISHLIST_NOTICE_KEY, null), []);

  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle,
    remove,
    /** 정리해서 아직 알리지 않은 찜 개수 (없으면 null) */
    removedNotice: parseRemovedNotice(noticeRaw),
    dismissRemovedNotice,
  };
}
