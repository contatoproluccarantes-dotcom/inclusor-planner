import { useState } from "react";
import { useOutlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import PageTransition from "@/components/PageTransition";

// Freezes the matched child route's element so it keeps rendering the
// outgoing page during the exit animation (AnimatePresence keeps the old
// subtree mounted, and this state preserves its original content).
function AnimatedOutlet() {
  const o = useOutlet();
  const [outlet] = useState(o);
  return outlet;
}

export default function AnimatedLayout() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <AnimatedOutlet />
      </PageTransition>
    </AnimatePresence>
  );
}