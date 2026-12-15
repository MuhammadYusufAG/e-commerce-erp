export default function ColorTags({ colors, selectedKey, onSelect }) {
  return (
    <div role="group" aria-label="Pilih warna" className="flex flex-wrap gap-2">
      {colors.map((color) => (
        <button
          key={color.key}
          type="button"
          aria-pressed={color.key === selectedKey}
          className="flex cursor-pointer items-center gap-2 rounded-lg border-2 border-transparent bg-white px-3 py-2 text-xs shadow-sm aria-pressed:border-[#1B2CC1]"
          onClick={() => onSelect(color.key)}
        >
          <span
            aria-hidden="true"
            className="size-4 rounded-full border border-black/20"
            style={{ backgroundColor: color.hex }}
          />
          {color.label}
        </button>
      ))}
    </div>
  );
}
