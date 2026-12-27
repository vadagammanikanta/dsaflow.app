import React from 'react';

// Zero-XSS markdown renderer built purely from React elements.
// Never uses dangerouslySetInnerHTML or innerHTML.

function renderInline(text, keyPrefix) {
  const nodes = [];
  // Matches `code`, **bold**, or *italic*
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match;
  let partIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code key={`${keyPrefix}-c-${partIdx++}`} className="ai-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${partIdx++}`}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`${keyPrefix}-i-${partIdx++}`}>
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-code-block">
      <div className="ai-code-header">
        <span className="ai-code-lang">{language || 'code'}</span>
        <button
          type="button"
          className={`ai-copy-code-btn ${copied ? 'ai-copy-code-btn--copied' : ''}`}
          onClick={handleCopy}
          title="Copy code"
        >
          {copied ? '✓ Copied!' : '⧉ Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderTextSegment(segment, segIdx) {
  const lines = segment.split('\n');
  const elements = [];
  let listItems = [];
  let listOrdered = false;

  const flushList = (keySuffix) => {
    if (listItems.length === 0) return;
    if (listOrdered) {
      elements.push(
        <ol key={`ol-${segIdx}-${keySuffix}`} className="ai-msg-ul">
          {listItems.map((item, i) => (
            <li key={i} className="ai-msg-li-num">{renderInline(item, `oli-${segIdx}-${keySuffix}-${i}`)}</li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={`ul-${segIdx}-${keySuffix}`} className="ai-msg-ul">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item, `uli-${segIdx}-${keySuffix}-${i}`)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(lineIdx);
      return;
    }

    if (/^---+$/.test(trimmed)) {
      flushList(lineIdx);
      elements.push(<hr key={`hr-${segIdx}-${lineIdx}`} className="ai-msg-hr" />);
      return;
    }

    const h3 = /^### (.+)$/.exec(trimmed);
    if (h3) {
      flushList(lineIdx);
      elements.push(<h4 key={`h4-${segIdx}-${lineIdx}`} className="ai-msg-h4">{renderInline(h3[1], `h4-${segIdx}-${lineIdx}`)}</h4>);
      return;
    }
    const h2 = /^## (.+)$/.exec(trimmed);
    if (h2) {
      flushList(lineIdx);
      elements.push(<h3 key={`h3-${segIdx}-${lineIdx}`} className="ai-msg-h3">{renderInline(h2[1], `h3-${segIdx}-${lineIdx}`)}</h3>);
      return;
    }
    const h1 = /^# (.+)$/.exec(trimmed);
    if (h1) {
      flushList(lineIdx);
      elements.push(<h2 key={`h2-${segIdx}-${lineIdx}`} className="ai-msg-h2">{renderInline(h1[1], `h2-${segIdx}-${lineIdx}`)}</h2>);
      return;
    }

    const ulMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    if (ulMatch) {
      if (listItems.length > 0 && listOrdered) flushList(lineIdx);
      listOrdered = false;
      listItems.push(ulMatch[1]);
      return;
    }

    const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (olMatch) {
      if (listItems.length > 0 && !listOrdered) flushList(lineIdx);
      listOrdered = true;
      listItems.push(olMatch[1]);
      return;
    }

    flushList(lineIdx);
    elements.push(
      <p key={`p-${segIdx}-${lineIdx}`} className="ai-msg-p">
        {renderInline(line, `p-${segIdx}-${lineIdx}`)}
      </p>
    );
  });

  flushList('end');
  return elements;
}

export function SafeMarkdown({ content = '' }) {
  const source = String(content ?? '');
  const parts = [];
  const fenceRe = /```(\w+)?\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = fenceRe.exec(source)) !== null) {
    if (match.index > lastIndex) {
      parts.push(...renderTextSegment(source.slice(lastIndex, match.index), idx++));
    }
    parts.push(
      <CodeBlock
        key={`code-${idx++}`}
        language={match[1] || 'code'}
        code={match[2].trim()}
      />
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < source.length) {
    parts.push(...renderTextSegment(source.slice(lastIndex), idx));
  }

  return <>{parts}</>;
}
