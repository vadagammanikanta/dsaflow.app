// Syntax-highlighted line renderer for MemoryVisualizer3D.

// Custom highlighting of code tokens
export default function CodeLine({ text, isHighlighted }) {
  const keywords = ['const', 'let', 'var', 'function', 'class', 'def', 'if', 'else', 'elif', 'while', 'for', 'in', 'return', 'new', 'delete', 'Node', 'TreeNode', 'NULL', 'nullptr', 'None', 'self', 'public', 'private', 'void', 'int', 'struct', 'and', 'not', 'or'];
  
  const parts = text.split(/(\s+|\W)/);
  const rendered = parts.map((part, i) => {
    if (keywords.includes(part)) {
      return <span key={i} style={{ color: '#c792ea', fontWeight: 'bold' }}>{part}</span>;
    }
    if (part.startsWith('//') || part.startsWith('#')) {
      return <span key={i} style={{ color: 'rgba(255, 255, 255, 0.35)', fontStyle: 'italic' }}>{part}</span>;
    }
    if (!isNaN(part) && part.trim() !== '') {
      return <span key={i} style={{ color: '#f78c6c' }}>{part}</span>;
    }
    if (['{', '}', '(', ')', '[', ']', ';', ',', '.'].includes(part)) {
      return <span key={i} style={{ color: '#89ddff' }}>{part}</span>;
    }
    return <span key={i} style={{ color: '#eeffff' }}>{part}</span>;
  });

  return (
    <div style={{
      display: 'flex',
      background: isHighlighted ? 'rgba(124, 77, 255, 0.22)' : 'transparent',
      borderLeft: isHighlighted ? '4px solid #7c4dff' : '4px solid transparent',
      padding: '3px 10px',
      fontFamily: 'var(--font-code)',
      fontSize: '0.73rem',
      lineHeight: '1.55',
      whiteSpace: 'pre',
      transition: 'background 0.15s, border-left 0.15s'
    }}>
      {rendered}
    </div>
  );
};
