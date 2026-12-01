import type { ReactNode } from "react";
import { RiftboundGlyph } from "@/components/cards/RiftboundGlyph";

interface CardRulesTextProps {
  text: string;
  className?: string;
}

const TOKEN_RE =
  /:rb_(\w+):|\[([^\]]+)\]|_((?::rb_\w+:|[^_])+?)_|\n/g;

function renderTokens(input: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let matchIndex = 0;

  for (const match of input.matchAll(TOKEN_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      nodes.push(
        <span key={`${keyPrefix}-t-${matchIndex}`}>
          {input.slice(lastIndex, index)}
        </span>,
      );
    }

    const glyph = match[1];
    const keyword = match[2];
    const italic = match[3];

    if (glyph) {
      nodes.push(<RiftboundGlyph key={`${keyPrefix}-g-${matchIndex}`} name={glyph} />);
    } else if (keyword) {
      if (keyword === ">" || keyword === ">>") {
        nodes.push(
          <span key={`${keyPrefix}-a-${matchIndex}`} className="mx-0.5 text-[#00E5FF]">
            ▸
          </span>,
        );
      } else {
        nodes.push(
          <span
            key={`${keyPrefix}-k-${matchIndex}`}
            className="font-mono mx-0.5 inline-flex items-center rounded bg-[#1E2235] px-1 py-0.5 align-middle text-[9px] leading-none font-bold text-[#00E5FF]"
          >
            {renderTokens(keyword, `${keyPrefix}-k-${matchIndex}`)}
          </span>,
        );
      }
    } else if (italic) {
      nodes.push(
        <em key={`${keyPrefix}-i-${matchIndex}`} className="text-slate-400 italic">
          {renderTokens(italic, `${keyPrefix}-i-${matchIndex}`)}
        </em>,
      );
    } else {
      nodes.push(<br key={`${keyPrefix}-br-${matchIndex}`} />);
    }

    lastIndex = index + match[0].length;
    matchIndex += 1;
  }

  if (lastIndex < input.length) {
    nodes.push(<span key={`${keyPrefix}-end`}>{input.slice(lastIndex)}</span>);
  }
  return nodes;
}

export function CardRulesText({ text, className = "" }: CardRulesTextProps) {
  if (!text) return null;
  return (
    <p className={`text-sm leading-relaxed text-slate-300 ${className}`}>
      {renderTokens(text, "rt")}
    </p>
  );
}
