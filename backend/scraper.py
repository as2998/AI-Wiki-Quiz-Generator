import requests
from bs4 import BeautifulSoup

def scrape_wikipedia(url: str):
    try:
        # VERY IMPORTANT: Add headers (fixes Wikipedia blocking)
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }

        response = requests.get(url, headers=headers, timeout=10)

        if response.status_code != 200:
            return {
                "title": "Invalid URL",
                "summary": "Could not fetch the Wikipedia page.",
                "sections": []
            }

        soup = BeautifulSoup(response.text, "html.parser")

        # Extract title
        title_tag = soup.find("h1")
        title = title_tag.text if title_tag else "No Title Found"

        # Extract first meaningful paragraph
        paragraphs = soup.find_all("p")
        summary = "No summary available."

        for p in paragraphs:
            text = p.get_text().strip()
            if len(text) > 50:
                summary = text
                break

        # Extract section headings
        sections = []
        for heading in soup.find_all("h2"):
            span = heading.find("span", class_="mw-headline")
            if span:
                sections.append(span.text)

        return {
            "title": title,
            "summary": summary,
            "sections": sections
        }

    except Exception as e:
        return {
            "title": "Invalid URL",
            "summary": "Could not fetch the Wikipedia page.",
            "sections": []
        }