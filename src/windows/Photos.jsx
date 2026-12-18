import { useRef, useState } from "react";
import useWindowStore from "#store/window";
import usePreferences from "#store/preferences";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import Loading from "#components/Loading";
import { usePortfolio } from "../hooks/usePortfolio";
import { ChevronLeft, ChevronRight, LayoutGrid } from "lucide-react";

function Photos() {
  const view = usePortfolio("gallery");
  const target = useWindowStore(state => state.windows.photos.data);
  return view.data ? <Album key={target?.request} data={view.data} selected={target?.selected}/> : <><div className="window-header"><WindowControls target="photos"/><h2>Gallery</h2></div><Loading {...view}/></>;
}

function Album({data, selected}) {
  const library = data.photos;
  const [album, changeAlbum] = useState("photos");
  const [index, setIndex] = useState(() => {
    const found = library.findIndex(photo => photo.url === selected);
    return found < 0 ? null : found;
  });
  const photos = album === "photos" ? library : data.scenes;
  const wheel=useRef(0);
  const touch = useRef(0);
  const shift = amount => setIndex(i => (i + amount + photos.length) % photos.length);

  return (
    <>
      <div className="window-header"><WindowControls target="photos" /><h2>Gallery</h2>
        {index !== null && <button aria-label="All photos" onClick={() => setIndex(null)}><LayoutGrid size={18} /></button>}
      </div>
      {index === null ? (
        <>
        <div className="albums">{["photos","scenes"].map(id => <button key={id} aria-pressed={album === id} onClick={() => changeAlbum(id)}>{id === "photos" ? "Personal photos" : "Wallpapers"}</button>)}</div>
        <div className="scroll-pane library" data-album={album}>
          {photos.map((photo, i) => <button key={photo.url} onClick={() => setIndex(i)}>
            <img src={photo.url} alt={photo.name} loading="lazy" style={{ objectPosition: photo.focus }} />
          </button>)}
        </div></>
      ) : (
        <div className="viewer" onWheel={e=>{if(Math.abs(e.deltaX)>24 && Math.abs(e.deltaX)>Math.abs(e.deltaY) && Date.now()-(wheel.current||0)>450){wheel.current=Date.now();shift(e.deltaX>0?1:-1);}}} onTouchStart={event => { touch.current = event.touches[0].clientX; }}
          onTouchEnd={event => {
            const delta = event.changedTouches[0].clientX - touch.current;
            if (Math.abs(delta) > 55) shift(delta < 0 ? 1 : -1);
          }} onKeyDown={e => {
          if (e.key === "ArrowLeft") shift(-1);
          if (e.key === "ArrowRight") shift(1);
        }}>
          <button autoFocus aria-label="Previous photo" onClick={() => shift(-1)}><ChevronLeft /></button>
          <img src={photos[index].url} alt={photos[index].name} />
          <button aria-label="Next photo" onClick={() => shift(1)}><ChevronRight /></button>
          <small>{index + 1} / {photos.length}{album === "scenes" && <button onClick={() => usePreferences.getState().change({ wallpaper: photos[index].name })}>Set wallpaper</button>}</small>
        </div>
      )}
    </>
  );
}

const PhotosWindow = WindowWrapper(Photos, "photos");
export default PhotosWindow;
