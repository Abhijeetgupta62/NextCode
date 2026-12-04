import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";


// Typewriter Markdown Component
function TypewriterMarkdown({ content, onTyping }) {
    const [displayedText, setDisplayedText] = useState("");

    useEffect(() => {
        setDisplayedText("");
    }, [content]);

    useEffect(() => {
        if (displayedText.length >= content.length) return;

        const timer = setTimeout(() => {
            setDisplayedText(prev =>
                content.slice(0, Math.min(prev.length + 3, content.length))
            );
        }, 20);

        return () => clearTimeout(timer);
    }, [displayedText, content]);

    useEffect(() => {
        onTyping?.();
    }, [displayedText, onTyping]);

    const isTyping = displayedText.length < content.length;

    return (
        <div>
            <div className="prose prose-sm max-w-none dark:prose-invert wrap-break-word
                [&_h1]:mt-3 [&_h1]:mb-1
                [&_h2]:mt-2 [&_h2]:mb-1
                [&_h3]:mt-2 [&_h3]:mb-0.5
                [&_p]:mb-2">

                <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                    components={{
                        h1: ({ children }) => (
                            <h1 className="text-xl font-bold mt-3 mb-1">
                                {children}
                            </h1>
                        ),

                        h2: ({ children }) => (
                            <h2 className="text-lg font-bold mt-2 mb-1">
                                {children}
                            </h2>
                        ),

                        h3: ({ children }) => (
                            <h3 className="text-base font-bold mt-2 mb-0.5">
                                {children}
                            </h3>
                        ),

                        p: ({ children }) => (
                            <p className="mb-2 leading-7 last:mb-0">
                                {children}
                            </p>
                        ),

                        ul: ({ children }) => (
                            <ul className="list-disc pl-5 mb-3 space-y-1">
                                {children}
                            </ul>
                        ),

                        ol: ({ children }) => (
                            <ol className="list-decimal pl-5 mb-3 space-y-1">
                                {children}
                            </ol>
                        ),

                        li: ({ children }) => (
                            <li className="pl-1">{children}</li>
                        ),

                        strong: ({ children }) => (
                            <strong className="font-bold">
                                {children}
                            </strong>
                        ),

                        blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-primary pl-3 my-3 italic">
                                {children}
                            </blockquote>
                        ),

                        code: ({ children, className }) => {
                            const isBlock = className?.startsWith("language-");

                            return isBlock ? (
                                <code className={className}>
                                    {children}
                                </code>
                            ) : (
                                <code className="bg-base-300 px-1.5 py-0.5 rounded text-sm">
                                    {children}
                                </code>
                            );
                        },

                        pre: ({ children }) => (
                            <pre className="bg-base-300 p-3 rounded-lg overflow-x-auto my-3 text-sm">
                                {children}
                            </pre>
                        ),

                        table: ({ children }) => (
                            <div className="overflow-x-auto my-3">
                                <table className="table table-sm">
                                    {children}
                                </table>
                            </div>
                        ),

                        hr: () => (
                            <hr className="my-3 border-base-300" />
                        )
                    }}
                >
                    {displayedText}
                </ReactMarkdown>
            </div>

            {isTyping && (
                <span className="inline-block w-1.5 h-4 bg-primary animate-pulse ml-1 align-middle" />
            )}
        </div>
    );
}


function ChatAi({ problem }) {

    const [messages, setMessages] = useState([
        {
            role: "model",
            parts: [{ text: "Hi, How are you?" }]
        }
    ]);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm();

    const messagesEndRef = useRef(null);

    // Auto scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    // Handle typing scroll
    const handleTypingScroll = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "auto"
        });
    };

    // Send message
    const onSubmit = async (data) => {

        const userMessage = {
            role: "user",
            parts: [{ text: data.message }]
        };

        setMessages(prev => [...prev, userMessage]);

        reset();

        try {

            // Remove initial dummy message from history
            const conversationHistory = messages
                .filter(msg =>
                    msg.role === "user" || msg.role === "model"
                )
                .filter((msg, index) =>
                    !(index === 0 && msg.role === "model")
                );

            const updatedMessages = [
                ...conversationHistory,
                userMessage
            ];

            const response = await axiosClient.post("/ai/chat", {
                messages: updatedMessages,
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setMessages(prev => [
                ...prev,
                {
                    role: "model",
                    parts: [
                        { text: response.data.message }
                    ]
                }
            ]);

        } catch (error) {

            console.error(
                "API Error:",
                error.response?.data || error.message
            );

            setMessages(prev => [
                ...prev,
                {
                    role: "model",
                    parts: [{
                        text:
                            error.response?.data?.message ||
                            "Error from AI Chatbot"
                    }]
                }
            ]);
        }
    };


    return (
        <div className="flex flex-col h-screen max-h-[80vh] min-h-125">

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">

                {messages.map((msg, index) => (

                    <div
                        key={index}
                        className={`chat ${
                            msg.role === "user"
                                ? "chat-end"
                                : "chat-start"
                        }`}
                    >

                        <div className={`chat-bubble ${
                            msg.role === "user"
                                ? "chat-bubble-primary"
                                : "bg-base-200 text-base-content"
                        } max-w-[90%] h-auto`}>

                            {msg.role === "model" ? (

                                <TypewriterMarkdown
                                    content={msg.parts[0].text}
                                    onTyping={handleTypingScroll}
                                />

                            ) : (

                                <div className="whitespace-pre-wrap wrap-break-word">
                                    {msg.parts[0].text}
                                </div>

                            )}

                        </div>

                    </div>

                ))}


                {/* Waiting Animation */}
                {isSubmitting && (

                    <div className="chat chat-start">

                        <div className="chat-bubble bg-base-200 text-base-content">

                            <span className="loading loading-dots loading-md">Thinking</span>

                        </div>

                    </div>

                )}

                <div ref={messagesEndRef} />

            </div>


            {/* Message Input */}
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="sticky bottom-0 p-4 bg-base-100 border-t"
            >

                <div className="flex items-center gap-2">

                    <input
                        placeholder="Ask me anything..."
                        className="input input-bordered flex-1"
                        disabled={isSubmitting}
                        {...register("message", {
                            required: true,
                            minLength: 2
                        })}
                    />

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={isSubmitting || !!errors.message}
                    >
                        <Send size={20} />
                    </button>

                </div>

            </form>

        </div>
    );
}

export default ChatAi;
