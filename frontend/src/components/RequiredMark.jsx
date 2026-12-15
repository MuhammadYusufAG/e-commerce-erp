// Tanda bintang merah untuk kolom wajib diisi.
// aria-hidden: pembaca layar sudah membacakan "wajib" dari atribut required di input.
export default function RequiredMark() {
  return <span aria-hidden="true" className="ml-0.5 text-red-600">*</span>;
}
