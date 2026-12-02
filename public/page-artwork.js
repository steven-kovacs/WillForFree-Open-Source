export async function preparePageArtwork(container, maxWait = 650) {
  const images = [...container.querySelectorAll("img[src]")];
  if (!images.length) return;

  const decoded = Promise.allSettled(images.map(async image => {
    image.classList.add("artwork-pending");
    // An imported page's images need to start loading before the page is mounted.
    if (!image.isConnected) image.src = image.getAttribute("src");
    try {
      await image.decode();
    } finally {
      image.classList.remove("artwork-pending");
    }
  }));
  let deadline;
  await Promise.race([decoded, new Promise(resolve => { deadline = setTimeout(resolve, maxWait); })]);
  clearTimeout(deadline);
  for (const image of images) {
    if (image.classList.contains("artwork-pending")) image.classList.add("artwork-deferred");
  }
}
