import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { forgotPassword } from '../authSlice';



const forgotPasswordSchema = z.object({
  emailId: z.string().email("Invalid Email") 
});

function ForgotPassword() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(
    (state) => state.auth
  );

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema)
  });

  const onSubmit = async (data) => {
    const result = await dispatch(
      forgotPassword(data.emailId)
    );
    if(forgotPassword.fulfilled.match(result)) {
      navigate('/reset-password',{
        state: {
          emailId: data.emailId
        }
      });
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-base-200">
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body">

          {/* TITLE */}
          <h2 className="card-title justify-center text-3xl mb-2">
            Forgot Password
          </h2>

          {/* DESCRIPTION */}
          <p className="text-center text-sm text-base-content/70 mb-6">
            Enter your registered email and we'll send you
            an OTP to reset your password.
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* EMAIL */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">
                  Email
                </span>
              </label>

              <input
                type="email"
                placeholder="abhijeet@example.com"
                className={`input input-bordered w-full ${
                  errors.emailId
                    ? 'input-error'
                    : ''
                }`}
                {...register('emailId')}
              />

              {errors.emailId && (
                <span className="text-error text-sm mt-1">
                  {errors.emailId.message}
                </span>
              )}
            </div>

            {/* BACKEND ERROR */}
            {error && (
              <div className="text-error text-sm mt-3 text-center">
                {error}
              </div>
            )}

            {/* SEND OTP */}
            <div className="form-control mt-6">
              <button
                type="submit"
                className={` ml-30 btn btn-primary ${
                  loading
                    ? 'loading btn-disabled'
                    : ''
                }`}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner"></span>
                    Sending OTP...
                  </>
                ) : (
                  'Send OTP'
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



export default ForgotPassword;