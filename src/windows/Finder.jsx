import { WindowControls } from "#components";
import WindowWrapper from "#hoc/WindowWrapper";
import useLocationStore from "#store/location";
import useWindowStore from "#store/window";
import { usePortfolio } from "../hooks/usePortfolio";

const keyOf = item => item.type || "project-" + item.id;

function Folders({ locations }) {
  const openWindow = useWindowStore(state => state.openWindow);
  const { activeKey, setActiveKey } = useLocationStore();
  const favorites = Object.values(locations);
  const projects = locations.work.children;
  const current = [...favorites, ...projects].find(item => keyOf(item) === activeKey) || locations.work;

  function openItem(item) {
    if (item.kind === "folder") return setActiveKey(keyOf(item));
    if (item.fileType === "pdf") return openWindow("resume");
    openWindow(item.fileType + "file", item);
  }

  function list(title, items) {
    return (
      <div>
        <h3>{title}</h3>
        <ul>
          {items.map(item => (
            <li key={keyOf(item)} className={item === current ? "active" : "not-active"}>
              <button className="flex items-center gap-2 w-full" onClick={() => setActiveKey(keyOf(item))}
                title={item.name} aria-current={item === current ? "page" : undefined}>
                <img src={item.icon} className="w-4" alt="" />
                <span className="text-sm truncate">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex bg-white h-[min(28rem,65dvh)]">
      <div className="sidebar overflow-y-auto">
        {list("Favourites", favorites)}
        {list("Work", projects)}
      </div>
      <ul className="content" aria-label={current.name}>
        {current.children.map(item => (
          <li key={item.id}>
            <button onClick={() => openItem(item)}>
              <img src={item.icon} alt="" />
              <span>{item.name}</span>
            </button>
          </li>
        ))}
        {!current.children.length && <li className="col-span-full text-gray-500">Folder is empty</li>}
      </ul>
    </div>
  );
}

function Finder() {
  const { data, failed, retry } = usePortfolio("finder");
  return (
    <>
      <div id="window-header">
        <WindowControls target="finder" />
        <h2 className="text-gray-700 font-semibold">Finder</h2>
      </div>
      {data ? <Folders locations={data.locations} /> : (
        <div className="p-8 bg-white" role="status">
          {failed ? <>Couldn’t load folders. <button className="underline" onClick={retry}>Retry</button></>
            : "Loading folders…"}
        </div>
      )}
    </>
  );
}

const FinderWindow = WindowWrapper(Finder, "finder");
export default FinderWindow;
