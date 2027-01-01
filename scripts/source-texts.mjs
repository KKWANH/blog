import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

/** Owner tools and the unused kit stay in their own language. */
const SKIP = /admin|ai-usage|skill-editor|notes-app\/(writer|live-editor)|travel\/travel-(editor|owner|explorer|map)|components\/ui\/|\/(manage|submission|write|api|og|admin)\//
const SPOKEN = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label', 'status'])

/**
 * The words written in the public components: text between tags, and quoted text that ends up there or in a spoken
 * attribute. It catches what the crawler cannot bring on screen (errors, rare states), so that no text depends on luck.
 */
export function sourceTexts(root) {
  const found = new Set(), add = (text) => { const words = text.replace(/\s+/g, ' ').trim(); if (/\p{L}{2}/u.test(words)) found.add(words) }
  const files = ['app', 'components'].flatMap((folder) => fs.readdirSync(path.join(root, folder), { recursive: true }).map((name) => path.join(root, folder, name))).filter((file) => file.endsWith('.tsx') && !SKIP.test(file.slice(root.length)))
  for (const file of files) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    /** The possible values of an expression in a tag: both answers of a condition, the right side of && and ||. */
    const values = (node) => {
      if (ts.isStringLiteralLike(node)) add(node.text)
      else if (ts.isConditionalExpression(node)) { values(node.whenTrue); values(node.whenFalse) }
      else if (ts.isBinaryExpression(node)) values(node.right)
      else if (ts.isParenthesizedExpression(node)) values(node.expression)
    }
    const visit = (node) => {
      if (ts.isJsxElement(node) && node.openingElement.attributes.properties.some((one) => ts.isJsxAttribute(one) && one.name.getText() === 'translate')) return
      if (ts.isJsxText(node)) add(ts.transpile(`x=<a>${node.text}</a>`, { jsx: ts.JsxEmit.React }).match(/null, ("(?:[^"\\]|\\.)*")/)?.[1]?.replace(/^.*$/s, (text) => JSON.parse(text)) ?? '')
      if (ts.isJsxExpression(node) && node.expression && !ts.isJsxAttribute(node.parent)) values(node.expression)
      if (ts.isJsxAttribute(node) && SPOKEN.has(node.name.getText()) && node.initializer) { if (ts.isStringLiteral(node.initializer)) add(node.initializer.text); else if (node.initializer.expression) values(node.initializer.expression) }
      // Messages: setError('…'), setAnnouncement('…')
      if (ts.isCallExpression(node) && /^set\w*(Error|Message|Notice|Announcement|Status)$/.test(node.expression.getText())) node.arguments.forEach(values)
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  // Folder names show up with their first published page, which may be written on the site itself.
  const notes = path.join(root, 'contents/notes')
  for (const name of fs.readdirSync(notes, { recursive: true })) if (/(^|\/)folder\.json$/.test(name) && !/(^|\/)[_.]/.test(name)) { const { title, titleEn, summary, page } = JSON.parse(fs.readFileSync(path.join(notes, name), 'utf8')); if (!page) [title, titleEn, summary].forEach((text) => text && add(text)) }
  return found
}
