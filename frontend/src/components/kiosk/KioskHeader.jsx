import {
  Coffee,
  Users,
  Wifi,
  WifiOff,
  Armchair,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";
import useTableSessionStore from "../../store/tableSessionStore";

export default function KioskHeader() {
  const device = useDeviceStore(
    (state) => state.device
  );

  const connectionError = useDeviceStore(
    (state) => state.connectionError
  );

  const session = useTableSessionStore(
    (state) => state.session
  );

  const connected = Boolean(
    device && !connectionError
  );

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#2D1B14] text-white shadow-lg">
      <div className="mx-auto flex w-full min-w-0 max-w-[1600px] flex-wrap items-center justify-between gap-3 px-3 py-3 md:px-6">

        {/* Brand */}

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#C68E58]/15 text-[#C68E58]">
            <Coffee size={27} />
          </div>

          <div>
            <h1 className="text-base font-semibold tracking-tight sm:text-lg md:text-xl">
              Brew & Bloom
            </h1>

            <p className="hidden text-xs text-[#D7B89C] sm:block">
              Every sip, a little happiness.
            </p>
          </div>
        </div>

        {/* Table information */}

        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 md:gap-4">

          <div className="flex min-w-0 items-center gap-2 sm:gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">

            <Armchair
              size={22}
              className="text-[#C68E58]"
            />

            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#D7B89C]">
                Your table
              </p>

              <p className="font-semibold">
                {session?.tableNumber ||
                  device?.tableNumber ||
                  "—"}
              </p>
            </div>
          </div>

          {session && (
            <div className="flex min-w-0 items-center gap-2 sm:gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 py-2">

              <Users
                size={22}
                className="text-[#C68E58]"
              />

              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#D7B89C]">
                  Guests
                </p>

                <p className="font-semibold">
                  {session.guestCount}
                </p>
              </div>
            </div>
          )}

          {/* Connection status */}

          <div
            role="status"
            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs ${
              connected
                ? "bg-green-500/10 text-green-300"
                : "bg-red-500/10 text-red-300"
            }`}
          >
            {connected ? (
              <Wifi size={15} />
            ) : (
              <WifiOff size={15} />
            )}

            <span className="hidden lg:inline">
              {connected
                ? "Device connected"
                : "Disconnected"}
            </span>

            <span className="sr-only lg:hidden">
              {connected
                ? "Device connected"
                : "Disconnected"}
            </span>
          </div>

        </div>
      </div>
    </header>
  );
}