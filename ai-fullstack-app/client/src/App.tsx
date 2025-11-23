import { useState, useEffect } from "react";

function App() {
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [ask, setAsk] = useState("");
  const [aiResponse, setAiResponse] = useState("");

  const addNote = async () => {
    await fetch("http://localhost:5000/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: note })
    });
    setNote("");
    loadNotes();
  };

  const loadNotes = async () => {
    const res = await fetch("http://localhost:5000/api/notes");
    setNotes(await res.json());
  };

 const askAI = async () => {
  setAiResponse(""); 

  const response = await fetch("http://localhost:5000/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: ask })
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  
  while (true) {
    const { value, done } = await reader!.read();
    if (done) break;
    const chunk = decoder.decode(value);
    setAiResponse(prev => prev + chunk);
  }
};


  useEffect(() => {
    loadNotes();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>🧠 AI Notes Assistant</h2>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder="Write a note..."
        style={{ width: "100%" }}
      />
      <button onClick={addNote}>Save Note</button>

      <h3>📒 Your Notes</h3>
      {notes.map((n: any, i) => (
        <p key={i}>📝 {n.text}</p>
      ))}

      <h3>🤖 Ask AI about your notes</h3>
      <textarea
        value={ask}
        onChange={(e) => setAsk(e.target.value)}
        rows={3}
        placeholder="Ask AI something..."
        style={{ width: "100%" }}
      />
      <button onClick={askAI}>Ask AI</button>

      <h3>💡 AI Response</h3>
      <p>{aiResponse}</p>
    </div>
  );
}

export default App;
