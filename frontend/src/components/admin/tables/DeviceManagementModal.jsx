import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Tablet,
  KeyRound,
  Copy,
  Check,
  X,
  Loader2,
  ShieldCheck,
  Wifi,
  WifiOff,
  RefreshCw,
  Clock3,
  AlertCircle,
} from "lucide-react";

import adminDeviceService from "../../../services/adminDeviceService";

export default function DeviceManagementModal({
  table,
  onClose,
  onChanged,
}) {
  const dialogRef = useRef(null);

  const busyRef = useRef(false);

  const [devices, setDevices] = useState([]);

  const [pairing, setPairing] = useState(null);

  const [remaining, setRemaining] = useState(0);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [copied, setCopied] = useState(false);

  const [confirmRevoke, setConfirmRevoke] =
    useState(null);

  const activeDevice = devices.find(
    (device) => device.status === "ACTIVE"
  );

  const loadDevices = useCallback(async () => {
    setLoading(true);

    try {
      const data =
        await adminDeviceService.getDevices(table.id);

      setDevices(data);

      if (data.some(
        (device) => device.status === "ACTIVE"
      )) {
        setPairing(null);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load registered devices."
      );
    } finally {
      setLoading(false);
    }
  }, [table.id]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    loadDevices();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [loadDevices]);

  useEffect(() => {
    if (!pairing) return;

    function updateCountdown() {
      const seconds = Math.max(
        0,
        Math.ceil(
          (Date.parse(pairing.expiresAt) - Date.now()) /
            1000
        )
      );

      setRemaining(seconds);
    }

    updateCountdown();

    const timer = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(timer);
  }, [pairing]);

  async function generateCode() {
    if (busyRef.current) return;

    busyRef.current = true;

    setBusy(true);
    setError("");
    setPairing(null);
    setCopied(false);

    try {
      const data =
        await adminDeviceService.generatePairingCode(
          table.id
        );

      setRemaining(
        Math.max(
          0,
          Math.ceil(
            (Date.parse(data.expiresAt) - Date.now()) /
              1000
          )
        )
      );

      setPairing(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to generate pairing code."
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function copyCode() {
    if (!pairing || remaining === 0) return;

    try {
      await navigator.clipboard.writeText(
        pairing.pairingCode
      );

      setCopied(true);
    } catch {
      setError(
        "Unable to copy automatically. Select and copy the code manually."
      );
    }
  }

  async function revokeDevice() {
    if (!confirmRevoke || busyRef.current) return;

    busyRef.current = true;

    setBusy(true);
    setError("");

    try {
      await adminDeviceService.revokeDevice(
        confirmRevoke.id
      );

      setConfirmRevoke(null);
      setPairing(null);

      await loadDevices();
    } catch (requestError) {
      setConfirmRevoke(null);

      setError(
        requestError.response?.data?.message ||
          "Revocation could not be confirmed. Refresh device information."
      );

      await loadDevices();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function closeModal() {
    if (busyRef.current) return;

    onClose();

    onChanged?.();
  }

  const canGenerate =
    table.active &&
    !table.occupied &&
    table.operationalStatus === "OPERATIONAL" &&
    !activeDevice &&
    !loading &&
    !busy;

  const countdown =
    `${String(Math.floor(remaining / 60)).padStart(2, "0")}:` +
    `${String(remaining % 60).padStart(2, "0")}`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="device-management-title"
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh]
                 w-[calc(100%-2rem)] max-w-xl
                 overflow-y-auto rounded-3xl
                 bg-soft-white p-0 text-espresso
                 shadow-2xl backdrop:bg-espresso/60
                 backdrop:backdrop-blur-sm"
    >

      <header className="flex items-center justify-between
                         gap-4 border-b border-border p-6">

        <div className="flex items-center gap-4">

          <div className="rounded-2xl bg-cream
                          p-3 text-coffee">

            <Tablet size={26} />
          </div>

          <div>
            <h2
              id="device-management-title"
              className="text-lg font-semibold"
            >
              Device Management
            </h2>

            <p className="mt-1 text-xs text-muted">
              {table.name} · {table.tableNumber}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Close device management"
          onClick={closeModal}
          disabled={busy}
          className="rounded-full p-2 hover:bg-cream"
        >
          <X size={21} />
        </button>
      </header>

      <div className="space-y-6 p-6">

        {error && (
          <div
            role="alert"
            className="flex gap-3 rounded-xl
                       bg-danger/10 p-4 text-xs
                       text-danger"
          >
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        <div className="flex items-center justify-between">

          <h3 className="text-sm font-semibold">
            Registered Device
          </h3>

          <button
            type="button"
            onClick={loadDevices}
            disabled={loading || busy}
            className="flex items-center gap-2
                       text-xs text-coffee"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">

            <Loader2
              size={25}
              className="animate-spin text-coffee"
            />
          </div>
        ) : activeDevice ? (
          <div className="rounded-2xl border border-border
                          bg-cream/60 p-5">

            <div className="flex items-center gap-3">

              <Tablet size={30} className="text-coffee" />

              <div className="min-w-0 flex-1">

                <p className="break-words font-semibold">
                  {activeDevice.deviceName}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Registered table screen
                </p>
              </div>

              <span className="flex items-center gap-1
                               text-xs text-coffee">

                {activeDevice.online
                  ? <Wifi size={16} />
                  : <WifiOff size={16} />}

                {activeDevice.online
                  ? "Online"
                  : "Offline"}
              </span>
            </div>

            <button
              type="button"
              disabled={busy || table.occupied}
              onClick={() =>
                setConfirmRevoke(activeDevice)
              }
              className="mt-5 w-full rounded-xl border
                         border-danger/30 py-3 text-xs
                         font-medium text-danger
                         hover:bg-danger/10
                         disabled:opacity-40"
            >
              Revoke Device
            </button>

            {confirmRevoke && (
              <div className="mt-4 rounded-xl
                              bg-soft-white p-4">

                <p className="text-xs leading-relaxed">
                  Revoke this device? Its existing credential
                  will no longer provide access.
                </p>

                <div className="mt-4 flex justify-end gap-2">

                  <button
                    type="button"
                    disabled={busy}
                    className="btn-secondary"
                    onClick={() => setConfirmRevoke(null)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    className="btn-primary"
                    onClick={revokeDevice}
                  >
                    {busy ? "Revoking..." : "Confirm"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed
                          border-border p-6 text-center">

            <Tablet
              size={38}
              className="mx-auto text-coffee-light"
            />

            <p className="mt-3 text-sm font-medium">
              No Active Device
            </p>

            <p className="mt-2 text-xs text-muted">
              Generate a pairing code to connect a screen.
            </p>
          </div>
        )}

        {!activeDevice && (
          <div className="space-y-4">

            <button
              type="button"
              onClick={generateCode}
              disabled={!canGenerate}
              className="btn-primary flex w-full
                         justify-center gap-2"
            >
              {busy ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <KeyRound size={18} />
              )}

              {pairing
                ? "Generate New Pairing Code"
                : "Generate Pairing Code"}
            </button>

            {pairing && (
              <div className="rounded-2xl bg-espresso
                              p-5 text-soft-white">

                <div className="flex items-center
                                justify-between">

                  <span className="text-xs text-caramel">
                    One-time Pairing Code
                  </span>

                  <span className="flex items-center
                                   gap-2 text-xs">

                    <Clock3 size={15} />

                    {remaining > 0
                      ? countdown
                      : "Expired"}
                  </span>
                </div>

                {remaining > 0 ? (
                  <>
                    <textarea
                      readOnly
                      value={pairing.pairingCode}
                      rows={3}
                      aria-label="Generated pairing code"
                      className="mt-4 w-full resize-none
                                 rounded-xl bg-white/10
                                 p-3 font-mono text-xs
                                 leading-relaxed"
                    />

                    <button
                      type="button"
                      onClick={copyCode}
                      className="mt-3 flex w-full
                                 items-center justify-center
                                 gap-2 rounded-xl bg-caramel
                                 py-3 text-xs font-semibold
                                 text-espresso"
                    >
                      {copied
                        ? <Check size={16} />
                        : <Copy size={16} />}

                      {copied ? "Copied" : "Copy Code"}
                    </button>
                  </>
                ) : (
                  <p className="mt-4 text-sm">
                    Generate a new code to continue.
                  </p>
                )}

                <p className="mt-4 text-xs
                              leading-relaxed text-white/60">
                  Open /kiosk/pair on the intended tablet
                  and paste this code. Generating a new code
                  invalidates the previous one.
                </p>
              </div>
            )}
          </div>
        )}

        {devices.some(
          (device) => device.status === "REVOKED"
        ) && (
          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Device History
            </h3>

            <div className="space-y-2">

              {devices
                .filter(
                  (device) => device.status === "REVOKED"
                )
                .map((device) => (
                  <div
                    key={device.id}
                    className="flex items-center gap-3
                               rounded-xl border
                               border-border p-3"
                  >
                    <Tablet
                      size={19}
                      className="text-muted"
                    />

                    <div className="min-w-0 flex-1">

                      <p className="break-words text-xs
                                    font-medium">
                        {device.deviceName}
                      </p>

                      <p className="mt-1 text-[10px]
                                    text-muted">
                        {device.revokedAt
                          ? new Date(
                              device.revokedAt
                            ).toLocaleString("en-GB")
                          : ""}
                      </p>
                    </div>

                    <span className="text-xs text-danger">
                      Revoked
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="flex items-start gap-3
                        rounded-xl bg-cream p-4">

          <ShieldCheck
            size={22}
            className="shrink-0 text-success"
          />

          <p className="text-xs leading-relaxed text-muted">
            Only one active device can be assigned to each
            table. Revoke an existing device before
            registering its replacement.
          </p>
        </div>

        <button
          type="button"
          onClick={closeModal}
          disabled={busy}
          className="btn-secondary w-full"
        >
          Done
        </button>
      </div>
    </dialog>
  );
}