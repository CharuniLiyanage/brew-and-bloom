
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { motion, useReducedMotion } from "framer-motion";

import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Coffee,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import Logo from "../../components/common/Logo";
import useAuthStore from "../../store/authStore";

import {
  getAuthDestination,
  getAuthNavigationState,
} from "../../utils/authNavigation";

const REGISTER_IMAGE =
  `${import.meta.env.BASE_URL}images/register-bg.jpg`;

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

function FormField({
  name,
  label,
  icon: Icon,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  autoComplete,
  maxLength,
  optional = false,
  showPassword,
  onTogglePassword,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-medium text-espresso"
      >
        {label}

        {optional && (
          <span className="ml-1 text-xs font-normal text-muted">
            (Optional)
          </span>
        )}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          id={name}
          name={name}
          type={
            onTogglePassword
              ? showPassword
                ? "text"
                : "password"
              : type
          }
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          maxLength={maxLength}
          required={!optional}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${name}-error` : undefined
          }
          className={`input-field pl-12 ${
            onTogglePassword ? "pr-12" : ""
          } ${error ? "border-danger" : ""}`}
        />

        {onTogglePassword && (
          <button
            type="button"
            onClick={onTogglePassword}
            aria-label={
              showPassword
                ? `Hide ${label.toLowerCase()}`
                : `Show ${label.toLowerCase()}`
            }
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-coffee"
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        )}
      </div>

      {error && (
        <p
          id={`${name}-error`}
          className="mt-2 text-xs text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function RegisterPage() {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();

  const register = useAuthStore((state) => state.register);
  const googleLogin = useAuthStore((state) => state.googleLogin);
  const isLoading = useAuthStore((state) => state.isLoading);

  const submitting = useRef(false);

  const [registrationMethod, setRegistrationMethod] =
    useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const busy = isLoading || registrationMethod !== null;

  // Password strength validation

  const passwordChecks = [
    {
      label: "At least 8 characters",
      valid: formData.password.length >= 8,
    },
    {
      label: "Uppercase and lowercase letters",
      valid:
        /[A-Z]/.test(formData.password) &&
        /[a-z]/.test(formData.password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(formData.password),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9\s]/.test(formData.password),
    },
  ];

  const passwordScore = passwordChecks.filter(
    (check) => check.valid
  ).length;

  const strengthLabels = [
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ];

  const strengthColors = [
    "bg-border",
    "bg-danger",
    "bg-warning",
    "bg-caramel",
    "bg-success",
  ];

  // Handle input changes

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    setMessage(null);
  };

  // Validate registration form

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required.";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (
      formData.phoneNumber.trim() &&
      !/^\+?[0-9]{7,15}$/.test(
        formData.phoneNumber.trim()
      )
    ) {
      newErrors.phoneNumber =
        "Enter a valid phone number.";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length < 8) {
      newErrors.password =
        "Password must contain at least 8 characters.";
    } else if (formData.password.length > 64) {
      newErrors.password =
        "Password cannot exceed 64 characters.";
    } else if (
      new TextEncoder().encode(formData.password).length > 72
    ) {
      newErrors.password =
        "Password exceeds the supported byte limit.";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword =
        "Please confirm your password.";
    } else if (
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Email and password registration

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      submitting.current ||
      useAuthStore.getState().isLoading
    ) {
      return;
    }

    setMessage(null);

    if (!validateForm()) return;

    submitting.current = true;
    setRegistrationMethod("email");

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phoneNumber: formData.phoneNumber.trim() || null,
      password: formData.password,
    };

    try {
      await register(payload);

      setFormData(initialForm);

      navigate("/login", {
        replace: true,
        state: {
          ...getAuthNavigationState(location.state?.from),
          registrationSuccess: true,
          email: payload.email,
        },
      });
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;

      if (
        data?.validationErrors &&
        typeof data.validationErrors === "object"
      ) {
        setErrors(data.validationErrors);
      }

      setMessage({
        type: "error",
        text:
          status === 409
            ? "An account with these details already exists. Please sign in or use a different email."
            : !error.response
            ? "Unable to connect to the server. Please try again."
            : data?.message ||
              "Registration failed. Please try again.",
      });
    } finally {
      submitting.current = false;
      setRegistrationMethod(null);
    }
  };

  // Google sign-up and authentication

  const handleGoogleSuccess = async (credentialResponse) => {
    if (
      submitting.current ||
      useAuthStore.getState().isLoading
    ) {
      return;
    }

    setMessage(null);
    setErrors({});

    const idToken = credentialResponse?.credential;

    if (!idToken) {
      setMessage({
        type: "error",
        text: "Unable to receive Google credentials.",
      });

      return;
    }

    submitting.current = true;
    setRegistrationMethod("google");

    try {
      // Send Google ID token to the backend.
      // Never log or persist the Google ID token.

      const response = await googleLogin(idToken);

      // Google authentication is restricted to customers.

      if (response.user?.role !== "CUSTOMER") {
        useAuthStore.getState().logout();

        setMessage({
          type: "error",
          text: "Unsupported account role.",
        });

        return;
      }

      setFormData(initialForm);

      // Google users are automatically authenticated.

      navigate(
        getAuthDestination(
          "CUSTOMER",
          location.state?.from
        ),
        { replace: true }
      );
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;

      let errorMessage =
        "Google sign-up failed. Please try again.";

      if (status === 409) {
        errorMessage =
          "An account already exists with this email. Please sign in using your email and password.";
      } else if (status === 401) {
        errorMessage =
          "Google authentication could not be verified. Please try again.";
      } else if (status === 403) {
        errorMessage =
          "You are not authorized to access this account.";
      } else if (status === 400) {
        errorMessage =
          "Invalid Google authentication request.";
      } else if (!error.response) {
        errorMessage =
          "Unable to connect to the server. Please try again.";
      } else if (data?.message) {
        errorMessage = data.message;
      }

      setMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      submitting.current = false;
      setRegistrationMethod(null);
    }
  };

  // Google authentication failure

  const handleGoogleError = () => {
    if (submitting.current) return;

    setMessage({
      type: "error",
      text: "Google sign-up failed. Please try again.",
    });
  };

  return (
    <section className="grid min-h-[100svh] bg-soft-white lg:grid-cols-2">

      {/* Left brand image panel */}

      <div className="relative isolate hidden min-h-screen overflow-hidden bg-espresso lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between">

        <img
          src={REGISTER_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-30 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-20 bg-espresso/35" />

        <div className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/95 via-espresso/10 to-espresso/40" />

        <div className="p-10 xl:p-14">
          <Logo light />
        </div>

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 30 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
          }}
          className="p-10 text-soft-white xl:p-14"
        >

          <div className="mb-6 flex items-center gap-3">

            <span className="h-px w-10 bg-caramel" />

            <Coffee
              size={20}
              className="text-caramel"
            />

            <span className="text-xs uppercase tracking-[0.2em] text-caramel">
              A Beautiful Beginning
            </span>

          </div>

          <h2 className="font-heading text-4xl font-bold leading-[1.2] tracking-tight xl:text-6xl">

            Good coffee.
            <br />

            Great moments.
            <br />

            <span className="text-caramel">
              Together.
            </span>

          </h2>

          <p className="mt-6 max-w-md text-sm leading-[1.9] text-soft-white/80">

            Join our coffee-loving community and
            discover a little happiness in every cup.
            Your coffee journey starts here.

          </p>

          <div className="mt-10 border-t border-white/20 pt-6">

            <p className="text-xs text-soft-white/60">
              Crafted with passion. Brewed with love.
            </p>

          </div>

        </motion.div>

      </div>

      {/* Right registration panel */}

      <div className="flex min-h-screen flex-col px-6 py-8 sm:px-12 lg:px-16 xl:px-24">

        <div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-coffee"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

        </div>

        <div className="flex flex-1 items-center justify-center py-10">

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 25 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
            }}
            className="w-full max-w-[480px]"
          >

            {/* Brand and heading */}

            <div className="mb-8">
              <Logo />
            </div>

            <p className="section-eyebrow mb-3">
              Join Our Coffee Community
            </p>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Create your account
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Begin your journey with Brew & Bloom.
            </p>

            {/* Feedback message */}

            {message && (
              <div
                role="alert"
                className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-xs leading-relaxed ${
                  message.type === "error"
                    ? "border-danger/20 bg-danger/5 text-danger"
                    : "border-coffee/20 bg-cream text-coffee"
                }`}
              >

                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                <span>{message.text}</span>

              </div>
            )}

            {/* Registration form */}

            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={registrationMethod === "email"}
              className="mt-8 space-y-5"
            >

              <fieldset
                disabled={busy}
                className="min-w-0 space-y-5 border-0 p-0"
              >

                {/* First name and last name */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <FormField
                    name="firstName"
                    label="First name"
                    icon={User}
                    placeholder="First name"
                    value={formData.firstName}
                    onChange={handleChange}
                    error={errors.firstName}
                    autoComplete="given-name"
                    maxLength={100}
                  />

                  <FormField
                    name="lastName"
                    label="Last name"
                    icon={User}
                    placeholder="Last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    error={errors.lastName}
                    autoComplete="family-name"
                    maxLength={100}
                  />

                </div>

                {/* Email */}

                <FormField
                  name="email"
                  label="Email address"
                  icon={Mail}
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                  autoComplete="email"
                  maxLength={255}
                />

                {/* Optional phone number */}

                <FormField
                  name="phoneNumber"
                  label="Phone number"
                  icon={Phone}
                  type="tel"
                  placeholder="+94XXXXXXXXX"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  error={errors.phoneNumber}
                  autoComplete="tel"
                  maxLength={20}
                  optional
                />

                {/* Password */}

                <div>

                  <FormField
                    name="password"
                    label="Password"
                    icon={LockKeyhole}
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    autoComplete="new-password"
                    maxLength={64}
                    showPassword={showPassword}
                    onTogglePassword={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                  />

                  {/* Password strength indicator */}

                  {formData.password && (
                    <div className="mt-3">

                      <div className="mb-2 flex items-center justify-between">

                        <span className="text-xs text-muted">
                          Password strength
                        </span>

                        <span
                          className={`text-xs font-semibold ${
                            passwordScore === 4
                              ? "text-success"
                              : passwordScore >= 2
                              ? "text-coffee"
                              : "text-danger"
                          }`}
                        >
                          {strengthLabels[passwordScore]}
                        </span>

                      </div>

                      <div className="flex gap-1.5">

                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                              level <= passwordScore
                                ? strengthColors[passwordScore]
                                : "bg-border"
                            }`}
                          />
                        ))}

                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">

                        {passwordChecks.map((check) => (
                          <div
                            key={check.label}
                            className={`flex items-center gap-2 text-[11px] ${
                              check.valid
                                ? "text-success"
                                : "text-muted"
                            }`}
                          >

                            <CheckCircle2
                              size={14}
                              className="shrink-0"
                            />

                            {check.label}

                          </div>
                        ))}

                      </div>

                    </div>
                  )}

                </div>

                {/* Confirm password */}

                <FormField
                  name="confirmPassword"
                  label="Confirm password"
                  icon={LockKeyhole}
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                  maxLength={64}
                  showPassword={showConfirmPassword}
                  onTogglePassword={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                />

                {formData.confirmPassword &&
                  formData.password ===
                    formData.confirmPassword && (
                    <div className="flex items-center gap-2 text-xs text-success">

                      <CheckCircle2 size={15} />

                      Passwords match

                    </div>
                  )}

                {/* Create account button */}

                <button
                  type="submit"
                  disabled={busy}
                  aria-busy={registrationMethod === "email"}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-espresso px-6 py-4 text-sm font-semibold text-soft-white transition-all duration-300 hover:bg-coffee hover:shadow-card disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {registrationMethod === "email" ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />

                      Creating Account...
                    </>
                  ) : (
                    <>
                      Create Account

                      <ArrowRight
                        size={19}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </>
                  )}

                </button>

              </fieldset>

            </form>

            {/* Divider */}

            <div className="my-7 flex items-center gap-4">

              <div className="h-px flex-1 bg-border" />

              <span className="text-[10px] font-medium uppercase tracking-wider text-muted">
                Or continue with
              </span>

              <div className="h-px flex-1 bg-border" />

            </div>

            {/* Google sign-up */}

            <div
              className="flex min-h-[44px] w-full items-center justify-center"
              aria-busy={registrationMethod === "google"}
            >

              {registrationMethod === "google" ? (
                <div
                  role="status"
                  className="flex w-[280px] items-center justify-center gap-3 rounded-md border border-border bg-cream px-4 py-3 text-xs font-medium text-coffee"
                >

                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Connecting with Google...

                </div>
              ) : (
                <div
                  inert={busy}
                  className={
                    busy
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                >

                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    theme="outline"
                    size="large"
                    shape="rectangular"
                    text="signup_with"
                    logo_alignment="left"
                    width="280"
                  />

                </div>
              )}

            </div>

            {/* Login link */}

            <p className="mt-8 text-center text-sm text-muted">

              Already have an account?{" "}

              <Link
                to="/login"
                state={getAuthNavigationState(location.state?.from)}
                className="font-semibold text-coffee transition-colors hover:text-espresso hover:underline"
              >
                Sign In
              </Link>

            </p>

          </motion.div>

        </div>

        {/* Footer */}

        <p className="text-center text-xs text-muted">

          Â© {new Date().getFullYear()} Brew & Bloom.
          All rights reserved.

        </p>

      </div>

    </section>
  );
}
