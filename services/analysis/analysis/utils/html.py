from bs4 import BeautifulSoup


def remove_html_tag(text: str) -> str:
    soup = BeautifulSoup(text, "html.parser")
    # get_text() alone joins hearts to hashtags across breaks, while a global
    # separator would also split words styled with inline tags.
    for br in soup.find_all("br"):
        br.replace_with("\n")
    return soup.get_text()
