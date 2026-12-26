import html
import re


def remove_html_tag(text: str):
    return re.sub(re.compile("<.*?>"), "", text)


def decode_html_references(text: str) -> str:
    return html.unescape(text)
