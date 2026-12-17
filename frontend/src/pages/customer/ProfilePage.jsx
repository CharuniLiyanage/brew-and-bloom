
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  Gift,
  LogOut,
  ChevronRight,
  Pencil,
  LockKeyhole,
  Coffee,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  LoaderCircle,
} from "lucide-react";

import useAuthStore from "../../store/authStore";

/* ========================================
   PROFILE AVATAR
======================================== */

function ProfileAvatar({ user }) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials =
    `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`
      .toUpperCase() || "U";

  return (
    <div className="relative">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-cream bg-caramel text-3xl font-semibold text-espresso shadow-card">
        {user?.profileImageUrl && !imageFailed ? (
          <img
            src={user.profileImageUrl}
            alt="Profile"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
      </div>

      {user?.active && (
        <span
          title="Active account"
          className="absolute bottom-1 right-1 h-5 w-5 rounded-full border-4 border-cream bg-success"
        />
      )}
    </div>
  );
}

/* ========================================
   REUSABLE PROFILE FIELD
======================================== */

function ProfileField({
  label,
  name,
  value,
  icon: Icon,
  onChange,
  disabled,
  readOnly = false,
  error,
  type = "text",
  maxLength,
  placeholder,
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={name}
        className="text-sm font-medium text-coffee-dark"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-coffee"
        />

        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full rounded-xl border py-3.5 pl-12 pr-4 text-sm text-espresso outline-none transition-all duration-200 placeholder:text-muted focus:ring-2 focus:ring-caramel/30 ${
            error
              ? "border-danger focus:border-danger"
              : "border-coffee-light/30 focus:border-coffee"
          } ${
            readOnly
              ? "cursor-not-allowed bg-[#E9D9C8] pr-12"
              : disabled
                ? "cursor-default bg-[#EFE3D6]"
                : "bg-soft-white"
          }`}
        />

        {readOnly && (
          <LockKeyhole
            size={16}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-coffee"
          />
        )}
      </div>

      {error && (
        <p
          id={`${name}-error`}
          className="text-xs text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/* ========================================
   HELPER FUNCTIONS
======================================== */

function getProfileData(user) {
  return {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phoneNumber: user?.phoneNumber || "",
  };
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  });
}

/* ========================================
   PROFILE PAGE
======================================== */

export default function ProfilePage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  /* Zustand authentication state */

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const updateProfile = useAuthStore(
    (state) => state.updateProfile
  );

  const isUpdatingProfile = useAuthStore(
    (state) => state.isUpdatingProfile
  );

  const clearProfileError = useAuthStore(
    (state) => state.clearProfileError
  );

  /* Local form state */

  const [formData, setFormData] = useState(() =>
    getProfileData(user)
  );

  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  if (!user) {
    return null;
  }

  /* ========================================
     EDIT PROFILE
  ======================================== */

  const handleEdit = () => {
    if (isUpdatingProfile) return;

    setFormData(getProfileData(user));
    setErrors({});
    setMessage(null);
    clearProfileError();
    setIsEditing(true);
  };

  /* ========================================
     CANCEL EDITING
  ======================================== */

  const handleCancel = () => {
    if (isUpdatingProfile) return;

    setFormData(getProfileData(user));
    setErrors({});
    setMessage(null);
    clearProfileError();
    setIsEditing(false);
  };

  /* ========================================
     HANDLE INPUT CHANGES
  ======================================== */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setMessage(null);
    clearProfileError();
  };

  /* ========================================
     FORM VALIDATION
  ======================================== */

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.firstName.trim()) {
      nextErrors.firstName = "First name is required";
    } else if (formData.firstName.length > 100) {
      nextErrors.firstName =
        "First name must not exceed 100 characters";
    }

    if (!formData.lastName.trim()) {
      nextErrors.lastName = "Last name is required";
    } else if (formData.lastName.length > 100) {
      nextErrors.lastName =
        "Last name must not exceed 100 characters";
    }

    const phoneNumber = formData.phoneNumber.trim();

    if (
      phoneNumber &&
      !/^\+?[0-9]{7,15}$/.test(phoneNumber)
    ) {
      nextErrors.phoneNumber =
        "Please enter a valid phone number";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  /* ========================================
     SAVE PROFILE - BACKEND INTEGRATION
  ======================================== */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !isEditing ||
      useAuthStore.getState().isUpdatingProfile
    ) {
      return;
    }

    setMessage(null);
    clearProfileError();

    if (!validateForm()) return;

    const submittedSession =
      useAuthStore.getState().accessToken;

    const submittedUserId = user.id;

    const isSameSession = () => {
      const currentState = useAuthStore.getState();

      return (
        currentState.isAuthenticated &&
        currentState.accessToken === submittedSession &&
        currentState.user?.id === submittedUserId
      );
    };

    try {
      const updatedUser = await updateProfile({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phoneNumber:
          formData.phoneNumber.trim() || null,
      });

      if (!isSameSession()) return;

      setFormData(getProfileData(updatedUser));
      setErrors({});
      setIsEditing(false);

      setMessage({
        type: "success",
        text: "Your profile has been updated successfully.",
      });
    } catch (error) {
      if (!isSameSession()) return;

      const responseData = error.response?.data;
      const status = error.response?.status;

      if (responseData?.validationErrors) {
        const fieldErrors = {};

        ["firstName", "lastName", "phoneNumber"].forEach(
          (field) => {
            const fieldError =
              responseData.validationErrors[field];

            if (typeof fieldError === "string") {
              fieldErrors[field] = fieldError;
            }
          }
        );

        setErrors(fieldErrors);
      }

      let errorMessage =
        "Unable to update your profile. Please try again.";

      if (status === 400) {
        errorMessage =
          "Please check your information and try again.";
      } else if (status === 401) {
        errorMessage =
          "Your session has expired. Please sign in again.";
      } else if (status === 403) {
        errorMessage =
          "You do not have permission to update this profile.";
      } else if (status === 409) {
        errorMessage =
          "Your profile could not be updated because of a data conflict.";
      } else if (!error.response) {
        errorMessage =
          "The profile update could not be confirmed. Please check your connection and refresh before retrying.";
      }

      setMessage({
        type: "error",
        text: errorMessage,
      });
    }
  };

  /* ========================================
     LOGOUT
  ======================================== */

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const displayedData = isEditing
    ? formData
    : getProfileData(user);

  const upcomingLinks = [
    {
      label: "Security Settings",
      icon: ShieldCheck,
    },
  ];

  /* ========================================
     PAGE DESIGN
  ======================================== */

  return (
    <section className="min-h-screen bg-linear-to-br from-[#F5EFE6] via-[#E9D9C8] to-[#DCC5AE] py-10 md:py-16">
      <div className="section-container">

        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex items-center gap-2 text-xs text-coffee sm:text-sm"
        >
          <Link
            to="/"
            className="transition-colors hover:text-espresso"
          >
            Home
          </Link>

          <ChevronRight size={14} />

          <span className="font-medium text-espresso">
            My Account
          </span>
        </nav>

        {/* Page heading */}

        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 15 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <div className="mb-3 flex items-center gap-2">
            <Coffee
              size={18}
              className="text-coffee"
            />

            <span className="section-eyebrow">
              Your coffee journey
            </span>
          </div>

          <h1 className="text-3xl font-semibold text-espresso md:text-5xl">
            My Account
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-coffee md:text-base">
            A little space for you and your coffee journey.
            Manage your personal information and make
            every visit a little more special.
          </p>
        </motion.div>

        <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-8">

          {/* ========================================
              ACCOUNT SIDEBAR
          ======================================== */}

          <motion.aside
            initial={
              reduceMotion ? false : { opacity: 0, y: 15 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="overflow-hidden rounded-3xl border border-coffee-light/30 bg-coffee-dark text-cream shadow-premium lg:sticky lg:top-28"
          >
            {/* Decorative banner */}

            <div className="relative h-28 overflow-hidden bg-espresso">
              <Coffee
                size={140}
                strokeWidth={0.7}
                className="absolute -right-5 -top-6 rotate-12 text-caramel/20"
              />

              <div className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-caramel/20 blur-2xl" />
            </div>

            {/* Customer details */}

            <div className="relative -mt-12 flex flex-col items-center px-5 pb-6 text-center">
              <ProfileAvatar
                key={user.profileImageUrl || user.id}
                user={user}
              />

              <h2 className="mt-4 max-w-full break-words text-lg font-semibold text-soft-white">
                {user.firstName} {user.lastName}
              </h2>

              <p className="mt-1 max-w-full break-all text-xs text-cream/80">
                {user.email}
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-caramel/30 bg-coffee px-3 py-1.5 text-xs font-medium text-cream">
                <Coffee
                  size={13}
                  className="text-caramel"
                />
                Coffee Lover
              </span>
            </div>

            {/* Account navigation */}

            <div className="border-t border-caramel/20 px-4 py-5">
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-caramel">
                Account menu
              </p>

              <div className="space-y-2">

                <div
                  aria-current="page"
                  className="flex items-center gap-3 rounded-xl bg-caramel px-3 py-3.5 text-sm font-semibold text-espresso shadow-soft"
                >
                  <UserRound size={18} />

                  <span className="flex-1">
                    Personal Information
                  </span>

                  <ChevronRight size={15} />
                </div>

                <Link
                  to="/my-reservations"
                  className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm text-cream transition-colors hover:bg-espresso/50"
                >
                  <CalendarDays
                    size={18}
                    className="text-caramel"
                  />

                  <span className="flex-1">
                    My Reservations
                  </span>

                  <ChevronRight size={15} />
                </Link>

                <Link to="/loyalty" className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm text-cream transition-colors hover:bg-espresso/50">
                  <Gift size={18} className="text-caramel" /><span className="flex-1">Loyalty Rewards</span><ChevronRight size={15} />
                </Link>

                {upcomingLinks.map(({ label, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm text-cream/75"
                  >
                    <Icon
                      size={18}
                      className="text-caramel/80"
                    />

                    <span className="flex-1">
                      {label}
                    </span>

                    <span className="rounded-full bg-espresso/50 px-2 py-1 text-[9px] font-medium text-cream">
                      Soon
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sign out */}

            <div className="border-t border-caramel/20 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-medium text-[#F0B7A5] transition-colors hover:bg-espresso/50"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </motion.aside>

          {/* ========================================
              MAIN PROFILE CONTENT
          ======================================== */}

          <div className="min-w-0 space-y-6">

            {/* Welcome card */}

            <div className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-espresso via-coffee-dark to-coffee p-6 text-soft-white shadow-premium sm:p-8">
              <Coffee
                size={190}
                strokeWidth={0.6}
                className="absolute -bottom-14 -right-8 -z-10 rotate-12 text-caramel/20"
              />

              <div className="absolute -right-12 -top-16 -z-10 h-48 w-48 rounded-full bg-caramel/10 blur-3xl" />

              <p className="text-xs font-medium uppercase tracking-widest text-caramel">
                Welcome back
              </p>

              <h2 className="mt-3 break-words text-2xl font-semibold sm:text-3xl">
                Hello, {user.firstName}!
              </h2>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-cream/85">
                Good coffee, lovely moments, and a little
                happiness. We're glad you're here.
              </p>
            </div>

            {/* ========================================
                PERSONAL INFORMATION
            ======================================== */}

            <motion.div
              initial={
                reduceMotion ? false : { opacity: 0, y: 15 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="rounded-3xl border border-coffee-light/30 bg-cream p-5 shadow-card sm:p-8"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-coffee text-cream shadow-soft">
                    <UserRound size={22} />
                  </div>

                  <h2 className="text-xl font-semibold text-espresso">
                    Personal Information
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-coffee">
                    Keep your personal details up to date.
                  </p>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEdit}
                    disabled={isUpdatingProfile}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-coffee px-5 py-3 text-sm font-medium text-cream transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Pencil size={15} />
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="my-6 border-t border-coffee-light/25" />

              {/* Success and error messages */}

              {message && (
                <div
                  role={
                    message.type === "error"
                      ? "alert"
                      : "status"
                  }
                  className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-sm ${
                    message.type === "success"
                      ? "border-success/30 bg-success/10 text-success"
                      : "border-danger/30 bg-danger/10 text-danger"
                  }`}
                >
                  {message.type === "success" ? (
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0"
                    />
                  ) : (
                    <AlertCircle
                      size={20}
                      className="mt-0.5 shrink-0"
                    />
                  )}

                  <p className="flex-1">
                    {message.text}
                  </p>

                  <button
                    type="button"
                    aria-label="Dismiss message"
                    onClick={() => setMessage(null)}
                    className="shrink-0 opacity-70 hover:opacity-100"
                  >
                    <X size={17} />
                  </button>
                </div>
              )}

              {/* Profile form */}

              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isUpdatingProfile}
              >
                <div className="grid gap-5 sm:grid-cols-2">

                  <ProfileField
                    label="First Name"
                    name="firstName"
                    value={displayedData.firstName}
                    icon={UserRound}
                    onChange={handleChange}
                    disabled={
                      !isEditing || isUpdatingProfile
                    }
                    maxLength={100}
                    error={errors.firstName}
                  />

                  <ProfileField
                    label="Last Name"
                    name="lastName"
                    value={displayedData.lastName}
                    icon={UserRound}
                    onChange={handleChange}
                    disabled={
                      !isEditing || isUpdatingProfile
                    }
                    maxLength={100}
                    error={errors.lastName}
                  />

                  <div className="sm:col-span-2">
                    <ProfileField
                      label="Email Address"
                      name="email"
                      value={user.email || ""}
                      icon={Mail}
                      type="email"
                      readOnly
                    />

                    <p className="mt-2 text-xs text-coffee">
                      Your email address cannot be changed here.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <ProfileField
                      label="Phone Number (Optional)"
                      name="phoneNumber"
                      value={displayedData.phoneNumber}
                      icon={Phone}
                      type="tel"
                      onChange={handleChange}
                      disabled={
                        !isEditing || isUpdatingProfile
                      }
                      maxLength={20}
                      placeholder={
                        isEditing
                          ? "+94771234567"
                          : "Not provided"
                      }
                      error={errors.phoneNumber}
                    />
                  </div>
                </div>

                {/* Form actions */}

                {isEditing && (
                  <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-coffee-light/25 pt-6">

                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={isUpdatingProfile}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-coffee px-6 py-3.5 text-sm font-medium text-coffee transition-colors hover:bg-coffee/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-coffee px-7 py-3.5 text-sm font-semibold text-soft-white shadow-soft transition-colors hover:bg-espresso disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isUpdatingProfile ? (
                        <>
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save Changes
                        </>
                      )}
                    </button>

                  </div>
                )}
              </form>
            </motion.div>

            {/* ========================================
                ACCOUNT INFORMATION
            ======================================== */}

            <div className="rounded-3xl border border-coffee-light/30 bg-coffee p-5 text-cream shadow-card sm:p-8">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-caramel text-espresso">
                <ShieldCheck size={23} />
              </div>

              <h2 className="text-xl font-semibold text-soft-white">
                Account Information
              </h2>

              <p className="mt-2 text-sm text-cream/85">
                Details about your Brew & Bloom account.
              </p>

              <div className="my-6 border-t border-caramel/25" />

              <div className="grid gap-4 sm:grid-cols-2">

                {/* Account type */}

                <div className="rounded-2xl border border-caramel/15 bg-coffee-dark p-4">
                  <div className="mb-3 flex items-center gap-2 text-cream/85">
                    <UserRound
                      size={17}
                      className="text-caramel"
                    />
                    <span className="text-xs">
                      Account Type
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-soft-white">
                    Customer
                  </p>
                </div>

                {/* Account status */}

                <div className="rounded-2xl border border-caramel/15 bg-coffee-dark p-4">
                  <div className="mb-3 flex items-center gap-2 text-cream/85">
                    <ShieldCheck
                      size={17}
                      className="text-caramel"
                    />
                    <span className="text-xs">
                      Account Status
                    </span>
                  </div>

                  <p
                    className={`flex items-center gap-2 text-sm font-semibold ${
                      user.active
                        ? "text-[#C5D9B3]"
                        : "text-[#F0B7A5]"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-current" />

                    {user.active ? "Active" : "Inactive"}
                  </p>
                </div>

                {/* Email verification */}

                <div className="rounded-2xl border border-caramel/15 bg-coffee-dark p-4">
                  <div className="mb-3 flex items-center gap-2 text-cream/85">
                    <Mail
                      size={17}
                      className="text-caramel"
                    />
                    <span className="text-xs">
                      Email Verification
                    </span>
                  </div>

                  <p
                    className={`flex items-center gap-2 text-sm font-semibold ${
                      user.emailVerified
                        ? "text-[#C5D9B3]"
                        : "text-[#F2C38C]"
                    }`}
                  >
                    {user.emailVerified ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertCircle size={16} />
                    )}

                    {user.emailVerified
                      ? "Verified"
                      : "Not verified"}
                  </p>
                </div>

                {/* Member since */}

                <div className="rounded-2xl border border-caramel/15 bg-coffee-dark p-4">
                  <div className="mb-3 flex items-center gap-2 text-cream/85">
                    <CalendarDays
                      size={17}
                      className="text-caramel"
                    />
                    <span className="text-xs">
                      Member Since
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-soft-white">
                    {formatDate(user.createdAt)}
                  </p>
                </div>

              </div>
            </div>

            {/* ========================================
                EXPLORE MENU CARD
            ======================================== */}

            <div className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-coffee-light/30 bg-caramel p-6 shadow-card">

              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-coffee-dark text-cream">
                  <Coffee size={23} />
                </div>

                <div>
                  <h3 className="font-semibold text-espresso">
                    Time for a coffee?
                  </h3>

                  <p className="mt-1 text-xs text-coffee-dark">
                    Discover your next favourite brew.
                  </p>
                </div>
              </div>

              <Link
                to="/menu"
                className="btn-primary"
              >
                Explore Menu
                <ChevronRight size={16} />
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
