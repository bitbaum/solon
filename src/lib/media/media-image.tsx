import Image, { getImageProps, type ImageProps } from "next/image";
import { avifLoader, hasVariants } from "./loader";

/**
 * next/image for a bundled photograph. With `NEXT_PUBLIC_MEDIA_BASE` set it
 * draws a `<picture>`: AVIF for the browsers that read it, WebP for the rest,
 * both straight from the bucket at the width the layout needs, with the same
 * blur placeholder. Unset, it is next/image as it always was.
 */
export default function MediaImage(props: ImageProps) {
  const src =
    typeof props.src === "string"
      ? props.src
      : "default" in props.src
        ? props.src.default.src
        : props.src.src;
  if (!hasVariants(src)) return <Image {...props} alt={props.alt} />;
  const { props: img } = getImageProps(props);
  const {
    props: { srcSet: avif },
  } = getImageProps({ ...props, loader: avifLoader });
  return (
    <picture>
      <source type="image/avif" srcSet={avif} sizes={img.sizes} />
      {/* getImageProps gives next/image's own <img> props: sizes, srcset, blur, loading. */}
      <img {...img} alt={img.alt} />
    </picture>
  );
}
