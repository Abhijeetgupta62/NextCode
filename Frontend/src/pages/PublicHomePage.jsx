import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';

function PublicHomePage() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  // =====================================================
  // PAGINATION
  // =====================================================

  const [currentPage, setCurrentPage] = useState(1);
  const problemsPerPage = 10;

  // =====================================================
  // FILTERS
  // =====================================================

  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all',
  });

  // =====================================================
  // FETCH PROBLEMS
  // =====================================================

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);

        const { data } = await axiosClient.get(
          '/problem/getAllProblem'
        );

        setProblems(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(
          'Error fetching problems:',
          error
        );

        setProblems([]);
      } finally {
        setLoading(false);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get(
          '/problem/problemSolvedByUser'
        );

        setSolvedProblems(
          Array.isArray(data) ? data : []
        );
      } catch (error) {
        console.error(
          'Error fetching solved problems:',
          error
        );

        setSolvedProblems([]);
      }
    };

    fetchProblems();

    if (user) {
      fetchSolvedProblems();
    } else {
      setSolvedProblems([]);
    }
  }, [user]);

  // =====================================================
  // FILTER PROBLEMS
  // =====================================================

  const filteredProblems = problems.filter(
    (problem) => {
      const difficultyMatch =
        filters.difficulty === 'all' ||
        problem.difficulty?.toLowerCase() ===
          filters.difficulty.toLowerCase();

      const tagMatch =
        filters.tag === 'all' ||
        problem.tags?.some(
          (tag) =>
            tag.toLowerCase() ===
            filters.tag.toLowerCase()
        );

      const isSolved = solvedProblems.some(
        (sp) => sp._id === problem._id
      );

      const statusMatch =
        filters.status === 'all' ||
        (filters.status === 'solved' && isSolved);

      return (
        difficultyMatch &&
        tagMatch &&
        statusMatch
      );
    }
  );

  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.ceil(
    filteredProblems.length / problemsPerPage
  );

  const startIndex =
    (currentPage - 1) * problemsPerPage;

  const currentProblems = filteredProblems.slice(
    startIndex,
    startIndex + problemsPerPage
  );

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalProblems = problems.length;

  const totalSolved = solvedProblems.length;

  const progressPercentage =
    totalProblems > 0
      ? Math.min(
          100,
          Math.round(
            (totalSolved / totalProblems) * 100
          )
        )
      : 0;

  const easyCount = problems.filter(
    (problem) =>
      problem.difficulty?.toLowerCase() === 'easy'
  ).length;

  const mediumCount = problems.filter(
    (problem) =>
      problem.difficulty?.toLowerCase() === 'medium'
  ).length;

  const hardCount = problems.filter(
    (problem) =>
      problem.difficulty?.toLowerCase() === 'hard'
  ).length;

  const easyPercentage =
    totalProblems > 0
      ? Math.round(
          (easyCount / totalProblems) * 100
        )
      : 0;

  const mediumPercentage =
    totalProblems > 0
      ? Math.round(
          (mediumCount / totalProblems) * 100
        )
      : 0;

  const hardPercentage =
    totalProblems > 0
      ? Math.round(
          (hardCount / totalProblems) * 100
        )
      : 0;

  // =====================================================
  // ALL TAGS
  // =====================================================

  const allTags = [
    ...new Set(
      problems.flatMap(
        (problem) => problem.tags || []
      )
    ),
  ];

  // =====================================================
  // POPULAR TAGS
  // =====================================================

  const tagCount = {};

  problems.forEach((problem) => {
    (problem.tags || []).forEach((tag) => {
      const normalizedTag = tag.toLowerCase();

      if (!tagCount[normalizedTag]) {
        tagCount[normalizedTag] = 0;
      }

      tagCount[normalizedTag]++;
    });
  });

  const popularTags = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag]) => tag);

  // =====================================================
  // RESET FILTERS
  // =====================================================

  const resetFilters = () => {
    setFilters({
      difficulty: 'all',
      tag: 'all',
      status: 'all',
    });

    setCurrentPage(1);
  };

  // =====================================================
  // PAGE CHANGE SAFETY
  // =====================================================

  useEffect(() => {
    if (
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  return (
    <div className="min-h-screen bg-base-200 text-base-content overflow-x-hidden">

      {/* ================================================= */}
      {/* NAVBAR */}
      {/* ================================================= */}

      <nav
        className="
          navbar
          bg-base-100
          text-base-content
          fixed
          top-0
          left-0
          w-full
          z-50
          h-22.5
          min-h-22.5
          px-4
          sm:px-6
          lg:px-8
          border-b
          border-base-300
          shadow-sm
        "
      >

        {/* Logo */}
        <div className="flex-1 min-w-0">
          <NavLink to="/" className="flex items-center gap-3">
            <span
              className="
                text-2xl
                sm:text-3xl
                font-bold
                tracking-tight
                text-base-content
              "
            >
              Next<span className="text-primary">
                Code
              </span>
            </span>
          </NavLink>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-5">

          <NavLink
            to="/"
            className={({ isActive }) =>
              `
              btn
              btn-ghost
              text-base
              xl:text-lg
              font-semibold
              ${
                isActive
                  ? 'text-primary'
                  : 'text-base-content'
              }
              `
            }
          >
            Problems
          </NavLink>


          <NavLink
            to="/contests"
            className="
              btn
              btn-ghost
              text-base
              xl:text-lg
              font-semibold
              text-base-content
              hover:text-primary
            "
          >
            Contests
          </NavLink>


          <NavLink
            to="/leaderboard"
            className="
              btn
              btn-ghost
              text-base
              xl:text-lg
              font-semibold
              text-base-content
              hover:text-primary
            "
          >
            Leaderboard
          </NavLink>


          <NavLink
            to="/discussions"
            className="
              btn
              btn-ghost
              text-base
              xl:text-lg
              font-semibold
              text-base-content
              hover:text-primary
            "
          >
            Discussions
          </NavLink>

        </div>


        {/* Mobile Menu */}
        <div className="dropdown dropdown-end lg:hidden ml-2">

          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-circle"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </div>

          <ul
            tabIndex={0}
            className="
              dropdown-content
              z-50
              menu
              p-2
              mt-3
              shadow-xl
              bg-base-100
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


        {/* Right Side */}
        <div className="flex items-center gap-2 ml-3">

          <NavLink
            to="/login"
            className="
              btn
              btn-outline
              btn-sm
              sm:btn-md
              px-4
              sm:px-6
            "
          >
            Login
          </NavLink>


          <NavLink
            to="/signup"
            className="
              btn
              btn-primary
              btn-sm
              sm:btn-md
              px-4
              sm:px-6
            "
          >
            Sign Up
          </NavLink>

        </div>

      </nav>


      {/* Navbar Space */}
      <div className="h-22.5"></div>


      {/* ================================================= */}
      {/* MAIN CONTENT */}
      {/* ================================================= */}

      <main
        className="
          max-w-350
          mx-auto
          px-4
          sm:px-6
          lg:px-8
          py-8
          lg:py-10
          overflow-x-hidden
        "
      >

        <div
          className="
            grid
            grid-cols-1
            xl:grid-cols-[minmax(0,900px)_380px]
            gap-8
            justify-center
            items-start
          "
        >

          {/* ================================================= */}
          {/* LEFT SIDE */}
          {/* ================================================= */}

          <section className="w-full max-w-225 min-w-0">

            {/* ================================================= */}
            {/* FILTERS */}
            {/* ================================================= */}

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-3
                gap-4
                mb-7
              "
            >

              {/* STATUS */}
              <div className="relative">

                <div
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-primary
                    pointer-events-none
                    z-10
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </div>


                <select
                  value={filters.status}
                  onChange={(e) => {
                    setFilters({
                      ...filters,
                      status: e.target.value,
                    });

                    setCurrentPage(1);
                  }}
                  className="
                    select
                    select-bordered
                    w-full
                    h-14
                    pl-12
                    bg-base-100
                    text-base-content
                    border-base-300
                    rounded-xl
                    font-medium
                  "
                >
                  <option value="all">
                    All Problems
                  </option>

                  <option value="solved">
                    Solved Problems
                  </option>
                </select>

              </div>


              {/* DIFFICULTY */}
              <div className="relative">

                <div
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-primary
                    pointer-events-none
                    z-10
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 19V5m0 14h16M8 16v-4m4 4V8m4 8V5"
                    />
                  </svg>
                </div>


                <select
                  value={filters.difficulty}
                  onChange={(e) => {
                    setFilters({
                      ...filters,
                      difficulty: e.target.value,
                    });

                    setCurrentPage(1);
                  }}
                  className="
                    select
                    select-bordered
                    w-full
                    h-14
                    pl-12
                    bg-base-100
                    text-base-content
                    border-base-300
                    rounded-xl
                    font-medium
                  "
                >
                  <option value="all">
                    All Difficulties
                  </option>

                  <option value="easy">
                    Easy
                  </option>

                  <option value="medium">
                    Medium
                  </option>

                  <option value="hard">
                    Hard
                  </option>
                </select>

              </div>


              {/* TAG */}
              <div className="relative">

                <div
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-primary
                    pointer-events-none
                    z-10
                  "
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 7h.01M7 3h5l8 8-5 5-8-8V3z"
                    />
                  </svg>
                </div>


                <select
                  value={filters.tag}
                  onChange={(e) => {
                    setFilters({
                      ...filters,
                      tag: e.target.value,
                    });

                    setCurrentPage(1);
                  }}
                  className="
                    select
                    select-bordered
                    w-full
                    h-14
                    pl-12
                    bg-base-100
                    text-base-content
                    border-base-300
                    rounded-xl
                    font-medium
                  "
                >
                  <option value="all">
                    All Tags
                  </option>

                  {allTags.map((tag) => (
                    <option
                      key={tag}
                      value={tag}
                    >
                      {tag}
                    </option>
                  ))}
                </select>

              </div>

            </div>


            {/* ================================================= */}
            {/* PROBLEMS */}
            {/* ================================================= */}

            {loading ? (

              <div
                className="
                  flex
                  justify-center
                  items-center
                  py-32
                "
              >
                <span className="loading loading-spinner loading-lg text-primary"></span>
              </div>

            ) : (

              <div>

                <div className="space-y-5">

                  {currentProblems.map(
                    (problem, index) => {

                      const isSolved =
                        solvedProblems.some(
                          (sp) =>
                            sp._id === problem._id
                        );

                      return (

                        <div
                          key={problem._id}
                          className="
                            group
                            bg-base-100
                            text-base-content
                            border
                            border-base-300
                            rounded-2xl
                            p-6
                            shadow-sm
                            hover:shadow-lg
                            hover:border-primary/40
                            transition-all
                            duration-200
                          "
                        >

                          <div
                            className="
                              flex
                              items-center
                              gap-4
                              sm:gap-5
                            "
                          >

                            {/* NUMBER */}

                            <div
                              className={`
                                w-16
                                h-16
                                sm:w-17.5
                                sm:h-17.5
                                rounded-xl
                                flex
                                items-center
                                justify-center
                                text-xl
                                sm:text-2xl
                                font-bold
                                shrink-0

                                ${                                
                                'bg-info/10 text-info'                                   
                                }
                                
                              `}
                            >
                              {String(
                                index + 1
                              ).padStart(2, '0')}
                            </div>


                            {/* CONTENT */}

                            <div className="flex-1 min-w-0">

                              {/* TITLE */}

                              <div
                                className="
                                  flex
                                  items-center
                                  gap-2
                                  mb-3
                                "
                              >

                                {user ? (

                                  <NavLink
                                    to={`/problem/${problem._id}`}
                                    className="
                                      text-lg
                                      sm:text-xl
                                      font-bold
                                      text-base-content
                                      hover:text-primary
                                      transition
                                      truncate
                                    "
                                  >
                                    {problem.title}
                                  </NavLink>

                                ) : (

                                  <button
                                    onClick={() =>
                                      navigate(
                                        '/login'
                                      )
                                    }
                                    className="
                                      text-left
                                      text-lg
                                      sm:text-xl
                                      font-bold
                                      text-base-content
                                      hover:text-primary
                                      transition
                                      truncate
                                    "
                                  >
                                    {problem.title}
                                  </button>

                                )}


                                {/* SOLVED */}

                                {user &&
                                  isSolved && (

                                    <span
                                      className="
                                        badge
                                        badge-success
                                        badge-sm
                                        shrink-0
                                        gap-1
                                      "
                                    >

                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-3 h-3"
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                          clipRule="evenodd"
                                        />
                                      </svg>

                                      <span className="hidden sm:inline">
                                        Solved
                                      </span>

                                    </span>

                                  )}

                              </div>


                              {/* BADGES */}

                              <div
                                className="
                                  flex
                                  items-center
                                  gap-2
                                  flex-wrap
                                "
                              >

                                <span
                                  className={`
                                    badge
                                    badge-sm
                                    px-3
                                    py-3
                                    font-semibold
                                    ${getDifficultyBadgeColor(
                                      problem.difficulty
                                    )}
                                  `}
                                >
                                  {capitalize(
                                    problem.difficulty
                                  )}
                                </span>


                                {(problem.tags || []).map(
                                  (tag) => (

                                    <span
                                      key={tag}
                                      className="
                                        badge
                                        badge-sm
                                        badge-info
                                        badge-outline
                                        px-3
                                        py-3
                                      "
                                    >
                                      {tag}
                                    </span>

                                  )
                                )}

                              </div>

                            </div>


                            {/* BOOKMARK */}

                            <button
                              type="button"
                              className="
                                hidden
                                sm:flex
                                w-10
                                h-10
                                items-center
                                justify-center
                                text-base-content/60
                                hover:text-primary
                                transition
                                shrink-0
                              "
                              title="Bookmark"
                            >

                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-6 h-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="1.8"
                                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z"
                                />
                              </svg>

                            </button>


                            {/* ARROW */}

                            <button
                              type="button"
                              onClick={() =>
                                user
                                  ? navigate(
                                      `/problem/${problem._id}`
                                    )
                                  : navigate(
                                      '/login'
                                    )
                              }
                              className="
                                w-8
                                h-10
                                flex
                                items-center
                                justify-center
                                text-base-content/60
                                group-hover:text-primary
                                transition
                                shrink-0
                              "
                            >

                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-6 h-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>

                            </button>

                          </div>

                        </div>

                      );
                    }
                  )}

                </div>


                {/* ================================================= */}
                {/* PAGINATION */}
                {/* ================================================= */}

                {totalPages > 1 && (

                  <div
                    className="
                      flex
                      justify-center
                      items-center
                      gap-2
                      mt-8
                      flex-wrap
                    "
                  >

                    {/* PREVIOUS */}

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage(
                          (prev) => prev - 1
                        )
                      }
                    >
                      ← Prev
                    </button>


                    {/* PAGE NUMBERS */}

                    {Array.from(
                      {
                        length: totalPages,
                      },
                      (_, index) => index + 1
                    ).map((page) => (

                      <button
                        key={page}
                        type="button"
                        onClick={() =>
                          setCurrentPage(page)
                        }
                        className={`
                          btn
                          btn-sm
                          ${
                            currentPage === page
                              ? 'btn-primary'
                              : 'btn-outline'
                          }
                        `}
                      >
                        {page}
                      </button>

                    ))}


                    {/* NEXT */}

                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={
                        currentPage === totalPages
                      }
                      onClick={() =>
                        setCurrentPage(
                          (prev) => prev + 1
                        )
                      }
                    >
                      Next →
                    </button>

                  </div>

                )}


                {/* ================================================= */}
                {/* NO PROBLEMS */}
                {/* ================================================= */}

                {filteredProblems.length === 0 && (

                  <div
                    className="
                      bg-base-100
                      border
                      border-base-300
                      rounded-2xl
                      py-20
                      text-center
                    "
                  >

                    <div className="text-5xl mb-4">
                      🔍
                    </div>

                    <h3 className="text-xl font-bold">
                      No problems found
                    </h3>

                    <p className="text-base-content/60 mt-2">
                      Try changing your filters.
                    </p>

                    <button
                      onClick={resetFilters}
                      className="btn btn-primary btn-sm mt-5"
                    >
                      Reset Filters
                    </button>

                  </div>

                )}

              </div>

            )}

          </section>


          {/* ================================================= */}
          {/* RIGHT SIDEBAR */}
          {/* ================================================= */}

          <aside className="space-y-5">

            {/* KEEP CODING */}

            <div
              className="
                bg-primary/10
                border
                border-primary/30
                rounded-2xl
                p-7
                overflow-hidden
                relative
                min-h-46.25
              "
            >

              <div
                className="
                  absolute
                  right-5
                  top-4
                  text-2xl
                  opacity-70
                "
              >
                ✨
              </div>

              <div
                className="
                  absolute
                  right-5
                  bottom-2
                  text-6xl
                "
              >
                🏆
              </div>

              <h2
                className="
                  text-xl
                  font-bold
                  text-base-content
                  relative
                  z-10
                  max-w-55
                  leading-8
                "
              >
                Keep coding,
                <br />
                keep growing! 🚀
              </h2>

              <p
                className="
                  text-base-content/70
                  mt-3
                  max-w-55
                  leading-7
                  relative
                  z-10
                "
              >
                Solve problems and improve your skills.
              </p>

            </div>


            {/* YOUR PROGRESS */}

            <div
              className="
                bg-base-100
                border
                border-base-300
                rounded-2xl
                p-7
                shadow-sm
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-3
                  mb-6
                "
              >

                <div className="text-primary">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 17l6-6 4 4 8-9"
                    />
                  </svg>

                </div>

                <h2 className="text-xl font-bold">
                  Your Progress
                </h2>

              </div>


              <div
                className="
                  grid
                  grid-cols-3
                  gap-2
                  text-center
                "
              >

                <div>

                  <p className="text-2xl font-bold text-success">
                    {totalSolved}
                  </p>

                  <p className="text-sm text-base-content/60 mt-1">
                    Solved
                  </p>

                </div>


                <div>

                  <p className="text-2xl font-bold text-info">
                    {totalProblems}
                  </p>

                  <p className="text-sm text-base-content/60 mt-1">
                    Problems
                  </p>

                </div>


                <div>

                  <p className="text-2xl font-bold text-secondary">
                    {progressPercentage}%
                  </p>

                  <p className="text-sm text-base-content/60 mt-1">
                    Progress
                  </p>

                </div>

              </div>


              <progress
                className="
                  progress
                  progress-success
                  w-full
                  mt-6
                "
                value={progressPercentage}
                max="100"
              />

            </div>


            {/* DIFFICULTY DISTRIBUTION */}

            <div
              className="
                bg-base-100
                border
                border-base-300
                rounded-2xl
                p-7
                shadow-sm
              "
            >

              <h2 className="text-xl font-bold mb-6">
                Difficulty Distribution
              </h2>


              <div
                className="
                  flex
                  items-center
                  gap-6
                "
              >

                <div
                  className="
                    w-31.25
                    h-31.25
                    rounded-full
                    shrink-0
                    flex
                    items-center
                    justify-center
                  "
                  style={{
                    background: `
                      conic-gradient(
                        hsl(var(--su)) 0% ${easyPercentage}%,
                        hsl(var(--wa)) ${easyPercentage}% ${
                          easyPercentage +
                          mediumPercentage
                        }%,
                        hsl(var(--er)) ${
                          easyPercentage +
                          mediumPercentage
                        }% 100%
                      )
                    `,
                  }}
                >

                  <div
                    className="
                      w-19.5
                      h-19.5
                      rounded-full
                      bg-base-100
                      flex
                      items-center
                      justify-center
                    "
                  >
                  </div>

                </div>


                <div className="flex-1 space-y-4 -ml-37 mr-20">

                  <DifficultyRow
                    label="Easy"
                    percentage={easyPercentage}
                    count={easyCount}
                    color="text-success"
                  />

                  <DifficultyRow
                    label="Medium"
                    percentage={mediumPercentage}
                    count={mediumCount}
                    color="text-warning"
                  />

                  <DifficultyRow
                    label="Hard"
                    percentage={hardPercentage}
                    count={hardCount}
                    color="text-error"
                  />

                </div>

              </div>

            </div>


            {/* POPULAR TAGS */}

            <div
              className="
                bg-base-100
                border
                border-base-300
                rounded-2xl
                p-7
                shadow-sm
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-3
                  mb-5
                "
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-6 h-6 text-base-content/70"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 7h.01M7 3h5l8 8-5 5-8-8V3z"
                  />
                </svg>


                <h2 className="text-xl font-bold">
                  Popular Tags
                </h2>

              </div>


              <div
                className="
                  flex
                  flex-wrap
                  gap-2
                "
              >

                {popularTags.length > 0 ? (

                  popularTags.map((tag) => (

                    <button
                      key={tag}
                      onClick={() => {
                        setFilters({
                          ...filters,
                          tag,
                        });

                        setCurrentPage(1);
                      }}
                      className="
                        badge
                        badge-info
                        badge-outline
                        px-4
                        py-4
                        cursor-pointer
                        hover:bg-info
                        hover:text-info-content
                        transition
                      "
                    >
                      {tag}
                    </button>

                  ))

                ) : (

                  <span className="text-base-content/60">
                    No tags available
                  </span>

                )}

              </div>


              {popularTags.length > 0 && (

                <button
                  onClick={() => {
                    setFilters({
                      ...filters,
                      tag: 'all',
                    });

                    setCurrentPage(1);
                  }}
                  className="
                    mt-6
                    text-primary
                    font-semibold
                    hover:opacity-80
                    transition
                    flex
                    items-center
                    gap-2
                  "
                >
                  View all tags

                  <span className="text-lg">
                    →
                  </span>

                </button>

              )}

            </div>

            {/* DAILY CHALLENGE */}

            <div
              className="
                bg-linear-to-br
                from-primary/10
                via-base-100
                to-secondary/10
                border
                border-primary/20
                rounded-2xl
                p-7
                shadow-sm
                relative
                overflow-hidden
              "
            >

              {/* Decorative Icon */}
              <div
                className="
                  absolute
                  -right-3
                  -top-3
                  text-7xl
                  opacity-10
                  rotate-12
                "
              >
                ⚡
              </div>


              {/* Header */}
              <div className="flex items-center gap-3 mb-4">

                <div
                  className="
                    w-11
                    h-11
                    rounded-xl
                    bg-warning/15
                    flex
                    items-center
                    justify-center
                    text-2xl
                  "
                >
                  ⚡
                </div>

                <div>
                  <h2 className="text-lg font-bold">
                    Daily Challenge
                  </h2>

                  <p className="text-xs text-base-content/60">
                    Keep your streak alive
                  </p>
                </div>

              </div>


              {/* Challenge Text */}
              <p className="text-sm text-base-content/70 leading-6 mb-5">
                Solve at least one problem today and
                keep improving your coding skills.
              </p>


              {/* Streak */}
              <div
                className="
                  flex
                  items-center
                  justify-between
                  bg-base-200
                  rounded-xl
                  px-4
                  py-3
                  mb-5
                "
              >

                <div>
                  <p className="text-xs text-base-content/60">
                    Current Streak
                  </p>

                  <p className="text-xl font-bold text-warning">
                    🔥 0 Days
                  </p>
                </div>


                <div className="text-right">
                  <p className="text-xs text-base-content/60">
                    Goal
                  </p>

                  <p className="font-bold">
                    7 Days
                  </p>
                </div>

              </div>


              {/* Button */}
              <button
                onClick={() => {
                  setFilters({
                    ...filters,
                    status: 'all',
                    difficulty: 'all',
                  });

                  setCurrentPage(1);

                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                  });
                }}
                className="
                  btn
                  btn-primary
                  btn-sm
                  w-full
                  rounded-xl
                "
              >
                Start Solving →
              </button>

            </div>

          </aside>

        </div>

      </main>

    </div>
  );
}


// =====================================================
// DIFFICULTY BADGE
// =====================================================

const getDifficultyBadgeColor = (
  difficulty
) => {

  switch (difficulty?.toLowerCase()) {

    case 'easy':
      return 'badge-success';

    case 'medium':
      return 'badge-warning';

    case 'hard':
      return 'badge-error';

    default:
      return 'badge-neutral';
  }
};


// =====================================================
// CAPITALIZE
// =====================================================

const capitalize = (value) => {

  if (!value) return '';

  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
};


// =====================================================
// DIFFICULTY ROW
// =====================================================

function DifficultyRow({
  label,
  percentage,
  count,
  color,
}) {

  return (

    <div
      className="
        flex
        items-center
        justify-between
        gap-3
      "
    >

      <div
        className="
          flex
          items-center
          gap-2
        "
      >

        <span
          className={`
            w-3
            h-3
            rounded-full
            bg-current
            ${color}
          `}
        ></span>

        <span className="text-sm text-base-content/80">
          {label}
        </span>

      </div>


      <span className="text-sm font-semibold text-base-content/80">
        {percentage}%
      </span>

    </div>

  );
}


export default PublicHomePage;