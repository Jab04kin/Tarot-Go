import type { ComponentRef, RefObject } from "react";

import type { Box } from "@/components/ui/box";
import type { ScrollViewRef } from "@/components/ui/ScrollView";

import { Platform } from "@/lib/platform";

const CHROME_H = 152;

type BoxRef = ComponentRef<typeof Box>;

function domScrollWrapIntoView(wrap: BoxRef): void {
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
  scrollRef: RefObject<ScrollViewRef | null>,
  wrapRef: RefObject<BoxRef | null>,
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

  const run = () => {
    wrap.measureLayout(
      scroll as unknown as Parameters<BoxRef["measureLayout"]>[0],
      (_x: number, y: number, _w: number, h: number) => {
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
