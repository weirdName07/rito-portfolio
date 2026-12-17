import { useEffect, useRef, useState } from "react";
import WindowWrapper from "#hoc/WindowWrapper";
import { WindowControls } from "#components";
import { Download, Minus, Plus } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

function Resume() {
  const [zoom, setZoom] = useState(1);
  const [pages, setPages] = useState(0);
  const [width, setWidth] = useState(0);
  const scroller = useRef(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const size = Math.floor(entry.contentRect.width);
      if (size) setWidth(Math.min(940, size));
    });
    observer.observe(scroller.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="window-header">
        <WindowControls target="resume" />
        <h2>Resume.pdf</h2>
        <div className="pdf-tools">
          <button aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(zoom - .5)}><Minus size={16} /></button>
          <button aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(zoom + .5)}><Plus size={16} /></button>
          <a href="/files/resume-DA.pdf" download title="Download resume" aria-label="Download resume">
            <Download size={18} />
          </a>
        </div>
      </div>
      <div className="resume-container" ref={scroller}>
        <Document file="/files/resume-DA.pdf" className="resume-document"
          error={<a href="/files/resume-DA.pdf" target="_blank" rel="noopener noreferrer">Open the PDF in your browser</a>}
          externalLinkTarget="_blank" onLoadSuccess={pdf => setPages(pdf.numPages)}>
          {width > 0 && Array.from({ length: pages }, (_, index) => (
            <Page key={index} pageNumber={index + 1} width={Math.round(width * zoom)} />
          ))}
        </Document>
      </div>
    </>
  );
}

const ResumeWindow = WindowWrapper(Resume, "resume");
export default ResumeWindow;
