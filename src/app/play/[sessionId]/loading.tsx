// Shown instantly when opening a story, while its messages load.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading story" className="vn-frame">
      <div className="stage relative flex h-dvh w-full items-end bg-canvas p-4 sm:p-6">
        <div className="vn-box vn-lane shimmer mx-auto h-36 w-full max-w-[52rem]" />
      </div>
    </div>
  );
}
