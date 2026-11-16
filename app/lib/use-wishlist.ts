"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { isKnownItemId } from "../data/gifts";
import { WISHLIST_EVENT, WISHLIST_KEY, parseWishlist, toggleWishlistId } from "./wishlist";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(WISHLIST_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(WISHLIST_EVENT, onChange);
  };
}

function readRaw(): string {
  try {
    return window.localStorage.getItem(WISHLIST_KEY) ?? "";
  } catch {
    // 시크릿 모드 등에서 저장소를 쓸 수 없으면 빈 목록
    return "";
  }
}

// 서버 렌더링과 첫 hydration에서는 항상 빈 목록을 쓰고, 그다음 브라우저 저장값으로 바뀐다
const readServer = () => "";

function write(ids: string[]) {
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // 저장할 수 없는 환경이면 조용히 무시 (화면은 그대로)
  }
  window.dispatchEvent(new Event(WISHLIST_EVENT));
}

export function useWishlist() {
  const raw = useSyncExternalStore(subscribe, readRaw, readServer);
  const ids = useMemo(() => parseWishlist(raw, isKnownItemId), [raw]);

  const toggle = useCallback((id: string) => write(toggleWishlistId(parseWishlist(readRaw(), isKnownItemId), id)), []);
  const remove = useCallback(
    (id: string) => write(parseWishlist(readRaw(), isKnownItemId).filter((value) => value !== id)),
    [],
  );

  return { ids, has: (id: string) => ids.includes(id), toggle, remove };
}
