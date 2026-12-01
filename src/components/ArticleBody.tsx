import Markdoc, { type RenderableTreeNode } from "@markdoc/markdoc";
import React from "react";

/** A code block, already highlighted at build time; colors follow the site theme. */
function CodeBlock({ html, language }: { html: string; language?: string }) {
  return (
    <div className="code-block" data-language={language}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}

/** An article's body, rendered from its Markdoc tree with the site's prose styles. */
export function ArticleBody({ body }: { body: RenderableTreeNode }) {
  return <div className="prose">{Markdoc.renderers.react(body, React, { components: { CodeBlock } })}</div>;
}
