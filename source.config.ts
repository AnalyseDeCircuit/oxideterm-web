import { defineConfig, defineDocs } from "fumadocs-mdx/config";

export const enDocs = defineDocs({
  dir: "content/docs/en",
});

export const zhDocs = defineDocs({
  dir: "content/docs/zh-hans",
});

function remarkMermaid() {
  return (tree: { children?: Array<Record<string, unknown>> }) => {
    const walk = (node: Record<string, unknown>) => {
      const children = node.children;
      if (!Array.isArray(children)) return;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i] as Record<string, unknown>;
        if (child.type === "code" && child.lang === "mermaid" && typeof child.value === "string") {
          children[i] = {
            type: "mdxJsxFlowElement",
            name: "Mermaid",
            attributes: [
              {
                type: "mdxJsxAttribute",
                name: "chart",
                value: child.value,
              },
            ],
            children: [],
          };
        } else {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [remarkMermaid],
  },
});
