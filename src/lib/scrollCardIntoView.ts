import type { RefObject } from "react";
import { findNodeHandle, Platform, ScrollView, View } from "react-native";

const CHROME_H = 152;

function domScrollWrapIntoView(wrap: View): void {
  const el = wrap as unknown as HTMLElement | null;
  if (el && typeof el.scrollIntoView === "function") {
    el.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: "smooth",
    });
  }
}

export function scrollCardBlockIntoView(
  scrollRef: RefObject<ScrollView | null>,
  wrapRef: RefObject<View | null>,
  windowHeight: number
): void {
  const scroll = scrollRef.current;
  const wrap = wrapRef.current;
  if (!scroll || !wrap) return;

  if (Platform.OS === "web") {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        domScrollWrapIntoView(wrap);
      });
    });
    return;
  }

  const viewportH = Math.max(280, windowHeight - CHROME_H);
  const sh = findNodeHandle(scroll);
  if (sh == null) return;

  const run = () => {
    wrap.measureLayout(
      sh,
      (_x, y, _w, h) => {
        const yTarget = y + h / 2 - viewportH / 2;
        scroll.scrollTo({ y: Math.max(0, yTarget), animated: true });
      },
      () => {}
    );
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(run);
  });
}
