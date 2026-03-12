
import { cn } from '@/lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import * as React from 'react';
import { motion } from 'framer-motion';

const buttonVariants = cva(
	'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 overflow-hidden',
	{
		variants: {
			variant: {
				default: 'bg-primary text-primary-foreground shadow-[0_4px_14px_0_rgba(59,130,246,0.39)] hover:shadow-[0_6px_20px_rgba(59,130,246,0.23)] hover:bg-primary/90',
				destructive: 'bg-error text-error-foreground shadow-[0_4px_14px_0_rgba(239,68,68,0.39)] hover:shadow-[0_6px_20px_rgba(239,68,68,0.23)] hover:bg-error/90',
				outline: 'border-2 border-primary/20 bg-background/50 backdrop-blur-sm shadow-sm hover:bg-primary/10 hover:text-primary hover:border-primary/40',
				secondary: 'bg-secondary text-secondary-foreground shadow-[0_4px_14px_0_rgba(139,92,246,0.39)] hover:shadow-[0_6px_20px_rgba(139,92,246,0.23)] hover:bg-secondary/90',
				ghost: 'hover:bg-primary/10 hover:text-primary',
				link: 'text-primary underline-offset-4 hover:underline',
				glass: 'bg-white/20 backdrop-blur-md border border-white/30 text-foreground hover:bg-white/30 shadow-lg',
			},
			size: {
				default: 'h-11 px-5 py-2',
				sm: 'h-9 rounded-lg px-4 text-xs',
				lg: 'h-14 rounded-2xl px-10 text-base',
				icon: 'h-11 w-11 rounded-xl',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	const Comp = asChild ? Slot : motion.button;
	return (
		<Comp
			className={cn(buttonVariants({ variant, size, className }))}
			ref={ref}
			whileHover={{ scale: 1.02 }}
			whileTap={{ scale: 0.97 }}
			{...props}
		>
			{props.children}
			{!asChild && (
				<span className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none">
					<span className="absolute inset-0 bg-white/20 opacity-0 active:opacity-100 transition-opacity duration-300" style={{ transform: 'scale(0)', active: { animation: 'ripple 0.6s linear' }}}></span>
				</span>
			)}
		</Comp>
	);
});
Button.displayName = 'Button';

export { Button, buttonVariants };
