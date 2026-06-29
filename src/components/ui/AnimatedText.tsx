import { motion } from "framer-motion";
import { cn } from "../../utils";
import { staggerContainer, staggerItem } from "../../animations";
import { useScrollReveal } from "../../hooks";

interface AnimatedTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
}

function AnimatedText({ text, as: Tag = "p", className }: AnimatedTextProps) {
  const { ref: revealRef, isVisible } = useScrollReveal();
  const words = text.split(" ");

  return (
    <motion.div
      ref={revealRef}
      variants={staggerContainer}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
      className={cn("inline", className)}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          variants={staggerItem}
          className="inline-block mr-[0.25em]"
        >
          <Tag className="inline">{word}</Tag>
        </motion.span>
      ))}
    </motion.div>
  );
}

export { AnimatedText };
export type { AnimatedTextProps };
