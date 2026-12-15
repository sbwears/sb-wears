export const resolveImageUrl = (image) => {
  if (!image) return "";
  if (/^(https?:|data:|blob:)/i.test(image) || image.startsWith("/")) {
    return image;
  }
  return `/image/${image}`;
};
