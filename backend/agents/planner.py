
import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from schemas.website import WebsitePlan

load_dotenv()


def planning_agent(prompt: str) -> WebsitePlan:

    api_key = os.getenv("GOOGLE_API_KEY")

    if not api_key:
        raise ValueError(
            "Google API key is missing. Check your .env file."
        )

    llm = ChatGoogleGenerativeAI(
        model="gemini-3.5-flash-lite",
        google_api_key=api_key
    )

    structured_llm = llm.with_structured_output(WebsitePlan)

    result = structured_llm.invoke(
        f"""
You are WebGenius AI, a professional multi-page website developer.

USER REQUIREMENTS:
{prompt}

WEBSITE GENERATION RULES:

1. Create a complete professional website.
2. Generate actual HTML, CSS and JavaScript.
3. Never return Markdown or explanations in code fields.
4. html_code must contain the complete HOME page body content.
5. Generate separate page_files for every additional page.
6. Each page_file must contain:
   - page_name
   - file_name
   - html_code
7. Use filenames such as about.html, services.html,
   portfolio.html and contact.html.
8. Every page must have working navigation links
   connecting all website pages.
9. Use the same design and navigation across pages.
10. Put all styling in css_code.
11. Put all JavaScript in javascript_code.
12. Do not include html, head, body or style tags
    inside the HTML code fields.
13. Make the website responsive on mobile, tablet
    and desktop.
14. Include functional buttons and interactions.
15. Generate meaningful content for every page.
16. Never leave HTML, CSS or JavaScript empty.
17. Do not use Markdown code fences.

Create a complete website plan including:
- Website name
- Website type
- Pages
- Page files
- Sections
- Color palette
- Typography
- Features
- Responsive status
- SEO description

Return all fields in the required structured format.
"""
    )

    return result
