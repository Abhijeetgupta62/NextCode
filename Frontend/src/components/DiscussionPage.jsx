import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';

function DiscussionPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('All Discussions');
  const [activeTag, setActiveTag] = useState('All');
  const [search, setSearch] = useState('');

  const tabs = [
    'All Discussions',
    'Questions',
    'Solutions',
    'Tips',
  ];

  const tags = [
    'All',
    'DSA',
    'C++',
    'JavaScript',
    'Dynamic Programming',
    'Graphs',
    'Arrays',
    'Interview',
  ];

  // Temporary frontend data.
  // Backend se data aane ke baad isko API response se replace karenge.
  const discussions = [
    {
      id: 1,
      title: 'How should I approach Dynamic Programming problems?',
      description:
        'I understand the basic concept of DP, but I struggle to identify when a problem can be solved using DP. What approach do you follow?',
      author: 'Abhijeet Gupta',
      initials: 'AG',
      time: '2 hours ago',
      replies: 18,
      views: 342,
      likes: 27,
      tags: ['Dynamic Programming', 'DSA'],
      category: 'Questions',
    },
    {
      id: 2,
      title: 'Best approach for Two Sum — HashMap or Two Pointer?',
      description:
        'Both approaches work in different situations. Which one do you prefer in interviews and why?',
      author: 'Rahul Sharma',
      initials: 'RS',
      time: '4 hours ago',
      replies: 12,
      views: 218,
      likes: 21,
      tags: ['Arrays', 'C++'],
      category: 'Questions',
    },
    {
      id: 3,
      title: 'My roadmap for becoming a better competitive programmer',
      description:
        'Sharing the roadmap I have been following for DSA, Codeforces and contests. Would love to hear your suggestions.',
      author: 'Aman Verma',
      initials: 'AV',
      time: '6 hours ago',
      replies: 24,
      views: 516,
      likes: 46,
      tags: ['Competitive Programming', 'Roadmap'],
      category: 'Tips',
    },
    {
      id: 4,
      title: 'Clean way to implement Binary Search in C++',
      description:
        'Here is a simple template I use for binary search. Let me know if there are edge cases I should consider.',
      author: 'Priya Singh',
      initials: 'PS',
      time: 'Yesterday',
      replies: 9,
      views: 191,
      likes: 17,
      tags: ['Binary Search', 'C++'],
      category: 'Solutions',
    },
    {
      id: 5,
      title: 'What are the most important Graph algorithms for interviews?',
      description:
        'Preparing for SDE interviews and currently revising Graphs. Which algorithms should I prioritize?',
      author: 'Kunal Mehta',
      initials: 'KM',
      time: 'Yesterday',
      replies: 31,
      views: 624,
      likes: 39,
      tags: ['Graphs', 'Interview'],
      category: 'Questions',
    },
    {
      id: 6,
      title: 'Sliding Window — the pattern that finally clicked',
      description:
        'A short explanation of how I started recognizing sliding-window problems and the mistakes I made initially.',
      author: 'Neha Patel',
      initials: 'NP',
      time: '2 days ago',
      replies: 14,
      views: 278,
      likes: 33,
      tags: ['Sliding Window', 'DSA'],
      category: 'Tips',
    },
  ];

  const filteredDiscussions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return discussions.filter((discussion) => {
      const tabMatch =
        activeTab === 'All Discussions' ||
        discussion.category === activeTab;

      const tagMatch =
        activeTag === 'All' ||
        discussion.tags.some(
          (tag) => tag.toLowerCase() === activeTag.toLowerCase()
        );

      const searchMatch =
        !query ||
        discussion.title.toLowerCase().includes(query) ||
        discussion.description.toLowerCase().includes(query) ||
        discussion.author.toLowerCase().includes(query) ||
        discussion.tags.some((tag) =>
          tag.toLowerCase().includes(query)
        );

      return tabMatch && tagMatch && searchMatch;
    });
  }, [activeTab, activeTag, search]);

  const clearFilters = () => {
    setSearch('');
    setActiveTag('All');
    setActiveTab('All Discussions');
  };

  return (
    <div className="min-h-screen bg-base-200 text-base-content overflow-x-hidden">
      <main className="max-w-350 mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">

        {/* ================================================= */}
        {/* HEADER */}
        {/* ================================================= */}

        <section className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">

            <div>
              <div className="flex items-center gap-3 mb-3">

                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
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
                      d="M8 10h8M8 14h5m7-2a8 8 0 01-8 8 8.5 8.5 0 01-3.8-.9L4 20l.9-3.2A8 8 0 1112 20"
                    />
                  </svg>
                </div>

                <span className="text-sm font-semibold text-primary">
                  Community
                </span>

              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Discussions
              </h1>

              <p className="text-base-content/60 mt-3 max-w-2xl text-sm sm:text-base leading-7">
                Ask questions, share solutions, discuss problems and learn
                together with the coding community.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/discussions/new')}
              className="btn btn-primary rounded-xl px-6 shadow-sm"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 5v14M5 12h14"
                />
              </svg>

              New Discussion
            </button>

          </div>
        </section>

        {/* ================================================= */}
        {/* MAIN GRID */}
        {/* ================================================= */}

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">

          {/* ================================================= */}
          {/* LEFT SIDE */}
          {/* ================================================= */}

          <section className="min-w-0">

            {/* ================================================= */}
            {/* SEARCH + TABS */}
            {/* ================================================= */}

            <div className="bg-base-100 border border-base-300 rounded-2xl p-4 sm:p-5 shadow-sm mb-5">

              <div className="relative">

                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 pointer-events-none">

                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeWidth="1.8"
                      d="m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z"
                    />
                  </svg>

                </div>

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search discussions..."
                  className="input input-bordered w-full h-13 pl-11 bg-base-100 border-base-300 rounded-xl focus:border-primary"
                />

              </div>

              <div className="flex gap-2 mt-4 overflow-x-auto pb-1">

                {tabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`btn btn-sm rounded-lg whitespace-nowrap ${
                      activeTab === tab
                        ? 'btn-primary'
                        : 'btn-ghost'
                    }`}
                  >
                    {tab}
                  </button>
                ))}

              </div>

            </div>

            {/* ================================================= */}
            {/* LIST HEADER */}
            {/* ================================================= */}

            <div className="flex items-center justify-between mb-4 px-1">

              <div>
                <h2 className="font-bold text-lg">
                  {activeTab === 'All Discussions'
                    ? 'Latest Discussions'
                    : activeTab}
                </h2>

                <p className="text-xs text-base-content/50 mt-1">
                  {filteredDiscussions.length} discussions
                </p>
              </div>

              <select className="select select-sm select-bordered rounded-lg bg-base-100">
                <option>Latest</option>
                <option>Most Replies</option>
                <option>Most Viewed</option>
                <option>Most Liked</option>
              </select>

            </div>

            {/* ================================================= */}
            {/* DISCUSSION LIST */}
            {/* ================================================= */}

            <div className="space-y-4">

              {filteredDiscussions.length > 0 ? (

                filteredDiscussions.map((discussion) => (

                  <article
                    key={discussion.id}
                    onClick={() =>
                      navigate(`/discussions/${discussion.id}`)
                    }
                    className="group bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer"
                  >

                    <div className="flex gap-4 sm:gap-5">

                      {/* VOTE */}

                      <div className="hidden sm:flex flex-col items-center gap-1 shrink-0 pt-1">

                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          className="w-9 h-9 rounded-lg text-base-content/50 hover:bg-primary/10 hover:text-primary flex items-center justify-center transition"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="m6 15 6-6 6 6"
                            />
                          </svg>
                        </button>

                        <span className="font-bold text-sm">
                          {discussion.likes}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => e.stopPropagation()}
                          className="w-9 h-9 rounded-lg text-base-content/50 hover:bg-base-200 flex items-center justify-center transition"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="m18 9-6 6-6-6"
                            />
                          </svg>
                        </button>

                      </div>

                      {/* CONTENT */}

                      <div className="flex-1 min-w-0">

                        <div className="flex items-start justify-between gap-3">

                          <h3 className="text-base sm:text-lg font-bold leading-7 group-hover:text-primary transition">
                            {discussion.title}
                          </h3>

                          <button
                            type="button"
                            onClick={(e) => e.stopPropagation()}
                            className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg text-base-content/40 hover:text-primary hover:bg-primary/10 shrink-0"
                            title="Save discussion"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="w-5 h-5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeWidth="1.8"
                                d="M6 4.5A2.5 2.5 0 018.5 2h7A2.5 2.5 0 0118 4.5V21l-6-3-6 3V4.5z"
                              />
                            </svg>
                          </button>

                        </div>

                        <p className="text-sm text-base-content/60 leading-6 mt-2 line-clamp-2">
                          {discussion.description}
                        </p>

                        {/* TAGS */}

                        <div className="flex flex-wrap items-center gap-2 mt-4">

                          {discussion.tags.map((tag) => (

                            <button
                              key={tag}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveTag(tag);
                              }}
                              className="badge badge-info badge-outline px-3 py-3 text-xs font-medium hover:bg-info hover:text-info-content transition"
                            >
                              {tag}
                            </button>

                          ))}

                        </div>

                        {/* META */}

                        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-base-200">

                          <div className="flex items-center gap-3 min-w-0">

                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                              {discussion.initials}
                            </div>

                            <div className="min-w-0">

                              <p className="text-sm font-semibold truncate">
                                {discussion.author}
                              </p>

                              <p className="text-xs text-base-content/50">
                                {discussion.time}
                              </p>

                            </div>

                          </div>

                          <div className="flex items-center gap-4 text-xs text-base-content/50">

                            <span className="flex items-center gap-1.5">

                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeWidth="1.8"
                                  d="M8 10h8M8 14h5m7-2a8 8 0 01-8 8 8.5 8.5 0 01-3.8-.9L4 20l.9-3.2A8 8 0 1112 20"
                                />
                              </svg>

                              {discussion.replies}

                            </span>

                            <span className="flex items-center gap-1.5">

                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeWidth="1.8"
                                  d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"
                                />
                                <circle cx="12" cy="12" r="2.5" />
                              </svg>

                              {discussion.views}

                            </span>

                            <span className="hidden sm:inline">
                              {discussion.likes} likes
                            </span>

                          </div>

                        </div>

                      </div>

                    </div>

                  </article>

                ))

              ) : (

                <div className="bg-base-100 border border-base-300 rounded-2xl py-20 text-center">

                  <div className="text-5xl mb-4">
                    🔍
                  </div>

                  <h3 className="text-xl font-bold">
                    No discussions found
                  </h3>

                  <p className="text-sm text-base-content/60 mt-2">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="btn btn-primary btn-sm mt-5 rounded-lg"
                  >
                    Clear Filters
                  </button>

                </div>

              )}

            </div>

          </section>

          {/* ================================================= */}
          {/* RIGHT SIDEBAR */}
          {/* ================================================= */}

          <aside className="space-y-5">

            {/* COMMUNITY CARD */}

            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-7 relative overflow-hidden">

              <div className="absolute -right-5 -top-7 text-8xl opacity-10">
                💬
              </div>

              <div className="relative z-10">

                <div className="w-11 h-11 rounded-xl bg-primary text-primary-content flex items-center justify-center text-xl mb-5">
                  ✨
                </div>

                <h2 className="text-xl font-bold">
                  Learn together,
                  <br />
                  grow together.
                </h2>

                <p className="text-sm text-base-content/65 leading-6 mt-3">
                  Share what you know, ask questions and help other
                  developers improve.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('/discussions/new')}
                  className="btn btn-primary btn-sm rounded-lg mt-5"
                >
                  Start a Discussion
                </button>

              </div>

            </div>

            {/* POPULAR TAGS */}

            <div className="bg-base-100 border border-base-300 rounded-2xl p-6 shadow-sm">

              <div className="flex items-center justify-between mb-5">

                <h2 className="text-lg font-bold">
                  Popular Tags
                </h2>

                <span className="text-xs text-primary font-semibold">
                  Explore
                </span>

              </div>

              <div className="flex flex-wrap gap-2">

                {tags.slice(1).map((tag) => (

                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setActiveTag(
                        activeTag === tag ? 'All' : tag
                      )
                    }
                    className={`badge px-3 py-4 cursor-pointer transition ${
                      activeTag === tag
                        ? 'badge-info'
                        : 'badge-info badge-outline hover:bg-info hover:text-info-content'
                    }`}
                  >
                    {tag}
                  </button>

                ))}

              </div>

            </div>

            {/* TRENDING */}

            <div className="bg-base-100 border border-base-300 rounded-2xl p-6 shadow-sm">

              <div className="flex items-center gap-3 mb-5">

                <div className="w-9 h-9 rounded-lg bg-warning/10 text-warning flex items-center justify-center">
                  🔥
                </div>

                <div>

                  <h2 className="font-bold">
                    Trending Discussions
                  </h2>

                  <p className="text-xs text-base-content/50">
                    Popular right now
                  </p>

                </div>

              </div>

              <div className="space-y-4">

                {[
                  ['How to prepare Graphs for interviews?', '31 replies'],
                  ['Best DSA roadmap for 2026', '24 replies'],
                  ['DP patterns everyone should know', '18 replies'],
                  ['C++ STL tricks that save time', '15 replies'],
                ].map(([title, replies], index) => (

                  <button
                    key={title}
                    type="button"
                    onClick={() =>
                      navigate(`/discussions/${index + 1}`)
                    }
                    className="w-full text-left group"
                  >

                    <div className="flex gap-3">

                      <span className="text-sm font-bold text-primary w-5">
                        0{index + 1}
                      </span>

                      <div className="min-w-0">

                        <p className="text-sm font-semibold leading-5 group-hover:text-primary transition">
                          {title}
                        </p>

                        <p className="text-xs text-base-content/45 mt-1">
                          {replies}
                        </p>

                      </div>

                    </div>

                  </button>

                ))}

              </div>

            </div>

            {/* COMMUNITY STATS */}

            <div className="bg-base-100 border border-base-300 rounded-2xl p-6 shadow-sm">

              <h2 className="text-lg font-bold mb-5">
                Community Stats
              </h2>

              <div className="grid grid-cols-2 gap-3">

                <div className="bg-base-200 rounded-xl p-4">
                  <p className="text-2xl font-bold text-primary">
                    2.4K
                  </p>
                  <p className="text-xs text-base-content/55 mt-1">
                    Discussions
                  </p>
                </div>

                <div className="bg-base-200 rounded-xl p-4">
                  <p className="text-2xl font-bold text-success">
                    8.7K
                  </p>
                  <p className="text-xs text-base-content/55 mt-1">
                    Replies
                  </p>
                </div>

                <div className="bg-base-200 rounded-xl p-4">
                  <p className="text-2xl font-bold text-info">
                    1.6K
                  </p>
                  <p className="text-xs text-base-content/55 mt-1">
                    Members
                  </p>
                </div>

                <div className="bg-base-200 rounded-xl p-4">
                  <p className="text-2xl font-bold text-warning">
                    342
                  </p>
                  <p className="text-xs text-base-content/55 mt-1">
                    Online now
                  </p>
                </div>

              </div>

            </div>

            {/* GUIDELINES */}

            <div className="border border-base-300 rounded-2xl p-6">

              <div className="flex items-center gap-3 mb-4">

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-base-content/60"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeWidth="1.8"
                    d="M12 9v3m0 4h.01M5.5 20h13a2 2 0 001.7-3L13.7 4a2 2 0 00-3.4 0l-6.5 13a2 2 0 001.7 3z"
                  />
                </svg>

                <h2 className="font-bold">
                  Community Guidelines
                </h2>

              </div>

              <ul className="text-xs text-base-content/55 leading-6 space-y-1.5">
                <li>• Be respectful and helpful.</li>
                <li>• Search before creating a post.</li>
                <li>• Do not share complete contest solutions.</li>
                <li>• Keep discussions focused on learning.</li>
              </ul>

            </div>

          </aside>

        </div>

      </main>
    </div>
  );
}

export default DiscussionPage;