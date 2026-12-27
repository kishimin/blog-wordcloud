from bs4 import BeautifulSoup


def remove_html_tag(text: str) -> str:
    soup = BeautifulSoup(text, "html.parser")
    # Dropping breaks would join symbols to the hashtags that follow them.
    for br in soup.find_all("br"):
        br.replace_with("\n")
    return soup.get_text()
