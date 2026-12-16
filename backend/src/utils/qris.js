// kode pemeriksa (CRC16) di ujung teks QRIS
export const crc16 = (text) => {
  let crc = 0xFFFF;
  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
};

// teks QRIS tersusun dari: 2 digit kode, 2 digit panjang, lalu isi
const parse = (text) => {
  const tags = [];
  for (let i = 0; i < text.length;) {
    const length = Number(text.slice(i + 2, i + 4));
    tags.push([text.slice(i, i + 2), text.slice(i + 4, i + 4 + length)]);
    i += 4 + length;
  }
  return tags;
};

const join = ([id, value]) => id + String(value.length).padStart(2, '0') + value;

// nama dan nomor merchant, untuk dicocokkan dengan bukti bayar
export const getMerchant = (staticQris) => {
  const tags = parse(staticQris?.trim() ?? '');
  // tag 26 sampai 45 berisi data akun; subtag 01 adalah nomor merchant (diawali 9360)
  const number = tags
    .filter(([id]) => Number(id) >= 26 && Number(id) <= 45)
    .map(([, value]) => parse(value).find(([id]) => id === '01')?.[1])
    .find((value) => /^9360\d{14}/.test(value ?? ''));

  return {
    name: tags.find(([id]) => id === '59')?.[1] ?? null,
    number: number?.slice(0, 18) ?? null,
  };
};

export const makeDynamicQris = (staticQris, amount) => {
  const source = staticQris?.trim();
  if (!source || crc16(source.slice(0, -4)) !== source.slice(-4)) {
    throw new Error('QRIS_STATIC kosong atau tidak utuh');
  }

  const tags = parse(source)
    .filter(([id]) => id !== '54' && id !== '63')
    // 12 = dinamis
    .map(([id, value]) => [id, id === '01' ? '12' : value]);
  // nominal
  tags.push(['54', String(amount)]);
  tags.sort((a, b) => a[0].localeCompare(b[0]));

  const data = `${tags.map(join).join('')}6304`;
  return data + crc16(data);
};
