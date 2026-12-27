import { SafeMarkdown } from '../../services/markdown.jsx';

export default function AdminAiAssistant({ aiChat, aiThinking, aiInput, setAiInput, onSubmit }) {
  return (
    <div className="admin-ai-chat">
      <div className="chat-window">
        {aiChat.map((msg, i) => (
          <div key={i} className={`chat-bubble ${msg.role}`}>
            <div className="chat-avatar">{msg.role === 'ai' ? '🧠' : '👨‍💻'}</div>
            <div className="chat-content">
              <SafeMarkdown content={String(msg.content || '').replace(/\\n/g, '\n')} />
            </div>
          </div>
        ))}
        {aiThinking && (
          <div className="chat-bubble ai thinking">
            <div className="chat-avatar">🧠</div>
            <div className="chat-content">Analyzing parameters...</div>
          </div>
        )}
      </div>
      <form className="chat-input-area" onSubmit={onSubmit}>
        <input
          type="text"
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          placeholder="Ask about stats, revenue, or email drafts..."
          className="admin-input"
          style={{ margin: 0 }}
        />
        <button type="submit" className="admin-btn" style={{ width: 'auto', padding: '0 24px' }}>
          Send
        </button>
      </form>
    </div>
  );
}
