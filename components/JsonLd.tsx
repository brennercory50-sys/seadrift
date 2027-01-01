/** Structured data for search engines, escaped so it can't close the script tag. */
export function JsonLd({ data }: { data: object }) {
  if (process.env.SEADRIFT_PREVIEW_ONLY !== "0") return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
