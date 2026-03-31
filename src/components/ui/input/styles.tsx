import { tva } from "@gluestack-ui/utils/nativewind-utils";

export const inputFieldStyle = tva({
  base: "flex-row items-center w-full overflow-hidden border border-input bg-background data-[disabled=true]:opacity-40 data-[focus=true]:border-ring data-[invalid=true]:border-destructive",
  variants: {
    variant: {
      outline: "rounded-md border",
      rounded: "rounded-full border",
      underlined: "rounded-none border-0 border-b",
    },
    size: {
      sm: "h-9",
      md: "h-10",
      lg: "h-12",
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
});

export const inputSlotStyle = tva({
  base: "items-center justify-center",
  variants: {
    size: {
      sm: "px-2",
      md: "px-3",
      lg: "px-3",
    },
  },
});

export const inputIconStyle = tva({
  base: "fill-none text-muted-foreground",
  variants: {
    size: {
      sm: "h-3.5 w-3.5",
      md: "h-4 w-4",
      lg: "h-5 w-5",
    },
  },
});

export const inputTextStyle = tva({
  base: "flex-1 text-foreground placeholder:text-muted-foreground data-[disabled=true]:text-muted-foreground",
  variants: {
    size: {
      sm: "text-sm px-2 py-1.5",
      md: "text-sm px-3 py-2",
      lg: "text-base px-3 py-2",
    },
  },
});
