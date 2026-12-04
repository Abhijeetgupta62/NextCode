
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

import "katex/dist/katex.min.css";

const MarkdownRenderer = ({ content }) => {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold mt-6 mb-3">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="text-xl font-bold mt-5 mb-3">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="text-lg font-semibold mt-4 mb-2">
              {children}
            </h3>
          ),

          p: ({ children }) => (
            <p className="mb-3 leading-7">
              {children}
            </p>
          ),

          ul: ({ children }) => (
            <ul className="list-disc pl-6 mb-4 space-y-2">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="list-decimal pl-6 mb-4 space-y-2">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li>{children}</li>
          ),

          strong: ({ children }) => (
            <strong className="font-bold">
              {children}
            </strong>
          ),

          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary pl-4 my-4 italic">
              {children}
            </blockquote>
          ),

          code: ({ children, className }) => {
            const isBlock = className?.startsWith("language-");

            return isBlock ? (
              <code className={className}>{children}</code>
            ) : (
              <code className="bg-base-300 px-1.5 py-0.5 rounded text-sm">
                {children}
              </code>
            );
          },

          pre: ({ children }) => (
            <pre className="bg-base-300 p-4 rounded-xl overflow-x-auto my-4 text-sm">
              {children}
            </pre>
          ),

          table: ({ children }) => (
            <div className="overflow-x-auto my-4">
              <table className="table table-zebra w-full">
                {children}
              </table>
            </div>
          ),

          hr: () => <hr className="my-5 border-base-300" />
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
