import { enDocs, zhDocs } from "fumadocs-mdx:collections/server";
import { loader } from "fumadocs-core/source";

export const enSource = loader({
  baseUrl: "/docs",
  source: enDocs.toFumadocsSource(),
});

export const zhSource = loader({
  baseUrl: "/zh-hans/docs",
  source: zhDocs.toFumadocsSource(),
});
