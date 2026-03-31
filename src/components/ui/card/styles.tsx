import { tva } from "@gluestack-ui/utils/nativewind-utils";

export const cardStyle = tva({
  base: "flex flex-col rounded-xl border border-border bg-card text-foreground",
  variants: {
    size: {
      sm: "gap-2 p-3",
      md: "gap-3 p-4",
      lg: "gap-4 p-6",
    },
    variant: {
      elevated: "shadow-md",
      outline: "bg-transparent shadow-none",
      ghost: "border-transparent bg-transparent shadow-none",
      filled: "border-transparent bg-muted shadow-none",
    },
  },
  defaultVariants: {
    size: "md",
    variant: "elevated",
  },
});

export const cardHeaderStyle = tva({
  base: "flex flex-col gap-1.5",
});

export const cardBodyStyle = tva({
  base: "flex flex-col gap-2",
});

export const cardFooterStyle = tva({
  base: "flex flex-row flex-wrap items-center gap-2",
});
