import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getPublishedPosts } from "../utils/posts";

export const GET: APIRoute = async (context) => {
  const posts = await getPublishedPosts();

  return rss({
    title: "Burak Kılınç",
    description:
      "Burak Kılınç'in yazılım, tasarım ve öğrendikleri üzerine notları.",
    site: context.site ?? "https://burakwa.github.io",
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/yazilar/${post.id}/`,
    })),
    customData: "<language>tr-TR</language>",
  });
};
