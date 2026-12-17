import { useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Coffee,
  Tablet,
  KeyRound,
  ShieldCheck,
  Loader2,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";

export default function DevicePairingPage() {
  const navigate = useNavigate();

  const [deviceName, setDeviceName] = useState("");

  const [pairingCode, setPairingCode] = useState("");

  const {
    device,
    credential,
    initialized,
    isPairing,
    pairingError,
    pairDevice,
  } = useDeviceStore();

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center
                      justify-center bg-cream">

        <Loader2
          size={32}
          className="animate-spin text-coffee"
        />
      </div>
    );
  }

  if (credential && device) {
    return <Navigate to="/kiosk" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!deviceName.trim() || !pairingCode.trim()) {
      return;
    }

    const result = await pairDevice({
      deviceName: deviceName.trim(),
      pairingCode: pairingCode.trim(),
    });

    if (result.success) {
      navigate("/kiosk", { replace: true });
    }
  }

  return (
    <div className="grid min-h-screen bg-cream
                    lg:grid-cols-2">

      {/* Brand Panel */}

      <section className="relative flex min-h-[260px]
                          flex-col items-center justify-center
                          overflow-hidden bg-espresso
                          p-10 text-center text-soft-white">

        <div className="absolute -right-24 -top-24
                        h-96 w-96 rounded-full
                        bg-caramel/10" />

        <div className="absolute -bottom-20 -left-20
                        h-80 w-80 rounded-full border
                        border-caramel/20" />

        <Coffee
          size={80}
          strokeWidth={1.2}
          className="relative text-caramel"
        />

        <h1 className="relative mt-6 text-3xl
                       font-semibold lg:text-5xl">
          Brew & Bloom
        </h1>

        <p className="relative mt-4 text-sm
                      uppercase tracking-[0.25em]
                      text-caramel">
          Smart Table Experience
        </p>

        <p className="relative mt-6 max-w-sm
                      text-sm leading-relaxed text-white/60">
          Every sip, a little happiness.
        </p>
      </section>

      {/* Pairing Form */}

      <section className="flex items-center
                          justify-center p-6 sm:p-12">

        <div className="w-full max-w-lg">

          <div className="inline-flex rounded-2xl
                          bg-coffee/10 p-4 text-coffee">

            <Tablet size={30} />
          </div>

          <h2 className="mt-6 text-3xl font-semibold
                         text-espresso">
            Register Table Screen
          </h2>

          <p className="mt-3 text-sm leading-relaxed
                        text-muted">
            Connect this device to a café table using
            a pairing code provided by your administrator.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-6"
          >

            {pairingError && (
              <div
                role="alert"
                className="flex items-start gap-3
                           rounded-xl bg-danger/10
                           p-4 text-sm text-danger"
              >
                <AlertCircle size={19} />
                {pairingError}
              </div>
            )}

            <div>
              <label
                htmlFor="device-name"
                className="mb-2 block text-sm font-medium"
              >
                Device Name
              </label>

              <div className="relative">

                <Tablet
                  size={18}
                  className="absolute left-4 top-1/2
                             -translate-y-1/2 text-muted"
                />

                <input
                  id="device-name"
                  value={deviceName}
                  onChange={(event) =>
                    setDeviceName(event.target.value)
                  }
                  className="input-field pl-11"
                  placeholder="e.g. Indoor Table Tablet"
                  maxLength={100}
                  required
                  disabled={isPairing}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pairing-code"
                className="mb-2 block text-sm font-medium"
              >
                Pairing Code
              </label>

              <div className="relative">

                <KeyRound
                  size={18}
                  className="absolute left-4 top-1/2
                             -translate-y-1/2 text-muted"
                />

                <input
                  id="pairing-code"
                  type="password"
                  value={pairingCode}
                  onChange={(event) =>
                    setPairingCode(event.target.value)
                  }
                  className="input-field pl-11"
                  placeholder="Paste your pairing code"
                  maxLength={150}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  disabled={isPairing}
                />
              </div>

              <p className="mt-2 text-xs text-muted">
                Pairing codes expire after 5 minutes.
              </p>
            </div>

            <button
              type="submit"
              disabled={isPairing}
              className="btn-primary flex w-full
                         justify-center gap-3 py-4"
            >
              {isPairing ? (
                <Loader2
                  size={20}
                  className="animate-spin"
                />
              ) : (
                <ArrowRight size={20} />
              )}

              {isPairing
                ? "Connecting Device..."
                : "Connect Device"}
            </button>
          </form>

          <div className="mt-8 flex items-start gap-3
                          rounded-2xl border border-border
                          bg-soft-white p-4">

            <ShieldCheck
              size={23}
              className="shrink-0 text-success"
            />

            <p className="text-xs leading-relaxed text-muted">
              This setup is intended for authorized café
              staff. Once connected, this screen will be
              assigned to its registered table.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}