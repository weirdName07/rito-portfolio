import React, { Suspense } from "react";
import { Navbar, Welcome, Dock } from "#components";

const Terminal = React.lazy(() => import("#windows/Terminal"));
const Safari = React.lazy(() => import("#windows/Safari"));
const Resume = React.lazy(() => import("#windows/Resume"));
const Finder = React.lazy(() => import("#windows/Finder"));
const Text = React.lazy(() => import("#windows/Text"));
const Image = React.lazy(() => import("#windows/Image"));

import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
gsap.registerPlugin(Draggable);

const LoadingFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
    <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md px-4 py-2">
      Loading...
    </div>
  </div>
);

const App = () => {
  return (
    <main>
      <Navbar />
      <Welcome />
      <Dock />

      <Suspense fallback={<LoadingFallback />}>
        <Terminal />
        <Safari />
        <Resume />
        <Finder />
        <Text />
        <Image />
      </Suspense>
    </main>
  );
};

export default App;