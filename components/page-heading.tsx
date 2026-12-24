export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <header className="flex flex-col gap-2">
      <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      {description && (
        <p className="max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
    </header>
  )
}
