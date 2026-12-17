import "./CoffeeLoader.css";

export default function CoffeeLoader({
  fullScreen = false,
  message = "Brewing something wonderful...",
  showBrand = true,
}) {
  return (
    <div
      className={`bb-loader ${
        fullScreen ? "bb-loader--fullscreen" : ""
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="bb-loader-content">
        <svg
          className="bb-loader-cup"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          <g
            fill="none"
            stroke="#C68E58"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path
              className="bb-steam bb-steam-one"
              d="M42 39 Q32 29 42 17"
            />

            <path
              className="bb-steam bb-steam-two"
              d="M58 39 Q48 29 58 17"
            />

            <path
              className="bb-steam bb-steam-three"
              d="M74 39 Q64 29 74 17"
            />
          </g>

          <path
            d="M28 48 H84 V71 Q84 94 56 94 T28 71 Z"
            fill="#6F4E37"
          />

          <path
            d="M84 54 H91 Q108 54 100 70 Q96 78 84 78"
            fill="none"
            stroke="#6F4E37"
            strokeWidth="5"
          />

          <ellipse
            cx="56"
            cy="48"
            rx="28"
            ry="6"
            fill="#C68E58"
          />

          <path
            d="M20 101 H94"
            stroke="#C68E58"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            d="M56 64
               Q49 54 43 64
               Q43 73 56 81
               Q69 73 69 64
               Q63 54 56 64"
            fill="#F5EFE6"
          />
        </svg>

        {showBrand && (
          <div className="bb-loader-brand">
            Brew &amp; Bloom
          </div>
        )}

        <p className="bb-loader-message">
          {message}
        </p>

        <div
          className="bb-loader-track"
          aria-hidden="true"
        >
          <div className="bb-loader-progress" />
        </div>
      </div>
    </div>
  );
}