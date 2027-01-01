import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";
import { Card, Cards } from "fumadocs-ui/components/card";
import { Mermaid } from "@/components/docs/Mermaid";

export function getMDXComponents(components?: Record<string, unknown>) {
  return {
    ...defaultMdxComponents,
    Callout,
    Card,
    Cards,
    Mermaid,
    ...components,
  };
}
