import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none",
  {
    variants: {
      variant: {
        primary:
          "bg-primary shadow hover:bg-blue-400 disabled:bg-blue-200 text-white",
        secondary:
          "bg-slate-900 text-primary-foreground shadow hover:bg-slate-700 disabled:bg-slate-200 text-white",
        destructive:
          "bg-red-500 text-primary-foreground shadow hover:bg-red-400 disabled:bg-red-200",
        primaryReversed: "bg-background text-primary shadow hover:bg-blue-50",
        secondaryReversed:
          "bg-background text-black hover:bg-slate-50 dark:bg-white",
        destructiveReversed: "bg-background text-red-500 hover:bg-red-50",
        outline:
          "border border-blue-100 bg-background hover:bg-blue-50 text-primary dark:border-input",
        outlineBlack:
          "border border-slate-200 bg-background hover:bg-accent text-black dark:text-white dark:border-input shadow-sm",
        ghost: "hover:bg-blue-50 text-primary",
        ghostSecondary:
          "hover:bg-slate-100 bg-transparent text-slate-900 body-medium dark:text-slate-200 dark:hover:bg-slate-800",
        link: "text-primary underline-offset-4 hover:underline",
        subtle: "text-primary bg-blue-50 hover:bg-blue-100",
        text: "text-primary !p-0 !h-auto bg-none p-0 hover:bg-none hover:text-blue-400 body-medium",
        ghostBubbling: "hover:bg-blue-50 text-primary ghost-bubbling",
      },
      size: {
        medium: "h-10 px-4 py-2 body-medium  rounded",
        sm: "h-8 px-3 column-title rounded",
        icon: "h-10 p-3",
        iconSm: "h-8 p-2",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "medium",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
