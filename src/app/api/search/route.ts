import { createSearchAPI } from "fumadocs-core/search/server";
import { enSource, zhSource } from "@/lib/source";

export const dynamic = "force-static";

const enIndexes = enSource.getPages().map((page) => ({
  id: page.url,
  title: page.data.title,
  description: page.data.description,
  url: page.url,
  structuredData: page.data.structuredData,
}));

const zhIndexes = zhSource.getPages().map((page) => ({
  id: page.url,
  title: page.data.title,
  description: page.data.description,
  url: page.url,
  structuredData: page.data.structuredData,
}));

export const { staticGET: GET } = createSearchAPI("advanced", {
  indexes: [...enIndexes, ...zhIndexes],
});
