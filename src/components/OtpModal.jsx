import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
  Smartphone,
  LockKeyhole,
  MessageSquare,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { apiRequest } from "../api/client";
import { useStore } from "../context/StoreContext";

export default function OtpModal() {
  const { otpOpen, setOtpOpen, loginSuccess } = useStore();
  const [mode, setMode] = useState("otp"); // "otp" | "password"
  const [channel, setChannel] = useState("sms"); // "sms" | "email"
  const [step, setStep] = useState(1);

  const [target, setTarget] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [deliveryMode, setDeliveryMode] = useState("");
  const [countdown, setCountdown] = useState(0);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  if (!otpOpen) return null;

  const resetAndClose = () => {
    setError("");
    setOtp("");
    setDemoOtp("");
    setStep(1);
    setOtpOpen(false);
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body = channel === "sms" ? { phone: target } : { email: target };
      const res = await apiRequest("/auth/send-otp", {
        method: "POST",
        body,
      });
      setDemoOtp(res.demoOtp || "");
      setDeliveryMode(res.deliveryMode || "demo");
      setStep(2);
      setCountdown(30);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
          [channel === "sms" ? "phone" : "email"]: target,
          otp,
          name,
        },
      });
      loginSuccess(res.token, res.user);
      setStep(1);
      setOtp("");
      setDemoOtp("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiRequest("/auth/login-password", {
        method: "POST",
        body: { identifier, password },
      });
      loginSuccess(res.token, res.user);
      setPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={resetAndClose}>
      <div
        className={`otp-modal ${error ? "form-shake" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={resetAndClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="otp-brand" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <span className="logo-main">AmazeCart</span>
            <span className="logo-dot">.in</span>
          </div>
          <Link to="/login" onClick={resetAndClose} className="link-btn" style={{ fontSize: 12.5 }}>
            Full Sign-In Page &rsaquo;
          </Link>
        </div>

        <div className="auth-method-tabs" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={mode === "otp" ? "auth-tab active" : "auth-tab"}
            onClick={() => {
              setMode("otp");
              setError("");
            }}
          >
            <Smartphone size={14} /> OTP (Mobile / Email)
          </button>
          <button
            type="button"
            className={mode === "password" ? "auth-tab active" : "auth-tab"}
            onClick={() => {
              setMode("password");
              setError("");
            }}
          >
            <LockKeyhole size={14} /> Password
          </button>
        </div>

        {mode === "password" ? (
          <form onSubmit={handlePasswordSignIn}>
            <h2>Sign in with Password</h2>
            <p className="otp-desc">Use your registered email or 10-digit mobile number.</p>

            <label>Email or Mobile Number</label>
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
            <div className="password-field-wrap" style={{ marginBottom: 10 }}>
              <input
                type={showPass ? "text" : "password"}
                required
                placeholder="Enter password"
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
                aria-label="Toggle password"
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-amazon-primary full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>

            <p className="auth-legal-note" style={{ textAlign: "center", marginTop: 10 }}>
              New user?{" "}
              <Link to="/login" onClick={resetAndClose} className="link-btn">
                Create your AmazeCart account
              </Link>
            </p>
          </form>
        ) : step === 1 ? (
          <form onSubmit={handleSendOtp}>
            <h2>Quick Sign in with OTP</h2>

            <div className="otp-channel-row" style={{ marginTop: 8 }}>
              <button
                type="button"
                className={channel === "sms" ? "chan-pill active" : "chan-pill"}
                onClick={() => {
                  setChannel("sms");
                  setTarget("");
                  setError("");
                }}
              >
                <Smartphone size={13} /> Mobile OTP
              </button>
              <button
                type="button"
                className={channel === "email" ? "chan-pill active" : "chan-pill"}
                onClick={() => {
                  setChannel("email");
                  setTarget("");
                  setError("");
                }}
              >
                <Mail size={13} /> Email OTP
              </button>
            </div>

            <label>Your Name (optional)</label>
            <input
              type="text"
              placeholder="e.g. Sumit"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>{channel === "sms" ? "Mobile Number" : "Email Address"}</label>
            {channel === "sms" ? (
              <div className="phone-input-group">
                <span className="country-prefix">+91</span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={target}
                  onChange={(e) => {
                    setError("");
                    setTarget(e.target.value.replace(/\D/g, ""));
                  }}
                />
              </div>
            ) : (
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={target}
                onChange={(e) => {
                  setError("");
                  setTarget(e.target.value);
                }}
              />
            )}

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-amazon-primary full" disabled={loading}>
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <h2>Verify Security Code</h2>
            <p className="otp-desc">
              Enter the 6-digit OTP sent to{" "}
              <strong>{channel === "sms" ? `+91 ${target}` : target}</strong>{" "}
              <button type="button" className="link-btn" onClick={() => setStep(1)}>
                Change
              </button>
            </p>

            {demoOtp ? (
              <div className="demo-sms-box">
                <MessageSquare size={16} />
                <span>
                  Demo {channel === "email" ? "Email" : "SMS"} OTP: <strong>{demoOtp}</strong>
                </span>
                <button
                  type="button"
                  className="autofill-btn"
                  onClick={() => {
                    setError("");
                    setOtp(demoOtp);
                  }}
                >
                  Auto-fill
                </button>
              </div>
            ) : (
              <div className="verified-user-banner" style={{ marginBottom: 12 }}>
                <Smartphone size={16} />
                <span>
                  OTP sent to your phone via <strong>{deliveryMode}</strong>. Check your SMS!
                </span>
              </div>
            )}

            <label>6-Digit OTP</label>
            <input
              type="text"
              inputMode="numeric"
              required
              maxLength={6}
              className="otp-code-input"
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => {
                setError("");
                setOtp(e.target.value.replace(/\D/g, ""));
              }}
            />

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="btn-amazon-primary full" disabled={loading}>
              <LockKeyhole size={16} />
              {loading ? "Verifying..." : "Verify & Sign In"}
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
      </div>
    </div>
  );
}
