import { motion } from "framer-motion";

// Opacity-only transition: avoids CSS transforms on the wrapper so that
// `position: sticky` headers inside pages keep working exactly as before.
export default function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}