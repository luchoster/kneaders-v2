/**
 * The announcement line above the header: white on the sage bar. Phones get the
 * first announcement; wider screens add the next one or two, split by rules.
 */
export function TopBar({ items }: { items: string[] }) {
  const shown = items?.filter(Boolean).slice(0, 3) ?? [];
  if (!shown.length) return null;
  const from = ["flex", "hidden md:flex", "hidden xl:flex"];
  return (
    <div role="region" aria-label="Announcements" className="bg-k-sage">
      <ul className="mx-auto flex max-w-[1280px] items-center justify-center gap-x-4 px-(--k-gutter) py-2.5 text-center font-body text-[13.5px] leading-[1.5] font-medium tracking-[0.01em] text-white">
        {shown.map((text, i) => (
          <li key={text} className={`items-center gap-x-4 ${from[i]}`}>
            {i > 0 && <span aria-hidden className="h-3.5 w-px bg-white" />}
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
