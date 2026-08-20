import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, NavLink } from 'react-router';
import { resetPassword } from '../authSlice';



const resetPasswordSchema = z
  .object({

    otp: z
      .string()
      .length(6, "OTP must be exactly 6 digits")
      .regex(/^[0-9]+$/, "OTP must contain only numbers"),

    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /[A-Z]/,
        "Password must contain at least one capital letter"
      )
      .regex(
        /[a-z]/,
        "Password must contain at least one small letter"
      )
      .regex(
        /[0-9]/,
        "Password must contain at least one number"
      )
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character"
      ),

    confirmPassword: z
      .string()

  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"]
    }
  );

function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const emailId = location.state?.emailId;
  const { loading, error } = useSelector(
    (state) => state.auth
  );

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange"
  });

  const onSubmit = async (data) => {
    const result = await dispatch(
      resetPassword({
        emailId,
        resetOtp: data.otp,
        newPassword: data.newPassword
      })
    );

    if (resetPassword.fulfilled.match(result)) {
      navigate('/login', {
        state: {
          message: "Password reset successfully. Please login."
        }
      });
    }
  };

  // Email directly open karne par available nahi hoga
  if(!emailId){
    return(
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <div className="text-center">
          <p className="text-error mb-4">
            Invalid password reset session.
          </p>
          <NavLink to="/forgot-password" className="btn btn-primary">
            Request New OTP
          </NavLink>
        </div>
      </div>
    );
  }

  return(
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200">
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body">

          {/* TITLE */}
          <h2 className="card-title justify-center text-3xl mb-2">
            Reset Password
          </h2>

          {/* DESCRIPTION */}
          <p className="text-center text-sm text-base-content/70 mb-6">
            Enter the OTP sent to
            <br />
            <strong>
              {emailId}
            </strong>
          </p>
          <form onSubmit={handleSubmit(onSubmit)}>

            {/* OTP */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  OTP
                </span>
              </label>

              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                className={`input input-bordered w-full text-center text-xl tracking-[0.5em] ${
                  errors.otp
                    ? 'input-error'
                    : ''
                }`}
                {...register('otp')}
                onInput={(e) => {
                  e.target.value =
                    e.target.value.replace(/\D/g, '');
                }}
              />

              {errors.otp && (
                <span className="text-error text-sm mt-1">
                  {errors.otp.message}
                </span>
              )}
            </div>

            {/* NEW PASSWORD */}
            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text">
                  New Password
                </span>
              </label>

              <div className="relative">
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="************"
                  className={`input input-bordered w-full pr-10 ${
                    errors.newPassword
                      ? 'input-error'
                      : ''
                  }`}
                  {...register('newPassword')}
                />

                <button
                  type="button"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {errors.newPassword && (
                <span className="text-error text-sm mt-1">
                  {errors.newPassword.message}
                </span>
              )}
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text">
                  Confirm Password
                </span>
              </label>

              <div className="relative">
                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="************"
                  className={`input input-bordered w-full pr-10 ${
                    errors.confirmPassword
                      ? 'input-error'
                      : ''
                  }`}
                  {...register('confirmPassword')}
                />

                <button
                  type="button"
                  className=" absolute top-1/2 right-3 -translate-y-1/2 text-gray-500"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword
                    ? "🙈"
                    : "👁️"}
                </button>
              </div>

              {errors.confirmPassword && (
                <span className="text-error text-sm mt-1">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            {/* BACKEND ERROR */}
            {error && (
              <div className="text-error text-sm mt-3 text-center">
                {error}
              </div>
            )}

            {/* RESET BUTTON */}
            <div className="form-control mt-6">
              <button
                type="submit"
                className={` ml-25 btn btn-primary ${
                  loading
                    ? 'loading btn-disabled'
                    : ''
                }`}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner"></span>
                    Resetting Password...
                  </>
                ) : (
                  'Reset Password'
                )}
              </button>
            </div>
          </form>

          {/* BACK TO LOGIN */}
          <div className="text-center mt-6">
            <NavLink to="/login" className="link link-primary text-sm">
              ← Back to Login
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

 

export default ResetPassword;