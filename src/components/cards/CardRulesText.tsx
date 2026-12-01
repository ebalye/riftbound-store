interface CardRulesTextProps {
  text: string;
  className?: string;
}

export function CardRulesText({ text, className = "" }: CardRulesTextProps) {
  if (!text) return null;
  const parts = text.split(/(_[^_]+_)/g);

  return (
    <p className={`text-sm leading-relaxed text-slate-300 ${className}`}>
      {parts.map((part, idx) => {
        if (part.startsWith("_") && part.endsWith("_")) {
          return (
            <em key={idx} className="text-slate-400 italic">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </p>
  );
}
