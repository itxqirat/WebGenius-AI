
from pydantic import BaseModel, Field


class PageFile(BaseModel):
    page_name: str = Field(
        description="Name of this website page"
    )

    file_name: str = Field(
        description="HTML filename, for example about.html"
    )

    html_code: str = Field(
        min_length=20,
        description="Complete non-empty HTML body content for this page only"
    )

class WebsitePlan(BaseModel):

    website_name: str
    website_type: str

    pages: list[str] = Field(
        description="Pages required for website"
    )

    page_files: list[PageFile] = Field(
        default_factory=list,
        description="Separate HTML content for each website page"
    )

    sections: list[str] = Field(
        description="Website sections"
    )

    color_palette: list[str]
    typography: str
    features: list[str]
    responsive: bool
    seo_description: str

    html_code: str = Field(
        description="HTML code for the main website page"
    )

    css_code: str = Field(
        description="Complete CSS styling for the website"
    )

    javascript_code: str = Field(
        description="JavaScript code for website interactions"
    )
