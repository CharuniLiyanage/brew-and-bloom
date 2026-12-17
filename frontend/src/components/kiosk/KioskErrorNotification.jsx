import Notification from "../common/Notification";

export default function KioskErrorNotification({
  message,
  onDismiss,
  onRetry,
  isRetrying = false,
  needsRefresh = false,
}) {
  if (!message) return null;

  return (
    <div
      className="
        fixed left-1/2 top-24 z-[90]
        w-[calc(100%-32px)] max-w-lg
        -translate-x-1/2
      "
    >
      <Notification
        type={needsRefresh ? "warning" : "error"}
        title={
          needsRefresh
            ? "Cart refresh required"
            : "Something went wrong"
        }
        message={message}
        onDismiss={onDismiss}
        onAction={onRetry}
        isProcessing={isRetrying}
        actionLabel={
          isRetrying
            ? "Refreshing..."
            : needsRefresh
              ? "Refresh Cart"
              : "Try Again"
        }
      />
    </div>
  );
}