"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.closest("[inert]") && el.getClientRects().length > 0,
  );
}

function isUsable(el: HTMLElement | null): el is HTMLElement {
  return Boolean(el && el.isConnected && el.getClientRects().length > 0 && !el.closest("[inert]"));
}

/**
 * 모달 창(찜 목록·비교)의 접근성 처리. 창은 document.body 바로 아래(포털)에 그린다는 전제다.
 * - 열리면 창(tabIndex=-1인 dialog 요소)으로 포커스를 옮겨 창 이름을 읽게 한다.
 * - Tab·Shift+Tab은 창 안에서만 돈다. Esc로 닫는다.
 * - 창 밖의 body 자식들에 inert를 걸어 클릭·키보드·보조기기 접근을 막고, 페이지 스크롤을 잠근다.
 * - 닫히면 열었던 요소로 포커스를 돌려준다. 그 요소가 사라졌거나 보이지 않으면 fallbackFocus()로 보낸다.
 */
export function useModalDialog(
  dialogRef: RefObject<HTMLElement | null>,
  options: { onClose: () => void; fallbackFocus?: () => HTMLElement | null },
) {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // 창이 속한 body 직속 요소(포털 컨테이너)를 뺀 나머지를 inert로
    let host: HTMLElement = dialog;
    while (host.parentElement && host.parentElement !== document.body) host = host.parentElement;
    const madeInert: HTMLElement[] = [];
    for (const child of Array.from(document.body.children)) {
      if (child === host || !(child instanceof HTMLElement) || child.inert) continue;
      child.inert = true;
      madeInert.push(child);
    }

    // 배경 스크롤 잠금 (스크롤바가 사라져 화면이 밀리지 않게 보정)
    const html = document.documentElement;
    const prev = { html: html.style.overflow, body: document.body.style.overflow, pad: document.body.style.paddingRight };
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    dialog.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        optionsRef.current.onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables(dialog);
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && dialog.contains(active);
      if (event.shiftKey && (!inside || active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      for (const el of madeInert) el.inert = false;
      html.style.overflow = prev.html;
      document.body.style.overflow = prev.body;
      document.body.style.paddingRight = prev.pad;
      const target = isUsable(opener) ? opener : optionsRef.current.fallbackFocus?.() ?? null;
      if (isUsable(target)) target.focus({ preventScroll: true });
    };
  }, [dialogRef]);
}
