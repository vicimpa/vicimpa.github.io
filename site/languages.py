"""Pair corresponding text nodes and attributes in two static renderings."""
import json
from html.parser import HTMLParser

VOID = set("area base br col embed hr img input link meta param source track wbr".split())
LOCAL = {"aria-label", "alt", "title", "content", "href", "data-on", "data-off"}


class Rendering(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.lines = source.splitlines(keepends=True)
        self.elements = []
        self.stack = []
        self.feed(source)
        self.close()

    def handle_starttag(self, name, attributes):
        attrs = dict(attributes)
        if name == "link" and attrs.get("rel") == "preload":
            return
        line, col = self.getpos()
        fields = {k: v for k, v in attrs.items() if k in LOCAL}
        self.elements.append((name, line-1, col+len(self.get_starttag_text())-1, fields))
        if name not in VOID:
            self.stack.append((name, fields, []))

    def handle_endtag(self, name):
        if name not in VOID:
            opened, fields, parts = self.stack.pop()
            assert name == opened, (name, opened)
            if parts:
                fields["text"] = parts

    def handle_data(self, data):
        if data.strip() and self.stack and not any(tag == "noscript" for tag, *_ in self.stack):
            self.stack[-1][2].append(data)

    def with_alternative(self, other):
        lines = self.lines.copy()
        pairs = list(zip(self.elements, other.elements, strict=True))
        # Insert from right to left so source positions are valid on long lines.
        for (tag, row, end, values), (other_tag, _, _, alt) in reversed(pairs):
            assert tag == other_tag and values.keys() == alt.keys(), (row, tag, other_tag)
            assert len(values.get("text", [])) == len(alt.get("text", [])), (row, tag)
            diff = {k: v for k, v in alt.items() if v != values[k]}
            if diff:
                data = json.dumps(diff, ensure_ascii=False, separators=(",", ":"))
                for c in "'&<>":
                    data = data.replace(c, f"\\u{ord(c):04x}")
                lines[row] = lines[row][:end] + f" data-i18n='{data}'" + lines[row][end:]
        return "".join(lines)
