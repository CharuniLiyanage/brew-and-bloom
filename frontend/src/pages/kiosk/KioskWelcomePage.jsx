import {
  Coffee,
  Armchair,
  Users,
  Wifi,
  Wrench,
  Clock3,
} from "lucide-react";

import useDeviceStore from "../../store/deviceStore";

export default function KioskWelcomePage() {
  const device = useDeviceStore(
    (state) => state.device
  );

  if (!device) return null;

  const unavailable =
    !device.tableActive ||
    device.operationalStatus !== "OPERATIONAL";

  return (
    <div className="relative flex min-h-screen flex-col
                    items-center justify-center overflow-hidden
                    bg-espresso p-6 text-center text-soft-white">

      {/* Background Video */}

      <div className="absolute inset-0">

        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="h-full w-full object-cover
                     opacity-100"
        >
          <source
            src="/videos/coffee-preparation.mp4"
            type="video/mp4"
          />
        </video>

        {/* Lighter Cinematic Overlay */}

        <div className="absolute inset-0
                        bg-gradient-to-b
                        from-black/25
                        via-black/15
                        to-black/50" />
      </div>

      {/* Header */}

      <header className="absolute inset-x-0 top-0 z-10
                         flex flex-wrap items-center
                         justify-between gap-4 p-6">

        <div className="flex items-center gap-3
                        drop-shadow-lg">

          <Coffee
            size={26}
            className="text-caramel"
          />

          <span className="font-semibold">
            Brew & Bloom
          </span>
        </div>

        <div className="flex items-center gap-2
                        rounded-full bg-black/30
                        px-4 py-2 text-xs
                        backdrop-blur-md">

          <Wifi
            size={15}
            className="text-sage"
          />

          Device Connected
        </div>
      </header>

      {/* Welcome Content */}

      <main className="relative z-10 w-full
                       max-w-2xl py-20">

        <Coffee
          size={75}
          strokeWidth={1.2}
          className="mx-auto text-caramel
                     drop-shadow-lg"
        />

        <p className="mt-8 text-xs uppercase
                      tracking-[0.3em] text-white
                      drop-shadow-lg">

          Your coffee journey begins here

        </p>

        <h1 className="mt-5 text-4xl font-semibold
                       leading-tight drop-shadow-xl
                       sm:text-6xl">

          Welcome to

          <span className="block text-caramel">
            Brew & Bloom
          </span>

        </h1>

        <p className="mt-5 text-sm text-white
                      drop-shadow-lg">

          Every sip, a little happiness.

        </p>

        {/* Table Information */}

        <div className="mx-auto mt-9 max-w-md
                        rounded-3xl border border-white/25
                        bg-black/25 p-6
                        backdrop-blur-md shadow-xl">

          <Armchair
            size={32}
            className="mx-auto text-caramel"
          />

          <h2 className="mt-4 text-xl font-semibold">
            {device.tableName}
          </h2>

          <p className="mt-2 text-sm text-caramel">
            Table {device.tableNumber}
          </p>

          <p className="mt-3 flex items-center
                        justify-center gap-2
                        text-xs text-white/90">

            <Users size={16} />

            {device.seatingCapacity}
            {" "}
            {device.seatingCapacity === 1
              ? "seat"
              : "seats"}

          </p>
        </div>

        {/* Table Availability */}

        {unavailable ? (

          <div className="mx-auto mt-8 max-w-md
                          rounded-2xl bg-black/35
                          p-5 backdrop-blur-md">

            <Wrench
              size={25}
              className="mx-auto text-caramel"
            />

            <p className="mt-3 font-medium">
              Table Temporarily Unavailable
            </p>

            <p className="mt-2 text-xs text-white/80">
              Please contact a member of our staff.
            </p>

          </div>

        ) : (

          <div className="mt-8 inline-flex items-center
                          gap-3 rounded-full
                          border border-caramel/40
                          bg-black/25 px-6 py-4
                          text-sm text-white
                          backdrop-blur-md">

            <Clock3
              size={19}
              className="text-caramel"
            />

            Ordering experience coming next

          </div>

        )}
      </main>

      {/* Footer */}

      <footer className="relative z-10
                         text-xs text-white/80
                         drop-shadow-lg">

        Brew & Bloom · Smart Table Experience

      </footer>
    </div>
  );
}