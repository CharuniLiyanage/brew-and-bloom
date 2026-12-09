import { Coffee } from "lucide-react";
import { motion } from "framer-motion";

export default function App() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-cream px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center"
      >
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-coffee text-cream">
          <Coffee size={48} strokeWidth={1.5} />
        </div>

        <p className="mb-3 text-xs font-semibold tracking-[0.4em] text-coffee">
          COFFEE • CAFÉ
        </p>

        <h1 className="text-5xl font-bold text-espresso md:text-7xl">
          Brew & Bloom
        </h1>

        <div className="mx-auto my-6 h-px w-24 bg-caramel" />

        <p className="font-heading text-xl italic text-coffee">
          Every sip, a little happiness.
        </p>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-sage/25 px-5 py-2 text-sm text-espresso">
          <span className="h-2 w-2 rounded-full bg-green-600" />
          Frontend initialized successfully
        </div>
      </motion.div>
    </main>
  );
}