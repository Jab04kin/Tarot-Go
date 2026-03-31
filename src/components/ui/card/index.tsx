"use client";
import React from "react";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";

import { Box } from "@/components/ui/box";

import {
  cardBodyStyle,
  cardFooterStyle,
  cardHeaderStyle,
  cardStyle,
} from "./styles";

type CardProps = React.ComponentProps<typeof Box> &
  VariantProps<typeof cardStyle> & { className?: string };

const Card = React.forwardRef<React.ComponentRef<typeof Box>, CardProps>(
  function Card(
    { className, size, variant, ...props },
    ref
  ) {
    return (
      <Box
        ref={ref}
        className={cardStyle({ size, variant, class: className })}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  React.ComponentRef<typeof Box>,
  React.ComponentProps<typeof Box> & { className?: string }
>(function CardHeader({ className, ...props }, ref) {
  return (
    <Box
      ref={ref}
      className={cardHeaderStyle({ class: className })}
      {...props}
    />
  );
});
CardHeader.displayName = "CardHeader";

const CardBody = React.forwardRef<
  React.ComponentRef<typeof Box>,
  React.ComponentProps<typeof Box> & { className?: string }
>(function CardBody({ className, ...props }, ref) {
  return (
    <Box
      ref={ref}
      className={cardBodyStyle({ class: className })}
      {...props}
    />
  );
});
CardBody.displayName = "CardBody";

const CardFooter = React.forwardRef<
  React.ComponentRef<typeof Box>,
  React.ComponentProps<typeof Box> & { className?: string }
>(function CardFooter({ className, ...props }, ref) {
  return (
    <Box
      ref={ref}
      className={cardFooterStyle({ class: className })}
      {...props}
    />
  );
});
CardFooter.displayName = "CardFooter";

export { Card, CardBody, CardFooter, CardHeader };
