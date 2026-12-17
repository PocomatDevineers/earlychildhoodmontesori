// Only transform the original versioned uploads returned by the blog API.
// Leave signed URLs, existing transformations and other image hosts intact.
const upload = /^https?:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?=v\d+\/)/;

export function blogImage(src: string, width: 400 | 800) {
  if (!upload.test(src)) return { src };

  const resize = (w: number) => src.replace(upload, `$&f_auto,q_auto,w_${w},c_limit/`);
  if (width === 800) return { src: resize(800) };

  return {
    src: resize(400),
    srcSet: `${resize(400)} 400w, ${resize(800)} 800w`,
    sizes: 'auto, (min-width: 1024px) calc((100vw - 152px) / 3), (min-width: 768px) calc((100vw - 76px) / 2), 100vw',
  };
}
