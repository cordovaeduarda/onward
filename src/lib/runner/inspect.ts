import { ListNode, TreeNode } from "./structures";

const MAX_DEPTH = 6;
const MAX_ITEMS = 100;
const LINE_WIDTH = 76;

/** Formats a value the way Node's console.log does, so Maps, Sets, class instances and cycles are readable. */
export function inspect(value: unknown): string {
  return show(value, [], 0);
}

function show(value: unknown, parents: object[], indent: number): string {
  if (typeof value === "string") return quote(value);
  if (typeof value === "bigint") return `${value}n`;
  if (Object.is(value, -0)) return "-0";
  if (typeof value === "function") {
    const isClass = /^class\b/.test(Function.prototype.toString.call(value));
    return isClass ? `[class ${value.name || "(anonymous)"}]` : `[Function: ${value.name || "(anonymous)"}]`;
  }
  if (typeof value !== "object" || value === null) return String(value);
  if (parents.includes(value)) return "[Circular]";

  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  if (value instanceof RegExp) return String(value);

  const name = className(value);
  if (parents.length >= MAX_DEPTH) return `[${name || "Object"}]`;
  const inner = (v: unknown) => show(v, [...parents, value], indent + 2);
  const property = (key: string) => `${/^[A-Za-z_$][\w$]*$/.test(key) ? key : quote(key)}: ${inner((value as Record<string, unknown>)[key])}`;

  if (Array.isArray(value) || (ArrayBuffer.isView(value) && !(value instanceof DataView))) {
    const list = value as unknown[];
    const label = name === "Array" ? "" : `${name}(${list.length}) `;
    return wrap(label, "[", arrayItems(list, inner), "]", indent, list.length);
  }
  if (value instanceof Map) {
    return wrap(`${name}(${value.size}) `, "{", take(value, ([k, v]) => `${inner(k)} => ${inner(v)}`), "}", indent, value.size);
  }
  if (value instanceof Set) return wrap(`${name}(${value.size}) `, "{", take(value, inner), "}", indent, value.size);

  const keys = Object.keys(value);
  return wrap(name === "Object" ? "" : `${name || "[Object: null prototype]"} `, "{", take(keys, property), "}", indent, keys.length);
}

/** The production build shortens the names of our own classes, so those are spelled out. */
function className(value: object): string {
  if (value instanceof ListNode) return "ListNode";
  if (value instanceof TreeNode) return "TreeNode";
  const constructor = (value as { constructor?: unknown }).constructor;
  return typeof constructor === "function" ? constructor.name : "";
}

function quote(s: string): string {
  const mark = !s.includes("'") ? "'" : !s.includes('"') ? '"' : !s.includes("`") ? "`" : "'";
  const escaped = s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
  return mark + (mark === "'" ? escaped.replace(/'/g, "\\'") : escaped) + mark;
}

function take<T>(items: Iterable<T>, format: (item: T) => string): string[] {
  const out: string[] = [];
  for (const item of items) {
    if (out.length === MAX_ITEMS) break;
    out.push(format(item));
  }
  return out;
}

/** Slots that were never set, as in `new Array(3)`, are counted instead of shown as undefined. */
function arrayItems(list: unknown[], format: (item: unknown) => string): string[] {
  const out: string[] = [];
  for (let i = 0; i < list.length && i < MAX_ITEMS; i++) {
    if (i in list) {
      out.push(format(list[i]));
      continue;
    }
    const start = i;
    while (i + 1 < list.length && i + 1 < MAX_ITEMS && !(i + 1 in list)) i++;
    const count = i - start + 1;
    out.push(`<${count} empty item${count === 1 ? "" : "s"}>`);
  }
  return out;
}

/** One line when it fits, otherwise one entry per line. Long lists of short values are packed into rows. */
function wrap(label: string, open: string, items: string[], close: string, indent: number, size: number): string {
  if (size > MAX_ITEMS) items = [...items, `... ${size - MAX_ITEMS} more item${size - MAX_ITEMS === 1 ? "" : "s"}`];
  if (!items.length) return `${label}${open}${close}`;
  const line = `${label}${open} ${items.join(", ")} ${close}`;
  if (line.length + indent <= LINE_WIDTH && !line.includes("\n")) return line;

  const pad = " ".repeat(indent + 2);
  const rows: string[] = [];
  const pack = open === "[" && items.every((s) => s.length <= 16 || s.startsWith("..."));
  for (const item of items) {
    const last = rows[rows.length - 1];
    if (pack && last !== undefined && pad.length + last.length + item.length + 2 <= LINE_WIDTH) rows[rows.length - 1] = `${last}, ${item}`;
    else rows.push(item);
  }
  return `${label}${open}\n${rows.map((r) => pad + r).join(",\n")}\n${" ".repeat(indent)}${close}`;
}
