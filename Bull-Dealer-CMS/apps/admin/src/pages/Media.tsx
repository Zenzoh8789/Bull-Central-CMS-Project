import { useState } from "react";
import { useReadQuery, useWriteMutation, errorText } from "../services/api";
import { Status } from "../components/Status";
export function Media() {
  const [cursors, setCursors] = useState<number[]>([0]);
  const q = useReadQuery(`media?limit=100&before=${cursors[cursors.length - 1]}`);
  const [write, { isLoading }] = useWriteMutation();
  const [message, setMessage] = useState("");
  return (
    <>
      <h1>Media library</h1>
      <p>
        Upload PNG, JPEG, WebP or PDF files up to 10 MB. Select uploaded media
        directly in content editors.
      </p>
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          try {
            await write({ path: "media", body: new FormData(form) }).unwrap();
            form.reset();
            setMessage("File uploaded.");
          } catch (e) {
            setMessage(errorText(e));
          }
        }}
      >
        <label>
          File
          <input
            name="file"
            type="file"
            required
            accept="image/png,image/jpeg,image/webp,application/pdf"
          />
        </label>
        <button className="primary" disabled={isLoading}>
          {isLoading ? "Uploading…" : "Upload file"}
        </button>
      </form>
      <p role="status">{message}</p>
      <Status query={q} />
      <div className="media-pagination"><button disabled={cursors.length === 1 || q.isFetching} onClick={() => setCursors(prev => prev.slice(0,-1))}>Previous</button><span>Page {cursors.length}</span><button disabled={q.isFetching || q.data?.length !== 100} onClick={() => setCursors(prev => [...prev, q.data[q.data.length - 1].id])}>Next</button></div>
      <div className="media-grid">
        {q.data?.map((m: any) => (
          <article className="panel" key={m.id}>
            {m.mime.startsWith("image/") ? (
              <img src={m.url} alt={m.original_name} />
            ) : (
              <div className="pdf-icon">PDF</div>
            )}
            <h3>{m.original_name}</h3>
            <small>{Math.ceil(m.size_bytes / 1024)} KB</small>
            <a href={m.url} target="_blank" rel="noreferrer">
              Open file ↗
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
