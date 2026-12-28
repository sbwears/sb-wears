import DOMPurify from "dompurify";

// Text written in the admin's editor is stored as HTML. Always pass it through
// this before showing it, so scripts hidden in it can never run.
// Usage: <div dangerouslySetInnerHTML={safeHtml(product.description)} />
export const safeHtml = (html) => ({ __html: DOMPurify.sanitize(html || "") });
