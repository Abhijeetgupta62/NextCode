import { useNavigate } from 'react-router';

function ComingSoonPage({ title = 'This Page' }) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-base-200 text-base-content flex items-center justify-center px-4">
      <main className="w-full max-w-xl">
        <div className="bg-base-100 border border-base-300 rounded-3xl shadow-sm px-6 py-14 sm:px-10 text-center">

          {/* Icon */}
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              stroke="currentColor"
              className="w-10 h-10"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
              />
            </svg>
          </div>

          {/* Page Name */}
          <h1 className="text-4xl sm:text-5xl font-bold mb-2">
            {title}
          </h1>

          {/* Coming Soon */}
          <p className="text-primary text-xl sm:text-2xl font-semibold mb-4">
            Coming Soon
          </p>

          {/* Description */}
          <p className="text-base-content/60 text-base sm:text-lg max-w-md mx-auto mb-8">
            This page is currently under development.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="btn btn-primary"
            >
              Go to Problems
            </button>

            <button
              onClick={() => navigate(-1)}
              className="btn btn-outline"
            >
              Go Back
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default ComingSoonPage;