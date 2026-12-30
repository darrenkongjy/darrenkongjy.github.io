{
  // Opened from your own PC: show reminders for media that is still missing. Never shown online.
  if (location.protocol === 'file:') document.documentElement.classList.add('draft');

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Clips: <figure data-clip="media/x.mp4"> shows its drawing until the video exists and has loaded.
  const showClip = fig => {
    const v = document.createElement('video');
    v.muted = v.loop = v.playsInline = true;
    v.controls = still || fig.classList.contains('big');
    v.preload = 'metadata';
    v.onloadeddata = () => {
      fig.replaceChildren(v);
      fig.parentElement.querySelector('.need.line')?.remove();
      if (!still) v.play().catch(() => { v.controls = true; });
    };
    v.src = fig.dataset.clip;
  };
  const near = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { near.unobserve(e.target); showClip(e.target); }
  }), { rootMargin: '300px' });
  document.querySelectorAll('[data-clip]').forEach(f => near.observe(f));

  // Screenshots: the reminder box is swapped for the picture once the file exists.
  document.querySelectorAll('[data-pic]').forEach(box => {
    const img = new Image();
    img.alt = box.dataset.alt || '';
    img.onload = () => {
      const f = document.createElement('figure');
      f.className = 'shot'; f.append(img); box.replaceWith(f);
    };
    img.src = box.dataset.pic;
  });
}
