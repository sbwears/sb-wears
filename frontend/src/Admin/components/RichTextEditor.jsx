import React, { Suspense, lazy } from "react";

// The editor is large and only admins use it, so it is downloaded the first
// time a form needs it instead of with the rest of the site.
const ClassicTextEditor = lazy(() => import("./ClassicTextEditor"));

// `onChange` receives the new HTML. `toolbar` optionally replaces the buttons.
const RichTextEditor = (props) => (
  <Suspense fallback={<p className="p-3 text-sm text-gray-500">Loading editor…</p>}>
    <ClassicTextEditor {...props} />
  </Suspense>
);

export default RichTextEditor;
