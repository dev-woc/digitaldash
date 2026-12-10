import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import type { Post } from "@/lib/types";

const components: Components = {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
};

export function WriteupPost({ post }: { post: Post }) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-white">{post.title}</h2>
      <div className="md">
        <ReactMarkdown components={components}>{post.body ?? ""}</ReactMarkdown>
      </div>
    </div>
  );
}
