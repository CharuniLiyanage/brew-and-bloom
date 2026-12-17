
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { motion, useReducedMotion } from "framer-motion";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Coffee,
} from "lucide-react";

import Logo from "../../components/common/Logo";
import useAuthStore from "../../store/authStore";

import {
  ROLE_ROUTES,
  getAuthDestination,
  getAuthNavigationState,
} from "../../utils/authNavigation";

const LOGIN_IMAGE =
  `${import.meta.env.BASE_URL}images/login-bg.jpg`;

export default function LoginPage() {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();

  const login = useAuthStore((state) => state.login);
  const googleLogin = useAuthStore((state) => state.googleLogin);
  const isLoading = useAuthStore((state) => state.isLoading);

  const submitting = useRef(false);
  const [loginMethod, setLoginMethod] = useState(null);

  const [formData, setFormData] = useState({
    email: location.state?.registrationSuccess
      ? location.state.email || ""
      : "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [message, setMessage] = useState(() =>
    location.state?.registrationSuccess
      ? {
          type: "success",
          text: "Account created successfully! Please sign in.",
        }
      : null
  );

  const busy = isLoading || loginMethod !== null;

  // Handle form changes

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
  };

  // Validate email and password

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (formData.password.length > 64) {
      newErrors.password = "Password is too long.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Redirect authenticated user according to role

  const redirectUser = (response) => {
    const role = response.user?.role;

    const destination = Object.hasOwn(ROLE_ROUTES, role)
      ? getAuthDestination(role, location.state?.from)
      : null;

    if (!destination) {
      useAuthStore.getState().logout();

      setMessage({
        type: "error",
        text: "Unsupported account role.",
      });

      return;
    }

    setFormData((previous) => ({
      ...previous,
      password: "",
    }));

    navigate(destination, {
      replace: true,
    });
  };

  // Email and password login

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting.current || useAuthStore.getState().isLoading) {
      return;
    }

    setMessage(null);

    if (!validateForm()) return;

    submitting.current = true;
    setLoginMethod("email");

    try {
      const response = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      redirectUser(response);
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
          status === 401 || status === 403
            ? "Invalid email or password, or account unavailable."
            : !error.response
            ? "Unable to connect to the server. Please try again."
            : data?.message ||
              "Sign-in failed. Please try again.",
      });
    } finally {
      submitting.current = false;
      setLoginMethod(null);
    }
  };

  // Google authentication

  const handleGoogleSuccess = async (credentialResponse) => {
    if (submitting.current || useAuthStore.getState().isLoading) {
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
    setLoginMethod("google");

    try {
      // Send Google ID token to Spring Boot backend.
      // Never log or persist the Google ID token.

      const response = await googleLogin(idToken);

      redirectUser(response);
    } catch (error) {
      const status = error.response?.status;
      const data = error.response?.data;

      let errorMessage =
        "Google sign-in failed. Please try again.";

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
      setLoginMethod(null);
    }
  };

  // Google authentication failure

  const handleGoogleError = () => {
    if (submitting.current) return;

    setMessage({
      type: "error",
      text: "Google sign-in failed. Please try again.",
    });
  };

  return (
    <section className="grid min-h-[100svh] bg-soft-white lg:grid-cols-2">

      {/* Left image panel */}

      <div className="relative isolate hidden min-h-screen overflow-hidden bg-espresso lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between">

        <img
          src={LOGIN_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-30 h-full w-full object-cover"
        />

        <div className="absolute inset-0 -z-20 bg-espresso/40" />

        <div className="absolute inset-0 -z-10 bg-linear-to-t from-espresso/95 via-espresso/10 to-espresso/40" />

        {/* Brand logo */}

        <div className="p-10 xl:p-14">
          <Logo light />
        </div>

        {/* Brand message */}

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
              Your Daily Happiness
            </span>

          </div>

          <h2 className="font-heading text-4xl font-bold leading-[1.2] tracking-tight xl:text-6xl">

            Every sip,
            <br />

            a little
            <br />

            <span className="text-caramel">
              happiness.
            </span>

          </h2>

          <p className="mt-6 max-w-md text-sm leading-[1.9] text-soft-white/80">

            Your favourite coffee moments are just
            a sign-in away. Welcome back to your
            little corner of happiness.

          </p>

          <div className="mt-10 border-t border-white/20 pt-6">

            <p className="text-xs text-soft-white/60">

              Crafted with passion. Brewed with love.

            </p>

          </div>

        </motion.div>

      </div>

      {/* Right login panel */}

      <div className="flex min-h-screen flex-col px-6 py-8 sm:px-12 lg:px-16 xl:px-24">

        {/* Back to home */}

        <div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-coffee"
          >

            <ArrowLeft size={17} />

            Back to Home

          </Link>

        </div>

        {/* Login form container */}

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
            className="w-full max-w-[440px]"
          >

            {/* Logo */}

            <div className="mb-10">
              <Logo />
            </div>

            {/* Heading */}

            <p className="section-eyebrow mb-3">

              Good to See You Again

            </p>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-espresso sm:text-4xl">

              Welcome back!

            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">

              Sign in to continue your coffee journey.

            </p>

            {/* Feedback message */}

            {message && (
              <div
                role="alert"
                className={`mt-6 flex items-start gap-3 rounded-xl border p-4 text-xs leading-relaxed ${
                  message.type === "error"
                    ? "border-danger/20 bg-danger/5 text-danger"
                    : message.type === "success"
                    ? "border-success/20 bg-success/5 text-success"
                    : "border-coffee/20 bg-cream text-coffee"
                }`}
              >

                {message.type === "success" ? (
                  <CheckCircle2
                    size={18}
                    className="shrink-0"
                  />
                ) : (
                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />
                )}

                <span>{message.text}</span>

              </div>
            )}

            {/* Email login form */}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 space-y-5"
            >

              {/* Email field */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-espresso"
                >

                  Email address

                </label>

                <div className="relative">

                  <Mail
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={busy}
                    placeholder="Enter your email"
                    autoComplete="email"
                    maxLength={255}
                    required
                    aria-invalid={!!errors.email}
                    aria-describedby={
                      errors.email
                        ? "email-error"
                        : undefined
                    }
                    className={`input-field pl-12 ${
                      errors.email
                        ? "border-danger"
                        : ""
                    }`}
                  />

                </div>

                {errors.email && (
                  <p
                    id="email-error"
                    className="mt-2 text-xs text-danger"
                  >
                    {errors.email}
                  </p>
                )}

              </div>

              {/* Password field */}

              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-espresso"
                >

                  Password

                </label>

                <div className="relative">

                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={formData.password}
                    onChange={handleChange}
                    disabled={busy}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    maxLength={64}
                    required
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password
                        ? "password-error"
                        : undefined
                    }
                    className={`input-field pl-12 pr-12 ${
                      errors.password
                        ? "border-danger"
                        : ""
                    }`}
                  />

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setShowPassword(
                        (previous) => !previous
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-coffee"
                  >

                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                </div>

                {errors.password && (
                  <p
                    id="password-error"
                    className="mt-2 text-xs text-danger"
                  >
                    {errors.password}
                  </p>
                )}

              </div>

              {/* Sign in button */}

              <button
                type="submit"
                disabled={busy}
                aria-busy={loginMethod === "email"}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-espresso px-6 py-4 text-sm font-semibold text-soft-white transition-all duration-300 hover:bg-coffee hover:shadow-card disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loginMethod === "email" ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In

                    <ArrowRight
                      size={19}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}

              </button>

            </form>

            {/* Divider */}

            <div className="my-7 flex items-center gap-4">

              <div className="h-px flex-1 bg-border" />

              <span className="text-[10px] font-medium uppercase tracking-wider text-muted">

                Or continue with

              </span>

              <div className="h-px flex-1 bg-border" />

            </div>

            {/* Google authentication */}

            <div
              className="flex min-h-[44px] w-full items-center justify-center"
              aria-busy={loginMethod === "google"}
            >

              {loginMethod === "google" ? (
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
                    text="continue_with"
                    logo_alignment="left"
                    width="280"
                  />

                </div>
              )}

            </div>

            {/* Registration link */}

            <p className="mt-8 text-center text-sm text-muted">

              Don't have an account?{" "}

              <Link
                to="/register"
                state={getAuthNavigationState(location.state?.from)}
                className="font-semibold text-coffee transition-colors hover:text-espresso hover:underline"
              >

                Create account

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
