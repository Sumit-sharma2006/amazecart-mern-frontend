import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MessageSquare,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";

export default function LoginPage() {
  const { user, loginSuccess } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  // Main screen mode: "signin" | "register"
  const [accountMode, setAccountMode] = useState("signin");
  // Sign-in method: "password" | "otp"
  const [loginMethod, setLoginMethod] = useState("password");
  // OTP channel: "sms" | "email"
  const [otpChannel, setOtpChannel] = useState("sms");

  // Password Sign-In fields (Email or Mobile)
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Registration fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");

  // OTP fields
  const [otpTarget, setOtpTarget] = useState("");
  const [otpStep, setOtpStep] = useState(1);
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [demoOtp, setDemoOtp] = useState("");
  const [deliveryMode, setDeliveryMode] = useState("");
  const [sentToLabel, setSentToLabel] = useState("");
  const [countdown, setCountdown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifiedDone, setVerifiedDone] = useState(false);

  const boxRefs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  useEffect(() => {
    if (user && !verifiedDone) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, verifiedDone, navigate, redirectTo]);

  const otpValue = digits.join("");

  const completeAuth = (token, authedUser) => {
    setVerifiedDone(true);
    setTimeout(() => {
      loginSuccess(token, authedUser);
      navigate(redirectTo, { replace: true });
    }, 600);
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/login-password", {
        method: "POST",
        body: { identifier, password },
      });
      completeAuth(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/register", {
        method: "POST",
        body: {
          name: regName,
          email: regEmail.trim() || undefined,
          phone: regPhone.trim() || undefined,
          password: regPassword,
        },
      });
      completeAuth(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body =
        otpChannel === "sms"
          ? { phone: otpTarget }
          : { email: otpTarget };
      const res = await apiRequest("/auth/send-otp", {
        method: "POST",
        body,
      });
      setDemoOtp(res.demoOtp || "");
      setDeliveryMode(res.deliveryMode || "demo");
      setSentToLabel(res.target || otpTarget);
      setDigits(["", "", "", "", "", ""]);
      setOtpStep(2);
      setCountdown(30);
      setTimeout(() => boxRefs.current[0]?.focus(), 80);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (idx, raw) => {
    setError("");
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[idx] = "";
      setDigits(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setDigits(next);
      boxRefs.current[Math.min(5, pasted.length - 1)]?.focus();
      return;
    }
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (idx < 5) boxRefs.current[idx + 1]?.focus();
  };

  const handleDigitKeyDown = (idx, e) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      boxRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/verify-otp", {
        method: "POST",
        body: {
          [otpChannel === "sms" ? "phone" : "email"]: otpTarget,
          otp: otpValue,
        },
      });
      completeAuth(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="amazon-auth-page page-enter">
      <header className="amazon-auth-header">
        <Link to="/" className="amz-auth-logo">
          <span className="logo-main" style={{ color: "#131921" }}>AmazeCart</span>
          <span className="logo-dot">.in</span>
        </Link>
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={15} /> Back to shopping
        </Link>
      </header>

      <main className="amazon-auth-center">
        <div className={`amazon-auth-card ${error ? "form-shake" : ""}`}>
          {verifiedDone ? (
            <div className="login-success-state">
              <div className="order-confirm-badge">
                <CheckCircle2 size={42} />
              </div>
              <h2>Signed in successfully</h2>
              <p>Redirecting to AmazeCart.in...</p>
            </div>
          ) : accountMode === "signin" ? (
            <>
              <h1>Sign in</h1>

              {/* Password vs OTP Toggle */}
              <div className="auth-method-tabs" role="tablist">
                <button
                  type="button"
                  className={loginMethod === "password" ? "auth-tab active" : "auth-tab"}
                  onClick={() => {
                    setLoginMethod("password");
                    setError("");
                  }}
                >
                  <LockKeyhole size={14} /> Password
                </button>
                <button
                  type="button"
                  className={loginMethod === "otp" ? "auth-tab active" : "auth-tab"}
                  onClick={() => {
                    setLoginMethod("otp");
                    setError("");
                  }}
                >
                  <Smartphone size={14} /> OTP (Mobile / Email)
                </button>
              </div>

              {loginMethod === "password" ? (
                <form onSubmit={handlePasswordLogin} className="amz-form">
                  <label>Email or mobile phone number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. sumit@gmail.com or 9876543210"
                    value={identifier}
                    onChange={(e) => {
                      setError("");
                      setIdentifier(e.target.value);
                    }}
                  />

                  <label>Password</label>
                  <div className="password-field-wrap">
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setError("");
                        setPassword(e.target.value);
                      }}
                    />
                    <button
                      type="button"
                      className="eye-toggle"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {error && <p className="form-error">{error}</p>}

                  <button
                    type="submit"
                    className="btn-amazon-primary full"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign in"}
                  </button>

                  <p className="auth-legal-note">
                    By continuing, you agree to AmazeCart&apos;s Conditions of Use
                    and Privacy Notice. Need passwordless login?{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => setLoginMethod("otp")}
                    >
                      Sign in with OTP
                    </button>
                  </p>
                </form>
              ) : otpStep === 1 ? (
                <form onSubmit={handleSendOtp} className="amz-form">
                  <div className="otp-channel-row">
                    <button
                      type="button"
                      className={otpChannel === "sms" ? "chan-pill active" : "chan-pill"}
                      onClick={() => {
                        setOtpChannel("sms");
                        setOtpTarget("");
                        setError("");
                      }}
                    >
                      <Smartphone size={14} /> Mobile OTP
                    </button>
                    <button
                      type="button"
                      className={otpChannel === "email" ? "chan-pill active" : "chan-pill"}
                      onClick={() => {
                        setOtpChannel("email");
                        setOtpTarget("");
                        setError("");
                      }}
                    >
                      <Mail size={14} /> Email OTP
                    </button>
                  </div>

                  <label>
                    {otpChannel === "sms"
                      ? "10-digit Indian mobile number"
                      : "Registered or new email address"}
                  </label>
                  {otpChannel === "sms" ? (
                    <div className="phone-input-group amz-input-box">
                      <span className="country-prefix">+91</span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="9876543210"
                        value={otpTarget}
                        onChange={(e) => {
                          setError("");
                          setOtpTarget(e.target.value.replace(/\D/g, ""));
                        }}
                      />
                    </div>
                  ) : (
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={otpTarget}
                      onChange={(e) => {
                        setError("");
                        setOtpTarget(e.target.value);
                      }}
                    />
                  )}

                  {error && <p className="form-error">{error}</p>}

                  <button
                    type="submit"
                    className="btn-amazon-primary full"
                    disabled={loading}
                  >
                    {loading ? "Sending OTP..." : "Get verification OTP"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="amz-form">
                  <p className="otp-desc">
                    Enter the 6-digit security code sent to{" "}
                    <strong>{sentToLabel}</strong>{" "}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setOtpStep(1);
                        setError("");
                      }}
                    >
                      Change
                    </button>
                  </p>

                  {demoOtp ? (
                    <div className="demo-sms-box">
                      <MessageSquare size={15} />
                      <span>
                        Demo Mode ({otpChannel === "email" ? "Email" : "SMS"}):{" "}
                        <strong>{demoOtp}</strong>
                      </span>
                      <button
                        type="button"
                        className="autofill-btn"
                        onClick={() => {
                          setError("");
                          setDigits(demoOtp.slice(0, 6).split(""));
                        }}
                      >
                        Auto-fill
                      </button>
                    </div>
                  ) : (
                    <div className="verified-user-banner" style={{ marginBottom: 12 }}>
                      <CheckCircle2 size={16} />
                      <span>
                        OTP SMS sent to <strong>{sentToLabel}</strong> via {deliveryMode}. Check your phone!
                      </span>
                    </div>
                  )}

                  <label>Enter 6-digit OTP</label>
                  <div className="otp-boxes-row">
                    {digits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (boxRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={digit}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                        className={`otp-digit-box ${digit ? "filled" : ""}`}
                        aria-label={`OTP digit ${idx + 1}`}
                      />
                    ))}
                  </div>

                  {error && <p className="form-error">{error}</p>}

                  <button
                    type="submit"
                    className="btn-amazon-primary full"
                    disabled={loading || otpValue.length !== 6}
                  >
                    {loading ? "Verifying..." : "Verify & Sign in"}
                  </button>

                  <div className="resend-row">
                    {countdown > 0 ? (
                      <span>Resend OTP in {countdown}s</span>
                    ) : (
                      <button type="button" className="link-btn" onClick={handleSendOtp}>
                        Resend OTP
                      </button>
                    )}
                  </div>
                </form>
              )}

              <div className="amz-divider">
                <span>New to AmazeCart?</span>
              </div>

              <button
                type="button"
                className="btn-amazon-secondary full"
                onClick={() => {
                  setAccountMode("register");
                  setError("");
                }}
              >
                Create your AmazeCart account
              </button>
            </>
          ) : (
            <>
              <h1>Create account</h1>
              <form onSubmit={handleRegister} className="amz-form">
                <label>Your name</label>
                <input
                  type="text"
                  required
                  placeholder="First and last name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />

                <label>Email address</label>
                <input
                  type="email"
                  placeholder="sumit@example.com"
                  value={regEmail}
                  onChange={(e) => {
                    setError("");
                    setRegEmail(e.target.value);
                  }}
                />

                <label>Mobile number</label>
                <div className="phone-input-group amz-input-box">
                  <span className="country-prefix">+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="Mobile number (10 digits)"
                    value={regPhone}
                    onChange={(e) => {
                      setError("");
                      setRegPhone(e.target.value.replace(/\D/g, ""));
                    }}
                  />
                </div>

                <label>Password</label>
                <div className="password-field-wrap">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="At least 6 characters"
                    value={regPassword}
                    onChange={(e) => {
                      setError("");
                      setRegPassword(e.target.value);
                    }}
                  />
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {error && <p className="form-error">{error}</p>}

                <button
                  type="submit"
                  className="btn-amazon-primary full"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create your AmazeCart account"}
                </button>
              </form>

              <p className="auth-legal-note" style={{ marginTop: 14 }}>
                Already have an account?{" "}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setAccountMode("signin");
                    setError("");
                  }}
                >
                  Sign in &rsaquo;
                </button>
              </p>
            </>
          )}
        </div>

        <div className="auth-trust-footer">
          <span>
            <ShieldCheck size={14} /> Mobile OTP, Email OTP &amp; Password Auth
          </span>
          <span>&bull;</span>
          <span>Encrypted JWT Session</span>
          <span>&bull;</span>
          <span>Safe Checkout</span>
        </div>
      </main>
    </div>
  );
}
