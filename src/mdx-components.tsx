import type { MDXComponents } from "mdx/types";
import { Todo } from "@/components/Todo";

const components: MDXComponents = { Todo };

export function useMDXComponents(): MDXComponents {
  return components;
}
