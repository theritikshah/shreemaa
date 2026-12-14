import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";

import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId, dataset });

/** Build a cdn.sanity.io URL for an image field, e.g. `urlFor(doc.image).width(800).url()`. */
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format");
}
