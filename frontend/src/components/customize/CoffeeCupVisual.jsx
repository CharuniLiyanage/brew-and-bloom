import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

function getDrinkAppearance(product, selectedOptions) {
  const name = (product?.name || "").toLowerCase();
  const slug = (product?.slug || "").toLowerCase();
  const category = (product?.categorySlug || "").toLowerCase();

  const drink = `${name} ${slug}`;

  const options = selectedOptions.map((option) =>
    (option.name || "").toLowerCase()
  );

  const isCold =
    category === "cold-beverages" ||
    /iced|cold.brew|frappe/.test(drink);

  const isTea =
    category === "tea-infusions" ||
    /\btea\b/.test(drink);

  const hasMilk = options.some((option) =>
    option.includes("milk")
  );

  const isBlackCoffee =
    !hasMilk &&
    /espresso|americano|cold.brew/.test(drink);

  const hasExtraShot = options.some((option) =>
    option.includes("espresso shot")
  );

  const hasWhippedCream = options.some((option) =>
    option.includes("whipped cream")
  );

  const hasCaramel = options.some((option) =>
    option.includes("caramel")
  );

  const hasVanilla = options.some((option) =>
    option.includes("vanilla")
  );

  const hasHazelnut = options.some((option) =>
    option.includes("hazelnut")
  );

  const hasLemon = options.some((option) =>
    option.includes("lemon")
  );

  let liquidColor = "#A7754B";

  if (isTea) {
    liquidColor = "#B97832";
  } else if (isBlackCoffee) {
    liquidColor = "#43251A";
  } else if (drink.includes("mocha")) {
    liquidColor = "#79503A";
  } else if (options.includes("oat milk")) {
    liquidColor = "#BC9264";
  } else if (options.includes("almond milk")) {
    liquidColor = "#CDAA80";
  } else if (options.includes("soy milk")) {
    liquidColor = "#C4A078";
  } else if (options.includes("low-fat milk")) {
    liquidColor = "#BD956F";
  }

  if (hasExtraShot && !isTea) {
    liquidColor = "#69432E";
  }

  return {
    isCold,
    isTea,
    isBlackCoffee,
    hasExtraShot,
    hasWhippedCream,
    hasCaramel,
    hasVanilla,
    hasHazelnut,
    hasLemon,
    liquidColor,
  };
}

function getCupScale(size) {
  if (!size) return 0.9;

  const volume = Number(size.volumeMl);

  if (volume > 0) {
    return Math.min(
      1.12,
      Math.max(0.78, 0.8 + ((volume - 150) / 300) * 0.3)
    );
  }

  const name = (size.name || "").toLowerCase();

  if (name.includes("small")) return 0.82;
  if (name.includes("large")) return 1.12;

  return 1;
}

export default function CoffeeCupVisual({
  product,
  selectedSize,
  selectedOptions = [],
}) {
  const id = useId();
  const reduceMotion = useReducedMotion();

  const appearance = getDrinkAppearance(
    product,
    selectedOptions
  );

  const scale = getCupScale(selectedSize);

  const {
    isCold,
    isTea,
    isBlackCoffee,
    hasWhippedCream,
    hasCaramel,
    hasVanilla,
    hasHazelnut,
    hasLemon,
    liquidColor,
  } = appearance;

  const cupGradient = `${id}-cup`;
  const backgroundGradient = `${id}-background`;
  const glassGradient = `${id}-glass`;
  const glassClip = `${id}-glass-clip`;

  const showFoam = !isBlackCoffee && !isTea && !isCold;

  return (
    <svg
      viewBox="0 0 420 370"
      role="img"
      aria-label={`Illustrative preview of ${
        product?.name || "your coffee"
      }${selectedSize ? `, ${selectedSize.name}` : ""}`}
      className="h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id={cupGradient} x1="0%" x2="100%">
          <stop offset="0%" stopColor="#D6BDA3" />
          <stop offset="45%" stopColor="#FFF9EE" />
          <stop offset="75%" stopColor="#F0E1CE" />
          <stop offset="100%" stopColor="#C8AD91" />
        </linearGradient>

        <radialGradient id={backgroundGradient}>
          <stop offset="0%" stopColor="#FFFCF8" />
          <stop offset="100%" stopColor="#E8D6C2" />
        </radialGradient>

        <linearGradient id={glassGradient}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".4" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity=".04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity=".25" />
        </linearGradient>

        <clipPath id={glassClip}>
          <path d="M130 103 L290 103 L267 302 Q210 320 153 302 Z" />
        </clipPath>
      </defs>

      {/* Decorative background */}
      <circle
        cx="210"
        cy="180"
        r="156"
        fill={`url(#${backgroundGradient})`}
      />

      <circle
        cx="210"
        cy="180"
        r="142"
        fill="none"
        stroke="#C68E58"
        strokeWidth="1"
        strokeDasharray="3 8"
        opacity=".4"
      />

      <circle
        cx="70"
        cy="110"
        r="5"
        fill="#C68E58"
        opacity=".4"
      />

      <circle
        cx="350"
        cy="80"
        r="4"
        fill="#6F4E37"
        opacity=".3"
      />

      {/* Ground shadow */}
      <ellipse
        cx="210"
        cy="326"
        rx="132"
        ry="17"
        fill="#6F4E37"
        opacity=".12"
      />

      <motion.g
        initial={false}
        animate={{ scale }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: "easeOut",
        }}
        style={{
          transformOrigin: "210px 315px",
        }}
      >
        {isCold ? (
          <g>
            {/* Straw */}
            <path
              d="M245 121 L270 32"
              fill="none"
              stroke="#6F4E37"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Glass and drink */}
            <motion.path
              d="M130 103 L290 103 L267 302 Q210 320 153 302 Z"
              initial={false}
              animate={{ fill: liquidColor }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
              }}
              stroke="#BCA18A"
              strokeWidth="3"
            />

            {/* Ice cubes */}
            <g clipPath={`url(#${glassClip})`}>
              {[
                [145, 130, -12],
                [205, 122, 15],
                [174, 178, -18],
                [224, 207, 20],
              ].map(([x, y, rotation], index) => (
                <rect
                  key={index}
                  x={x}
                  y={y}
                  width="42"
                  height="42"
                  rx="8"
                  fill="#FFF9EF"
                  fillOpacity=".42"
                  stroke="#FFFFFF"
                  strokeOpacity=".45"
                  transform={`rotate(${rotation} ${
                    x + 21
                  } ${y + 21})`}
                />
              ))}
            </g>

            <path
              d="M130 103 L290 103 L267 302 Q210 320 153 302 Z"
              fill={`url(#${glassGradient})`}
            />

            <ellipse
              cx="210"
              cy="103"
              rx="80"
              ry="17"
              fill={liquidColor}
              stroke="#D9C2AA"
              strokeWidth="3"
            />

            <path
              d="M148 131 L166 280"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinecap="round"
              opacity=".28"
            />

            <text
              x="210"
              y="257"
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#FFF9EE"
            >
              BREW &amp; BLOOM
            </text>
          </g>
        ) : (
          <g>
            {/* Animated steam */}
            {[174, 210, 246].map((x, index) => (
              <motion.path
                key={x}
                d={`M${x} 96 Q${x - 20} 78 ${x} 60 T${x} 24`}
                fill="none"
                stroke="#A67B5B"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ opacity: 0.35 }}
                animate={
                  reduceMotion
                    ? { opacity: 0.35 }
                    : {
                        opacity: [0.15, 0.55, 0.15],
                        y: [0, -10, 0],
                      }
                }
                transition={{
                  duration: 3,
                  repeat: reduceMotion ? 0 : Infinity,
                  delay: index * 0.4,
                  ease: "easeInOut",
                }}
              />
            ))}

            {/* Saucer */}
            <ellipse
              cx="210"
              cy="307"
              rx="137"
              ry="21"
              fill="#C8AD91"
            />

            <ellipse
              cx="210"
              cy="300"
              rx="129"
              ry="19"
              fill="#FFF9EE"
              stroke="#DCC8B2"
              strokeWidth="2"
            />

            {/* Cup handle */}
            <path
              d="M304 163 C376 143 376 257 295 250"
              fill="none"
              stroke="#C8AD91"
              strokeWidth="23"
              strokeLinecap="round"
            />

            <path
              d="M304 163 C376 143 376 257 295 250"
              fill="none"
              stroke="#F0E1CE"
              strokeWidth="13"
              strokeLinecap="round"
            />

            {/* Cup body */}
            <path
              d="M100 143 L320 143 Q313 281 245 298 L175 298 Q107 281 100 143"
              fill={`url(#${cupGradient})`}
              stroke="#C8AD91"
              strokeWidth="2"
            />

            {/* Coffee surface */}
            <motion.ellipse
              cx="210"
              cy="143"
              rx="110"
              ry="44"
              initial={false}
              animate={{ fill: liquidColor }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
              }}
              stroke="#FFF9EE"
              strokeWidth="9"
            />

            {/* Latte art */}
            {showFoam && (
              <motion.path
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                }}
                d="M210 174 C100 128 172 104 210 134 C248 104 320 128 210 174"
                fill="#F9E8D0"
              />
            )}

            {/* Cup branding */}
            <text
              x="210"
              y="232"
              textAnchor="middle"
              fontSize="15"
              fontWeight="600"
              letterSpacing="1.5"
              fill="#6F4E37"
            >
              BREW &amp; BLOOM
            </text>

            <text
              x="210"
              y="250"
              textAnchor="middle"
              fontSize="8"
              letterSpacing="2"
              fill="#A67B5B"
            >
              EVERY SIP, A LITTLE HAPPINESS
            </text>
          </g>
        )}

        {/* Whipped cream */}
        {hasWhippedCream && (
          <motion.g
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 12,
            }}
            animate={{ opacity: 1, y: 0 }}
          >
            <path
              d={
                isCold
                  ? "M145 105 Q125 85 163 75 Q145 53 186 48 Q174 24 210 29 Q244 30 236 52 Q280 57 258 78 Q299 88 275 105 Z"
                  : "M140 144 Q119 120 161 111 Q144 88 184 82 Q174 56 210 63 Q245 65 235 88 Q279 94 260 114 Q300 125 280 144 Z"
              }
              fill="#FFF6E5"
              stroke="#E6D3B8"
              strokeWidth="2"
            />
          </motion.g>
        )}

        {/* Caramel drizzle */}
        {hasCaramel && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transform={isCold ? "translate(0 -40)" : undefined}
          >
            <path
              d="M150 130 Q188 105 270 136 M155 147 Q215 119 265 153"
              fill="none"
              stroke="#B36D29"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </motion.g>
        )}

        {/* Vanilla / hazelnut accents */}
        {(hasVanilla || hasHazelnut) && (
          <g transform={isCold ? "translate(0 -40)" : undefined}>
            {[175, 195, 220, 245].map((x, index) => (
              <circle
                key={x}
                cx={x}
                cy={137 + (index % 2) * 12}
                r="3"
                fill={hasHazelnut ? "#825132" : "#F5DEB5"}
              />
            ))}
          </g>
        )}

        {/* Lemon slice */}
        {hasLemon && (
          <g
            transform={
              isCold
                ? "translate(275 94)"
                : "translate(302 130)"
            }
          >
            <circle
              r="27"
              fill="#E9BD48"
              stroke="#C89C29"
              strokeWidth="2"
            />

            <circle r="21" fill="#FFF0A0" />

            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <line
                key={angle}
                x1="0"
                y1="0"
                x2="0"
                y2="-20"
                stroke="#DDB64B"
                strokeWidth="2"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
        )}
      </motion.g>
    </svg>
  );
}