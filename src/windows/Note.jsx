import { useState } from "react";
import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";

function Note() {
  const [draft, setDraft] = useState(() => sessionStorage.getItem("rito-note") || "");

  return (
    <>
      <div className="window-header"><WindowControls target="note" /><h2>Sticky note</h2></div>
      <textarea aria-label="Sticky note" placeholder="Jot down a question for Rito…"
        value={draft} maxLength={2500} onChange={event => {
          setDraft(event.target.value);
          sessionStorage.setItem("rito-note", event.target.value);
        }} />
      <small>{/^hello,? world[!.]?$/i.test(draft.trim()) ? "Hello, Rito. We’ve been trying to reach you about your dataset’s extended warranty." : "Saved in this tab only"}</small>
    </>
  );
}

const NoteWindow = WindowWrapper(Note, "note");
export default NoteWindow;
