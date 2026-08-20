import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, NavLink } from "react-router";
import { verifyOTP, resendOTP} from "../authSlice";

function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const emailId = location.state?.emailId;

  const { isAuthenticated, loading, error} = useSelector((state) => state.auth);

  // EMAIL NOT AVAILABLE
  useEffect(() => {
    if (!emailId) {
      navigate("/signup");
    }
  }, [emailId, navigate]);

  // AFTER OTP VERIFICATION
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  // RESEND TIMER
  useEffect(() => {
    if(resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);
 
  // VERIFY OTP
  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      return;
    }
    dispatch(
      verifyOTP({
        emailId,
        otp
      })
    );
  };

  // RESEND OTP
  const handleResend = async () => {
    if (resendTimer > 0 || resendLoading) {
      return;
    }
    setResendLoading(true);
    setResendMessage("");
    const result = await dispatch(
      resendOTP(emailId)
    );
    setResendLoading(false);
    if (resendOTP.fulfilled.match(result)) {
      setResendMessage(
        "New OTP has been sent to your email."
      );
      setOtp("");
      // Start 60 second cooldown
      setResendTimer(60);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200">
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body">

          {/* TITLE */}
          <h2 className="card-title justify-center text-3xl">
            Verify Email
          </h2>

          {/* EMAIL */}
          <p className="text-center text-sm text-base-content/70 mt-2">
            OTP has been sent to
            <br />
            <strong>
              {emailId}
            </strong>
          </p>
          <form
            onSubmit={handleVerify}
            className="mt-6"
          >

            {/* OTP */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Enter 6-digit OTP
                </span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => {
                  const value =
                    e.target.value.replace(/\D/g, "");
                  setOtp(value);
                }}
                className="input input-bordered w-full text-center text-xl tracking-[0.5em]"
              />
            </div>

            {/* BACKEND ERROR */}
            {error && (
              <div className="text-error text-sm mt-3 text-center">
                {error}
              </div>
            )}

            {/* RESEND SUCCESS */}
            {resendMessage && (
              <div className="text-success text-sm mt-3 text-center">
                {resendMessage}
              </div>
            )}

            {/* VERIFY BUTTON */}
            <div className="form-control mt-6">
              <button
                type="submit"
                className={`ml-30 btn btn-primary ${
                  loading ? "loading" : ""
                }`}
                disabled={
                  loading ||
                  otp.length !== 6
                }
              >
                {loading
                  ? "Verifying..."
                  : "Verify OTP"}
              </button>
            </div>
          </form>

          {/* RESEND OTP */}
          <div className="text-center mt-5">
            <p className="text-sm">
              Didn't receive OTP?
            </p>
            <button
              type="button"
              onClick={handleResend}
              disabled={
                resendLoading ||
                resendTimer > 0
              }
              className="link link-primary text-sm mt-1 disabled:no-underline disabled:opacity-50"
            >
              {resendLoading
                ? "Sending..."
                : resendTimer > 0
                ? `Resend OTP in ${resendTimer}s`
                : "Resend OTP"}
            </button>
          </div>

          {/* BACK TO SIGNUP */}
          <div className="text-center mt-4">
            <NavLink to="/signup" className="link link-primary text-sm">
              Back to Signup
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
} 

export default VerifyOtp;