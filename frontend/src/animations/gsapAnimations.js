import gsap from 'gsap';

export const revealPage = (container) => {
  if (!container) return;
  gsap.fromTo(
    container,
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
  );
};

export const staggerCards = (selector) => {
  gsap.fromTo(
    selector,
    { opacity: 0, y: 40, rotateX: -10 },
    {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.6,
      stagger: 0.1,
      ease: 'power3.out',
    }
  );
};

export const animateCounter = (element, endValue, duration = 1.5) => {
  if (!element) return;
  const obj = { val: 0 };
  gsap.to(obj, {
    val: endValue,
    duration,
    ease: 'power2.out',
    onUpdate: () => {
      element.textContent = Math.round(obj.val);
    },
  });
};

export const magneticHover = (el, strength = 0.3) => {
  if (!el) return () => {};
  const onMove = (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, { x: x * strength, y: y * strength, duration: 0.3, ease: 'power2.out' });
  };
  const onLeave = () => gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', onLeave);
  return () => {
    el.removeEventListener('mousemove', onMove);
    el.removeEventListener('mouseleave', onLeave);
  };
};
