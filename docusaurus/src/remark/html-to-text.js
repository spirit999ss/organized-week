// The documentation set contains no intentional raw HTML. Placeholders such as <env>, <module>,
// <domain> or the literal text "<script>" must be shown as text, never parsed as HTML tags
// (which would hide the text that follows or inject real elements into the page).
function walk(node) {
  if (!node || !Array.isArray(node.children)) return;
  for (const child of node.children) {
    if (child.type === 'html') {
      child.type = 'text';
    } else {
      walk(child);
    }
  }
}
export default function htmlToText() {
  return (tree) => walk(tree);
}
