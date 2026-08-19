import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser, updateUser } from '../authSlice';

function Navbar() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  const handleProfilePhoto = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Only image files
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Maximum 5 MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5 MB');
      return;
    }

    const formData = new FormData();

    formData.append('file', file);
    formData.append(
      'upload_preset',
      'nextcode_profile'
    );

    try {
      // Upload directly to Cloudinary
      const response = await fetch(
        'https://api.cloudinary.com/v1_1/wlf4ipzy/image/upload',
        {
          method: 'POST',
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error?.message || 'Cloudinary upload failed'
        );
      }

      console.log(
        'Cloudinary URL:',
        data.secure_url
      );

      // Save URL in MongoDB
      const { data: userData } =
        await axiosClient.put(
          '/user/profile-photo',
          {
            profilePhoto: data.secure_url
          }
        );

      // Update Redux
      dispatch(updateUser(userData.user));

      console.log(
        'Profile photo updated successfully'
      );

    } catch (error) {
      console.error(
        'Profile photo upload failed:',
        error
      );
    }
  };

  return (
    <>
      {/* Navbar */}
      <nav className="navbar bg-base-300 fixed top-0 left-0 w-full z-50 shadow-lg px-6">

        {/* Logo */}
        <div className="flex-1">
          <NavLink
            to="/"
            className="text-2xl font-bold text-white hover:text-cyan-400 transition"
          >
            NextCode
          </NavLink>
        </div>


        {/* Center Navigation */}
        <div className="hidden lg:flex items-center gap-2">

          {/* Problems */}
          <NavLink
            to="/"
            className="btn btn-ghost text-base"
          >
            Problems
          </NavLink>

          {/* Contests */}
          <NavLink
            to="/contests"
            className="btn btn-ghost text-base"
          >
            Contests
          </NavLink>

          {/* Leaderboard */}
          <NavLink
            to="/leaderboard"
            className="btn btn-ghost text-base"
          >
            Leaderboard
          </NavLink>

          {/* Discussions */}
          <NavLink
            to="/discussions"
            className="btn btn-ghost text-base"
          >
            Discussions
          </NavLink>

        </div>


        {/* Right Side */}
        <div className="flex-none flex items-center gap-4 ml-6">

          {/* Search */}
          <div className="relative w-64">

            <input
              type="text"
              placeholder="Search problems..."
              className="input input-bordered w-full pr-12"
            />

            {/* Search Button */}
            <button
              type="button"
              className="absolute right-0 top-0 h-full w-12 flex items-center justify-center rounded-r-lg"
              title="Search"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-4.35-4.35m2.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>

          </div>


          {/* Profile Dropdown */}
          <div className="dropdown dropdown-end">

            {/* Hidden File Input */}
            <input
              type="file"
              id="profilePhoto"
              accept="image/*"
              hidden
              onChange={handleProfilePhoto}
            />


            {/* Profile Image */}
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-circle avatar"
            >
              <div className="w-10 rounded-full">

                <img
                  src={
                    user?.profilePhoto ||
                    `https://ui-avatars.com/api/?name=${user?.firstName || 'User'}&background=0ea5e9&color=fff`
                  }
                  alt="Profile"
                />

              </div>
            </div>


            {/* Dropdown Menu */}
            <ul
              tabIndex={0}
              className="mt-3 z-10 p-2 shadow-xl menu menu-sm dropdown-content bg-base-100 rounded-box w-56"
            >

              {/* User Name */}
              <li className="menu-title">
                <span className="text-base">
                  {user?.firstName} {user?.lastName}
                </span>
              </li>


              {/* My Profile */}
              <li>
                <NavLink to="/profile">
                  👤 My Profile
                </NavLink>
              </li>


              {/* My Progress */}
              <li>
                <NavLink to="/progress">
                  📊 My Progress
                </NavLink>
              </li>


              {/* Bookmarks */}
              <li>
                <NavLink to="/bookmarks">
                  🔖 Bookmarks
                </NavLink>
              </li>


              {/* Change Photo */}
              <li>
                <label
                  htmlFor="profilePhoto"
                  className="cursor-pointer"
                >
                  📷 Change Photo
                </label>
              </li>


              {/* Admin */}
              {user?.role === 'admin' && (
                <li>
                  <NavLink to="/admin">
                    ⚙️ Admin
                  </NavLink>
                </li>
              )}


              {/* Logout */}
              <li className="border-t border-base-300 mt-2 pt-2">
                <button onClick={handleLogout}>
                  🚪 Logout
                </button>
              </li>

            </ul>

          </div>

        </div>

      </nav>


      {/* Space for fixed navbar */}
      <div className="h-20"></div>
    </>
  );
}

export default Navbar;