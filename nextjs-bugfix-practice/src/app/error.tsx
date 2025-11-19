"use client";

export default function Error({ error, reset }: any) {
  return (
    <div style={{ padding: 20 }}>
      <h2>Something went wrong!</h2>
      <pre>{error?.message}</pre>
      <button onClick={() => reset()}>Try Again</button>
    </div>
  );
}
