export const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
export const formatWeight = (kg: number) => `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }).format(kg)} kg`;
export const readImage = (f: File) => new Promise<string>((ok, fail) => {
  if (!f.type.startsWith("image/")) return fail("File harus gambar");
  if (f.size > 400 * 1024) return fail("Gambar maksimal 400 KB");
  const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(f);
});
