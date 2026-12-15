import { useEffect } from 'react';

// Rel bisa ditarik dengan mouse, lalu meluncur pelan sampai berhenti (seperti di HP).
// Di HP tidak dipakai karena geser jari bawaan browser sudah halus.
export default function useDragScroll(ref) {
  useEffect(() => {
    const element = ref.current;
    let isDown = false;
    let isDragged = false;
    let startX = 0;
    let startScroll = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0; // piksel per milidetik
    let frame = 0;

    // Luncuran: kecepatan berkurang sedikit demi sedikit setiap frame
    const glide = () => {
      velocity *= 0.95;
      element.scrollLeft -= velocity * 16;
      if (Math.abs(velocity) > 0.02) {
        frame = requestAnimationFrame(glide);
      }
    };

    const handleDown = (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      // Mencegah gambar ikut terseret dan teks terblok
      event.preventDefault();
      cancelAnimationFrame(frame);
      isDown = true;
      isDragged = false;
      startX = event.clientX;
      lastX = event.clientX;
      startScroll = element.scrollLeft;
      lastTime = event.timeStamp;
      velocity = 0;
    };

    const handleMove = (event) => {
      if (!isDown) return;
      if (Math.abs(event.clientX - startX) > 5) {
        isDragged = true;
        element.style.cursor = 'grabbing';
      }
      element.scrollLeft = startScroll - (event.clientX - startX);
      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) {
        velocity = (event.clientX - lastX) / elapsed;
      }
      lastX = event.clientX;
      lastTime = event.timeStamp;
    };

    const handleUp = (event) => {
      if (!isDown) return;
      isDown = false;
      element.style.cursor = '';
      // Kalau mouse sempat diam sebelum dilepas, tidak perlu meluncur
      if (event.timeStamp - lastTime > 80) {
        velocity = 0;
      }
      frame = requestAnimationFrame(glide);
    };

    // Setelah menarik rel, jangan sampai baju yang di bawah mouse ikut terbuka
    const handleClick = (event) => {
      if (isDragged) {
        event.preventDefault();
        event.stopPropagation();
        isDragged = false;
      }
    };

    element.addEventListener('pointerdown', handleDown);
    element.addEventListener('click', handleClick, true);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);

    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('pointerdown', handleDown);
      element.removeEventListener('click', handleClick, true);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [ref]);
}
