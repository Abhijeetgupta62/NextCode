import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser, updateUser } from '../authSlice';

function Navbar() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  const handleProfilePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size should be less than 5 MB');
      return;
    }

    const formData = new FormData();

    formData.append('file', file);
    formData.append('upload_preset', 'nextcode_profile');

    try {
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

      const { data: userData } = await axiosClient.put(
        '/user/profile-photo',
        {
          profilePhoto: data.secure_url
        }
      );

      dispatch(updateUser(userData.user));

    } catch (error) {
      console.error('Profile photo upload failed:', error);
    }
  };

  // Navigation styling
  const navLinkClass = ({ isActive }) =>
    `
      relative
      px-4
      py-3
      font-semibold
      text-sm
      xl:text-base
      transition-all
      duration-200
      ${
        isActive
          ? 'text-primary'
          : 'text-base-content hover:text-primary'
      }

      after:absolute
      after:left-1/2
      after:-translate-x-1/2
      after:bottom-0
      after:h-[3px]
      after:rounded-full
      after:bg-primary
      after:transition-all
      after:duration-200
      ${
        isActive
          ? 'after:w-full'
          : 'after:w-0 hover:after:w-full'
      }
    `;

  return (
    <>
      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

      <nav
        className="
          navbar
          fixed
          top-0
          left-0
          w-full
          z-50
          min-h-[80px]
          px-4
          sm:px-5
          lg:px-8

          bg-base-100
          text-base-content

          border-b
          border-base-300

          shadow-sm
        "
      >

        {/* ================================================= */}
        {/* LOGO */}
        {/* ================================================= */}

        <div className="flex-1 min-w-0">

          <NavLink
            to="/"
            className="
              flex
              items-center
              gap-2
              sm:gap-3
              w-fit
              group
            "
          >

            {/* Logo Text */}

            <span
              className="
                text-2xl
                sm:text-3xl
                font-bold
                tracking-tight
                text-base-content
              "
            >
              Next<span className="text-primary">Code</span>
            </span>

          </NavLink>

        </div>


        {/* ================================================= */}
        {/* DESKTOP NAVIGATION */}
        {/* ================================================= */}

        <div className="hidden lg:flex items-center">

          <NavLink
            to="/"
            className={navLinkClass}
          >
            Problems
          </NavLink>


          <NavLink
            to="/contests"
            className={navLinkClass}
          >
            Contests
          </NavLink>


          <NavLink
            to="/leaderboard"
            className={navLinkClass}
          >
            Leaderboard
          </NavLink>


          <NavLink
            to="/discussions"
            className={navLinkClass}
          >
            Discussions
          </NavLink>

        </div>


        {/* ================================================= */}
        {/* RIGHT SIDE */}
        {/* ================================================= */}

        <div
          className="
            flex-none
            flex
            items-center
            gap-2
            sm:gap-3
            lg:ml-6
          "
        >

          {/* ================================================= */}
          {/* SEARCH */}
          {/* ================================================= */}

          <div
            className="
              relative
              hidden
              sm:block
              w-40
              md:w-52
              lg:w-56
              xl:w-64
            "
          >

            <input
              type="text"
              placeholder="Search problems..."
              className="
                input
                input-bordered

                w-full
                h-10
                sm:h-11

                pr-11

                bg-base-100
                text-base-content

                border-base-300

                rounded-xl

                placeholder:text-base-content/50

                focus:border-primary
                focus:outline-none
              "
            />


            {/* Search Button */}

            <button
              type="button"
              className="
                absolute
                right-0
                top-0
                h-full
                w-11

                flex
                items-center
                justify-center

                text-base-content/60
                hover:text-primary

                transition-colors
              "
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
                  d="
                    M21 21
                    l-4.35-4.35
                    m2.35-5.65
                    a7 7 0 1 1
                    -14 0
                    7 7 0 0 1
                    14 0z
                  "
                />
              </svg>

            </button>

          </div>


          {/* ================================================= */}
          {/* MOBILE MENU */}
          {/* ================================================= */}

          <div className="dropdown dropdown-end lg:hidden">

            <div
              tabIndex={0}
              role="button"
              className="
                btn
                btn-ghost
                btn-sm

                text-base-content
                hover:bg-base-200
              "
            >
              ☰
            </div>


            <ul
              tabIndex={0}
              className="
                mt-3
                z-50
                p-2
                shadow-xl
                menu
                menu-sm
                dropdown-content

                bg-base-100
                text-base-content

                rounded-box
                w-52

                border
                border-base-300
              "
            >

              <li>
                <NavLink to="/">
                  Problems
                </NavLink>
              </li>

              <li>
                <NavLink to="/contests">
                  Contests
                </NavLink>
              </li>

              <li>
                <NavLink to="/leaderboard">
                  Leaderboard
                </NavLink>
              </li>

              <li>
                <NavLink to="/discussions">
                  Discussions
                </NavLink>
              </li>

            </ul>

          </div>


          {/* ================================================= */}
          {/* PROFILE */}
          {/* ================================================= */}

          <div className="dropdown dropdown-end">

            {/* Hidden File Input */}

            <input
              type="file"
              id="profilePhoto"
              accept="image/*"
              hidden
              onChange={handleProfilePhoto}
            />


            {/* Profile Button */}

            <div
              tabIndex={0}
              role="button"
              className="
                btn
                btn-ghost
                btn-circle
                avatar

                hover:bg-base-200

                transition
              "
            >

              <div className="w-9 sm:w-10 rounded-full">

                <img
                  src={
                    user?.profilePhoto ||
                    `https://ui-avatars.com/api/?name=${
                      user?.firstName || 'User'
                    }&background=0ea5e9&color=fff`
                  }
                  alt="Profile"
                />

              </div>

            </div>


            {/* ================================================= */}
            {/* PROFILE DROPDOWN */}
            {/* ================================================= */}

            <ul
              tabIndex={0}
              className="
                mt-3
                z-50
                p-2

                shadow-xl
                menu
                menu-sm
                dropdown-content

                bg-base-100
                text-base-content

                rounded-box
                w-56

                border
                border-base-300
              "
            >

              {/* User Name */}

              <li className="menu-title">

                <span
                  className="
                    text-base
                    font-semibold
                    text-base-content
                  "
                >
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

              <li
                className="
                  border-t
                  border-base-300
                  mt-2
                  pt-2
                "
              >

                <button
                  onClick={handleLogout}
                  className="text-error hover:bg-error/10"
                >
                  🚪 Logout
                </button>

              </li>

            </ul>

          </div>

        </div>

      </nav>


      {/* ================================================= */}
      {/* SPACE FOR FIXED NAVBAR */}
      {/* ================================================= */}

      <div className="h-20"></div>

    </>
  );
}

export default Navbar;