import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function OnlineStatus() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-0 left-0 right-0 z-50 bg-warning text-warning-foreground px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium"
        >
          <WifiOff className="h-4 w-4" />
          <span>You're offline. Changes will be saved locally and synced when connection is restored.</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OnlineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <div className="flex items-center gap-2 text-sm">
      {isOnline ? (
        <>
          <div className="h-2 w-2 rounded-full bg-status-online animate-pulse" />
          <span className="text-muted-foreground">Online</span>
        </>
      ) : (
        <>
          <div className="h-2 w-2 rounded-full bg-status-offline" />
          <span className="text-muted-foreground">Offline</span>
        </>
      )}
    </div>
  );
}
