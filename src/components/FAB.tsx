import { motion } from 'framer-motion';
import Icon from './Icon';

interface FABProps {
  icon?: string;
  onClick: () => void;
}

export default function FAB({ icon = 'Plus', onClick }: FABProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.08 }}
      onClick={onClick}
      className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--gradient-start)] to-[var(--gradient-end)] text-white flex items-center justify-center shadow-xl shadow-[var(--primary-glow)] cursor-pointer z-50"
    >
      <Icon name={icon} size={22} />
    </motion.button>
  );
}
