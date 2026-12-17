export default function Loading({ failed, retry }) {
  return <div className="loading" role="status">
    {failed ? <>Couldn’t load this view. <button onClick={retry}>Try again</button></> : "Loading…"}
  </div>;
}
