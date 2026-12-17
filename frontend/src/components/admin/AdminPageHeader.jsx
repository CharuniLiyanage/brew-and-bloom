
import { Link } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";

export default function AdminPageHeader({
  title,
  description,
  eyebrow,
  icon: Icon,
  actionLabel,
  actionIcon: ActionIcon = Plus,
  onAction,
  actionTo,
  actionDisabled = false,
  backTo,
  backLabel = "Go back",
  children,
  className = "",
}) {
  const actionClasses = `
    inline-flex min-h-[44px] items-center
    justify-center gap-2 rounded-xl
    bg-coffee px-5 py-3
    text-xs font-semibold text-soft-white
    shadow-soft transition-all duration-200
    hover:bg-espresso hover:shadow-card
    disabled:cursor-not-allowed
    disabled:opacity-50
    sm:text-sm
  `;

  const renderActionContent = () => (
    <>
      {ActionIcon && (
        <ActionIcon
          size={18}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      )}

      <span>{actionLabel}</span>
    </>
  );

  return (
    <section className={`min-w-0 ${className}`}>

      {/* Optional Back Navigation */}
      {backTo && (
        <Link
          to={backTo}
          className="mb-5 inline-flex items-center gap-2
            rounded-md text-xs font-medium text-muted
            transition-colors hover:text-coffee"
        >
          <ArrowLeft
            size={16}
            strokeWidth={1.8}
            aria-hidden="true"
          />

          {backLabel}
        </Link>
      )}

      <div
        className="flex flex-col gap-5
          sm:flex-row sm:items-end
          sm:justify-between"
      >

        {/* Page Information */}
        <div className="min-w-0 flex-1">

          {/* Section Label and Icon */}
          {(eyebrow || Icon) && (
            <div className="mb-3 flex items-center gap-3">

              {Icon && (
                <div
                  className="flex h-10 w-10 shrink-0
                    items-center justify-center rounded-xl
                    bg-coffee/10 text-coffee"
                >
                  <Icon
                    size={21}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>
              )}

              {eyebrow && (
                <p
                  className="text-[10px] font-semibold
                    uppercase tracking-[0.18em]
                    text-coffee-light"
                >
                  {eyebrow}
                </p>
              )}

            </div>
          )}

          {/* Page Title */}
          <h2
            className="break-words text-2xl font-semibold
              leading-tight tracking-tight text-espresso
              sm:text-3xl lg:text-[32px]"
          >
            {title}
          </h2>

          {/* Page Description */}
          {description && (
            <p
              className="mt-2 max-w-2xl text-xs
                leading-relaxed text-muted sm:text-sm"
            >
              {description}
            </p>
          )}
        </div>

        {/* Page Actions */}
        {(children ||
          (actionLabel && (actionTo || onAction))) && (
          <div
            className="flex shrink-0 flex-wrap
              items-center gap-3"
          >

            {/* Additional Custom Actions */}
            {children}

            {/* Primary Action */}
            {actionLabel && actionTo ? (
              actionDisabled ? (
                <button
                  type="button"
                  disabled
                  className={actionClasses}
                >
                  {renderActionContent()}
                </button>
              ) : (
                <Link
                  to={actionTo}
                  className={actionClasses}
                >
                  {renderActionContent()}
                </Link>
              )
            ) : (
              actionLabel &&
              onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  disabled={actionDisabled}
                  className={actionClasses}
                >
                  {renderActionContent()}
                </button>
              )
            )}

          </div>
        )}

      </div>

      {/* Bottom Divider */}
      <div className="mt-6 border-b border-border/80" />

    </section>
  );
}
