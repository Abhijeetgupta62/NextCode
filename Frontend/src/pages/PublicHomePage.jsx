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

  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);

        const { data } = await axiosClient.get(
          '/problem/getAllProblem'
        );

        setProblems(data);
      } catch (error) {
        console.error('Error fetching problems:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get(
          '/problem/problemSolvedByUser'
        );

        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();

    if (user) {
      fetchSolvedProblems();
    } else {
      setSolvedProblems([]);
    }
  }, [user]);

  const filteredProblems = problems.filter((problem) => {
    const difficultyMatch =
      filters.difficulty === 'all' ||
      problem.difficulty === filters.difficulty;

    const tagMatch =
      filters.tag === 'all' ||
      problem.tags.includes(filters.tag);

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
  });

  return (
    <div className="min-h-screen bg-base-200 pt-20">

      {/* ================= NAVBAR ================= */}
      <nav className="navbar bg-base-100 fixed top-0 left-0 w-full z-50 h-20 min-h-20 px-8 shadow-lg">

        {/* Logo */}
        <div className="flex-1">
          <NavLink
            to="/"
            className="text-3xl font-bold text-white hover:text-cyan-400 transition"
          >
            NextCode
          </NavLink>
        </div>

        {/* Center Navigation */}
        <div className="hidden lg:flex items-center gap-3">

          {/* Problems */}
          <NavLink
            to="/"
            className="btn btn-ghost text-lg font-semibold"
          >
            Problems
          </NavLink>

          {/* Contests */}
          <NavLink
            to="/contests"
            className="btn btn-ghost text-lg font-semibold"
          >
            Contests
          </NavLink>

          {/* Leaderboard */}
          <NavLink
            to="/leaderboard"
            className="btn btn-ghost text-lg font-semibold"
          >
            Leaderboard
          </NavLink>

          {/* Discussions */}
          <NavLink
            to="/discussions"
            className="btn btn-ghost text-lg font-semibold"
          >
            Discussions
          </NavLink>

        </div>

        {/* Right Side */}
        <div className="flex-none flex items-center gap-3 ml-8">

          {/* Login */}
          <NavLink
            to="/login"
            className="btn btn-outline btn-success"
          >
            Login
          </NavLink>

          {/* Signup */}
          <NavLink
            to="/signup"
            className="btn btn-outline btn-primary"
          >
            Signup
          </NavLink>

        </div>

      </nav>


      {/* ================= MAIN CONTENT ================= */}
      <div className="container mx-auto p-4">

        {/* ================= FILTERS ================= */}
        <div className="flex flex-wrap gap-4 mb-6">

          {/* Status Filter */}
          <select
            className="select select-bordered"
            value={filters.status}
            onChange={(e) =>
              setFilters({
                ...filters,
                status: e.target.value
              })
            }
          >
            <option value="all">
              All Problems
            </option>

            <option value="solved">
              Solved Problems
            </option>
          </select>


          {/* Difficulty Filter */}
          <select
            className="select select-bordered"
            value={filters.difficulty}
            onChange={(e) =>
              setFilters({
                ...filters,
                difficulty: e.target.value
              })
            }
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


          {/* Tag Filter */}
          <select
            className="select select-bordered"
            value={filters.tag}
            onChange={(e) =>
              setFilters({
                ...filters,
                tag: e.target.value
              })
            }
          >
            <option value="all">
              All Tags
            </option>

            <option value="string">
              String
            </option>

            <option value="hashtable">
              Hashtable
            </option>

            <option value="array">
              Array
            </option>

            <option value="linkedList">
              Linked List
            </option>

            <option value="graph">
              Graph
            </option>

            <option value="dp">
              DP
            </option>
          </select>

        </div>


        {/* ================= LOADING ================= */}
        {loading ? (

          <div className="flex justify-center items-center py-20">
            <span className="loading loading-spinner loading-lg"></span>
          </div>

        ) : (

          /* ================= PROBLEMS ================= */
          <div className="grid gap-4">

            {filteredProblems.map((problem, index) => {

              const isSolved = solvedProblems.some(
                (sp) => sp._id === problem._id
              );

              return (

                <div
                  key={problem._id}
                  className="card bg-base-100 shadow-xl"
                >

                  <div className="card-body">

                    {/* Problem Title Row */}
                    <div className="flex items-center justify-between">

                      <h2 className="card-title flex items-center">

                        {/* Problem Number */}
                        <span className="text-white w-8 text-right mr-2">
                          {String(index + 1).padStart(2, '0')}.
                        </span>


                        {/* Problem Title */}
                        {user ? (

                          <NavLink
                            to={`/problem/${problem._id}`}
                            className="hover:text-cyan-200"
                          >
                            {problem.title}
                          </NavLink>

                        ) : (

                          <button
                            onClick={() => navigate('/login')}
                            className="hover:text-cyan-200 text-left"
                          >
                            {problem.title}
                          </button>

                        )}

                      </h2>


                      {/* Solved Badge */}
                      {user && isSolved && (

                        <div className="badge badge-success gap-2">

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>

                          Solved

                        </div>

                      )}

                    </div>


                    {/* Difficulty + Tags */}
                    <div className="flex gap-2 flex-wrap">

                      {/* Difficulty */}
                      <div
                        className={`badge ${getDifficultyBadgeColor(
                          problem.difficulty
                        )}`}
                      >
                        {problem.difficulty}
                      </div>


                      {/* Tags */}
                      <div className="flex gap-2 flex-wrap">

                        {problem.tags.map((tag) => (

                          <div
                            key={tag}
                            className="badge badge-outline badge-info"
                          >
                            {tag}
                          </div>

                        ))}

                      </div>

                    </div>

                  </div>

                </div>

              );
            })}


            {/* No Problems */}
            {filteredProblems.length === 0 && (

              <div className="text-center py-10">

                <p className="text-gray-500">
                  No problems found.
                </p>

              </div>

            )}

          </div>

        )}

      </div>

    </div>
  );
}


/* ================= DIFFICULTY BADGE ================= */

const getDifficultyBadgeColor = (difficulty) => {
  switch (difficulty.toLowerCase()) {
    case 'easy': return 'badge-success badge-neutral';
    case 'medium': return 'badge-warning badge-neutral';
    case 'hard': return 'badge-error';
    default: return 'badge-neutral';
  }
};


export default PublicHomePage;