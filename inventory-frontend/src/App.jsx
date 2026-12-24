import { useState, useEffect } from "react";
import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Materials from "./pages/Materials";
import Sites from "./pages/Sites";
import MaterialUsage from "./pages/MaterialUsage";
import MoBills from "./pages/MoBills";
import MoBillItems from "./pages/MoBillItems";
import Users from "./pages/Users";
import Layout from "./components/layout/Layout";
import { Zap, ShieldCheck, ArrowRight, CheckCircle, Smartphone } from "lucide-react";


const MSG91_WIDGET_ID = import.meta.env.VITE_MSG91_WIDGET_ID || "36697a637361313538343838";
const MSG91_TOKEN_AUTH = import.meta.env.VITE_MSG91_TOKEN_AUTH || "";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

function Login({ onLogin }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [reqId, setReqId] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [isCaptchaNeeded, setIsCaptchaNeeded] = useState(false);

  useEffect(() => {
    // If methods are already available on window, initialization is complete
    if (typeof window.sendOtp === "function") {
      return;
    }

    const initWidget = () => {
      if (typeof window.initSendOTP !== "function") {
        return false;
      }
      if (window.__msg91_widget_initialized) {
        return true;
      }

      const configuration = {
        widgetId: MSG91_WIDGET_ID,
        tokenAuth: MSG91_TOKEN_AUTH,
        identifier: "",
        exposeMethods: true,
        captchaRenderId: "msg91-captcha-container",
        success: (data) => {
          console.log("MSG91 widget success:", data);
        },
        failure: (error) => {
          console.error("MSG91 widget failure:", error);
        },
      };

      try {
        window.initSendOTP(configuration);
        window.__msg91_widget_initialized = true;

        // Check if captcha is enabled on the widget
        setTimeout(() => {
          if (typeof window.getWidgetData === "function") {
            const data = window.getWidgetData();
            if (data?.captchaValidations) {
              setIsCaptchaNeeded(true);
            }
          }
        }, 500);

        return true;
      } catch (err) {
        console.error("Error initializing MSG91 OTP widget:", err);
        return false;
      }
    };

    if (!initWidget()) {
      const interval = setInterval(() => {
        if (initWidget()) {
          clearInterval(interval);
        }
      }, 150);
      return () => clearInterval(interval);
    }
  }, []);

  const sendOTP = () => {
    if (phone.length !== 10 || !/^\d+$/.test(phone)) {
      setMessage("Please enter a valid 10-digit mobile number");
      return;
    }

    if (!MSG91_TOKEN_AUTH) {
      setMessage("MSG91 Widget Token is not configured. Please set VITE_MSG91_TOKEN_AUTH in your frontend .env file.");
      return;
    }

    if (typeof window.sendOtp !== "function") {
      setMessage("MSG91 OTP service is initializing. Please wait a moment and try again.");
      return;
    }

    // Check if CAPTCHA is required and verified
    if (typeof window.getWidgetData === "function") {
      const widgetData = window.getWidgetData();
      if (widgetData?.captchaValidations && typeof window.isCaptchaVerified === "function" && !window.isCaptchaVerified()) {
        setMessage("Please complete the CAPTCHA verification above before requesting OTP.");
        setIsCaptchaNeeded(true);
        return;
      }
    }

    setLoading(true);
    setMessage("");

    const identifier = `91${phone}`;
    let isSettled = false;

    // Safety timeout in case MSG91 silently swallows an error (e.g. CAPTCHA failure on localhost)
    const timeoutId = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        setLoading(false);
        setMessage("No response from MSG91 OTP service. If CAPTCHA or Invisible OTP is enabled in your MSG91 dashboard, please disable them for custom UI.");
      }
    }, 12000);

    try {
      window.sendOtp(
        identifier,
        (data) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.log("MSG91 OTP sent successfully:", data);

          const returnedReqId = data?.message || data?.reqId || data?.requestId;
          if (returnedReqId) {
            setReqId(returnedReqId);
          }

          setOtpSent(true);
          setMessage(`OTP sent to +91 ${phone}`);
          setLoading(false);
        },
        (error) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.error("MSG91 OTP error:", error);
          const detail =
            (typeof error === "string" ? error : null) ||
            error?.message ||
            error?.detail ||
            "Unable to send OTP. Please check your number and try again.";
          setMessage(detail);
          setLoading(false);
        }
      );
    } catch (err) {
      if (!isSettled) {
        isSettled = true;
        clearTimeout(timeoutId);
        console.error("Exception invoking window.sendOtp:", err);
        setMessage(err?.message || "Failed to trigger OTP request.");
        setLoading(false);
      }
    }
  };

  const resendOTP = () => {
    if (typeof window.retryOtp !== "function") {
      setMessage("MSG91 OTP retry service is unavailable.");
      return;
    }

    setResending(true);
    setMessage("");

    let isSettled = false;
    const timeoutId = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        setResending(false);
        setMessage("Resend request timed out. Please try again.");
      }
    }, 12000);

    try {
      // Channel "11" for SMS retry
      window.retryOtp(
        "11",
        (data) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.log("MSG91 OTP resend response:", data);
          setMessage(`OTP resent to +91 ${phone}`);
          setResending(false);
        },
        (error) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.error("MSG91 retryOtp error:", error);
          const detail =
            (typeof error === "string" ? error : null) ||
            error?.message ||
            error?.detail ||
            "Unable to resend OTP. Please wait before retrying.";
          setMessage(detail);
          setResending(false);
        },
        reqId || null
      );
    } catch (err) {
      if (!isSettled) {
        isSettled = true;
        clearTimeout(timeoutId);
        console.error("Exception invoking window.retryOtp:", err);
        setMessage(err?.message || "Failed to resend OTP.");
        setResending(false);
      }
    }
  };

  const verifyOTP = () => {
    if (otp.length !== 4 || !/^\d+$/.test(otp)) {
      setMessage("Please enter the 4-digit OTP");
      return;
    }

    if (typeof window.verifyOtp !== "function") {
      setMessage("MSG91 OTP service is not loaded. Please refresh the page.");
      return;
    }

    setLoading(true);
    setMessage("");

    let isSettled = false;
    const timeoutId = setTimeout(() => {
      if (!isSettled) {
        isSettled = true;
        setLoading(false);
        setMessage("Verification timed out. Please try again.");
      }
    }, 15000);

    try {
      window.verifyOtp(
        otp,
        async (data) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.log("MSG91 verification response:", data);

          const accessToken =
            data?.access_token ||
            data?.accessToken ||
            data?.token ||
            data?.["access-token"] ||
            (typeof data?.message === "string" && data.message.startsWith("eyJ") ? data.message : null);

          if (!accessToken) {
            console.error("MSG91 response did not contain an access token:", data);
            setMessage("OTP verified, but login token was not received from MSG91.");
            setLoading(false);
            return;
          }

          try {
            const response = await fetch(
              `${API_BASE_URL}/auth/msg91/verify`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  access_token: accessToken || "",
                  phone: phone,
                }),
              }
            );

            const result = await response.json();

            if (!response.ok) {
              throw new Error(
                result.detail || "Unable to verify user"
              );
            }

            console.log("Lokraj login successful:", result);
            onLogin(result.user);
          } catch (error) {
            console.error("Lokraj login error:", error);
            setMessage(error.message || "Failed to authenticate with Lokraj server.");
          } finally {
            setLoading(false);
          }
        },
        (error) => {
          if (isSettled) return;
          isSettled = true;
          clearTimeout(timeoutId);
          console.error("MSG91 verification error:", error);
          const detail =
            (typeof error === "string" ? error : null) ||
            error?.message ||
            error?.detail ||
            "Invalid or expired OTP.";
          setMessage(detail);
          setLoading(false);
        },
        reqId || null
      );
    } catch (err) {
      if (!isSettled) {
        isSettled = true;
        clearTimeout(timeoutId);
        console.error("Exception invoking window.verifyOtp:", err);
        setMessage(err?.message || "Failed to verify OTP.");
        setLoading(false);
      }
    }
  };

  return (
    <div className="login-page-wrap">
      <div className="login-bg-glow-1" />
      <div className="login-bg-glow-2" />

      <div className="login-container">
        {/* Left Hero Branding Pane */}
        <div className="login-hero-pane">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 36 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#070c18",
                  boxShadow: "0 4px 16px rgba(245, 158, 11, 0.4)",
                }}
              >
                <Zap size={24} fill="currentColor" />
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em", color: "#ffffff" }}>
                  Lokraj Electrical
                </div>
                <div style={{ fontSize: 11.5, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                  Inventory &amp; Measurement Billing
                </div>
              </div>
            </div>

            <div style={{ maxWidth: 480 }}>
              <h2 style={{ color: "#ffffff", fontSize: 32, fontWeight: 800, lineHeight: 1.25, marginBottom: 16 }}>
                Industrial Grade Material &amp; Measurement Ledger
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 15, lineHeight: 1.6, marginBottom: 36 }}>
                Unified stock catalogue, multi-site electrical consumption tracking, and verified contractor Measurement Order (MO) billing.
              </p>
            </div>

            <div style={{ maxWidth: 480 }}>
              <div className="login-feature-card">
                <div className="login-feature-icon">
                  <Zap size={18} />
                </div>
                <div>
                  <div style={{ color: "#ffffff", fontWeight: 700, fontSize: 14 }}>Real-Time Stock Tracking</div>
                  <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2 }}>
                    Catalogue materials, units of measure, and standardized contracting rates.
                  </div>
                </div>
              </div>

              <div className="login-feature-card">
                <div className="login-feature-icon" style={{ background: "rgba(59, 130, 246, 0.15)", color: "#60a5fa" }}>
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <div style={{ color: "#ffffff", fontWeight: 700, fontSize: 14 }}>Multi-Site Ledger</div>
                  <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2 }}>
                    Log materials distributed to substation and highway construction contracts.
                  </div>
                </div>
              </div>

              <div className="login-feature-card">
                <div className="login-feature-icon" style={{ background: "rgba(16, 185, 129, 0.15)", color: "#34d399" }}>
                  <CheckCircle size={18} />
                </div>
                <div>
                  <div style={{ color: "#ffffff", fontWeight: 700, fontSize: 14 }}>Itemized MO Billing</div>
                  <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2 }}>
                    Generate, calculate and approve measurement bills with full audit integrity.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 12, color: "#64748b", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 20 }}>
            <div>Lokraj Electrical Contracting Co. • Operations Desk: +91 9853538851</div>
          </div>
        </div>

        {/* Right Authentication Form Pane */}
        <div className="login-form-pane">
          <div className="login-box">
            <div className="login-header-group">
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: 20,
                  background: "var(--amber-50)",
                  border: "1px solid var(--amber-100)",
                  color: "var(--amber-600)",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Secure Access Portal
              </span>
              <h1>Sign In</h1>
              <p>
                {!otpSent
                  ? "Enter your registered 10-digit mobile number to receive a verification OTP."
                  : `Enter the 4-digit verification code sent to +91 ${phone}`}
              </p>
            </div>

            {!otpSent ? (
              <>
                <div className="login-input-group">
                  <label htmlFor="login-phone">Mobile Number</label>
                  <div className="phone-input-wrapper">
                    <div className="phone-prefix-chip">
                      <span>🇮🇳</span>
                      <span>+91</span>
                    </div>
                    <input
                      id="login-phone"
                      type="tel"
                      placeholder="Enter 10-digit number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      maxLength={10}
                      disabled={loading}
                      autoFocus
                    />
                  </div>
                </div>

                <div
                  id="msg91-captcha-container"
                  style={{ margin: "10px 0", minHeight: isCaptchaNeeded ? "78px" : "0" }}
                ></div>

                <button
                  type="button"
                  className="login-btn-primary"
                  onClick={sendOTP}
                  disabled={loading || phone.length !== 10}
                >
                  {loading ? (
                    <>
                      <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                      <span>Requesting OTP…</span>
                    </>
                  ) : (
                    <>
                      <span>Get Verification Code</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <div className="login-input-group">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <label style={{ margin: 0 }}>4-Digit OTP Code</label>
                    <span style={{ fontSize: 12, color: "var(--ink-500)", fontWeight: 600 }}>
                      +91 {phone}
                    </span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="otp-input-field"
                    placeholder="••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    maxLength={4}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <button
                  type="button"
                  className="login-btn-primary"
                  onClick={verifyOTP}
                  disabled={loading || otp.length !== 4}
                >
                  {loading ? (
                    <>
                      <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                      <span>Verifying &amp; Logging In…</span>
                    </>
                  ) : (
                    <>
                      <span>Verify &amp; Enter Dashboard</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="login-actions-row">
                  <button
                    type="button"
                    className="login-btn-secondary"
                    onClick={resendOTP}
                    disabled={loading || resending}
                  >
                    {resending ? "Resending…" : "Resend Code"}
                  </button>

                  <button
                    type="button"
                    className="login-btn-secondary"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                      setMessage("");
                      setReqId("");
                    }}
                    disabled={loading}
                  >
                    Change Number
                  </button>
                </div>
              </>
            )}

            {message && (
              <div
                className="login-message"
                style={{
                  background: message.toLowerCase().includes("sent") ? "var(--success-50)" : "var(--danger-50)",
                  borderColor: message.toLowerCase().includes("sent") ? "var(--success-100)" : "var(--danger-100)",
                  color: message.toLowerCase().includes("sent") ? "var(--success-600)" : "var(--danger-600)",
                }}
              >
                {message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
/* =========================
   PROTECTED APP
========================= */

function ProtectedApp({ onLogout }) {
  return (
    <Layout onLogout={onLogout}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/materials" element={<Materials />} />
        <Route path="/sites" element={<Sites />} />
        <Route path="/material-usage" element={<MaterialUsage />} />
        <Route path="/mo-bills" element={<MoBills />} />
        <Route path="/mo-bills/:billId/items" element={<MoBillItems />} />
        <Route path="/users" element={<Users />} />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </Layout>
  );
}


/* =========================
   MAIN APP
========================= */

function App() {
  const [loggedIn, setLoggedIn] = useState(() => {
    return localStorage.getItem("lokraj_logged_in") === "true";
  });

  const handleLogin = (user) => {
    try {
      localStorage.setItem("lokraj_logged_in", "true");
      if (user) {
        localStorage.setItem("lokraj_user", JSON.stringify(user));
      }
    } catch {}
    setLoggedIn(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("lokraj_logged_in");
      localStorage.removeItem("lokraj_user");
    } catch {}
    setLoggedIn(false);
  };

  if (!loggedIn) {
    return (
      <Routes>
        <Route
          path="*"
          element={
            <Login
              onLogin={handleLogin}
            />
          }
        />
      </Routes>
    );
  }

  return (
    <ProtectedApp
      onLogout={handleLogout}
    />
  );
}

export default App;
