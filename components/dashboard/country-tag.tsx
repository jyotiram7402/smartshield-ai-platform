/** Two-letter country code chip. Flag emoji do not render on Windows, so codes are clearer. */
export function CountryTag({ code }: { code: string }) {
  return <span className="mr-1.5 inline-block w-[22px] rounded-sm bg-muted py-px text-center align-[1px] font-mono text-[10px] font-medium text-muted-foreground">{code}</span>;
}
