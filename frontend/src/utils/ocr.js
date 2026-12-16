// pustaka OCR cukup besar, jadi baru dimuat saat dibutuhkan
export const createOcrWorker = async () => {
  const module = await import('tesseract.js');
  const createWorker = module.createWorker ?? module.default.createWorker;
  return createWorker('ind');
};

export const readImage = async (image) => {
  const worker = await createOcrWorker();
  try {
    const { data } = await worker.recognize(image);
    return data.text;
  } finally {
    await worker.terminate();
  }
};
