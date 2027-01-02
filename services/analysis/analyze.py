from datetime import date
from pathlib import Path
from urllib.parse import urlencode

from fastapi import APIRouter, responses, File, UploadFile, HTTPException
from PIL import Image
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from sudachipy import tokenizer
from sudachipy import dictionary
from wordcloud import WordCloud

import html
import requests
import re
import numpy as np
import io

from analysis.config import SLOPE_COLLECTOR_URL
from analysis.utils.html import remove_html_tag
from analysis.utils.text_chunks import split_text_by_utf8_bytes

router = APIRouter(prefix="/images", tags=["images"])

STOP_WORDS = [
    "する",
    "なる",
    "こと",
    "ﾟ",
    "いる",
    "ござい",
    "よう",
    "なっ",
    "おり",
    "方",
    "事",
    "ᶻᶻᶻ",
]
SERVICE_DIRECTORY = Path(__file__).resolve().parent
INPUT_DIRECTORY = SERVICE_DIRECTORY / "input"
WORD_CLOUD_FONT_PATH = str(SERVICE_DIRECTORY / "analysis" / "assets" / "ipaexg.ttf")


COLOR_MAP = "cool"
BACKGROUND_COLOR = "white"
INCLUDED_PARTS_OF_SPEECH = ("名詞", "動詞", "形容詞", "形状詞", "副詞", "感動詞")
# WordCloud's default pattern drops the hash and splits tags at wave dashes.
WORD_CLOUD_PATTERN = r"#[\w〜]+|\w[\w']*(?:[&＆]\w[\w']*)*"
EXCLUDED_SINGLE_CHARACTER = re.compile(r"[\u3040-\u309fA-Za-zＡ-Ｚａ-ｚ]")


def prepare_analysis_text(analysis_text: str) -> str:
    # Do not keep URLs: tokenization splits them into unrelated word cloud terms.
    url_pattern = re.compile(
        r"https?:\/\/(?:www\.)?[a-zA-Z0-9:?#/@\-._~%!$&'()*+,;=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[a-zA-Z0-9:?#/@\-._~%!$&'()*+,;=]*)"
    )
    return re.sub(url_pattern, "", analysis_text)


def create_tokenizer():
    config = SERVICE_DIRECTORY / "sudachi.json"
    return dictionary.Dictionary(config_path=str(config)).tokenizer()


def build_word_cloud_text(analysis_text: str) -> str:
    morphological_tokenizer = create_tokenizer()

    split_mode = tokenizer.Tokenizer.SplitMode.C

    word_cloud_terms = []
    for text_chunk in split_text_by_utf8_bytes(analysis_text):
        for morpheme in morphological_tokenizer.tokenize(
            text=text_chunk, mode=split_mode
        ):
            part_of_speech = morpheme.part_of_speech()[0]
            if part_of_speech in INCLUDED_PARTS_OF_SPEECH:
                word_cloud_terms.append(morpheme.surface())

    return " ".join(
        term
        for term in word_cloud_terms
        if not EXCLUDED_SINGLE_CHARACTER.fullmatch(term)
    )


def to_png_response(word_cloud: WordCloud) -> responses.Response:
    # Not saved under output/: per-request files were never deleted and filled disk.
    buffer = io.BytesIO()
    word_cloud.to_image().save(buffer, format="PNG")
    return responses.Response(content=buffer.getvalue(), media_type="image/png")


class PublicationPeriod(BaseModel):
    """Inclusive publication dates in Japan Standard Time."""

    model_config = ConfigDict(extra="forbid")

    # Midnight on the first day of year 1 in JST underflows when converted to UTC.
    from_date: date | None = Field(None, alias="from", gt=date.min)
    to_date: date | None = Field(None, alias="to")

    @field_validator("from_date", "to_date", mode="before")
    @classmethod
    def require_calendar_date(cls, value):
        # Pydantic also accepts Unix timestamps, which can select a different day in JST.
        if value is not None and (
            not isinstance(value, str)
            or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value)
        ):
            raise ValueError("Use YYYY-MM-DD for publication dates.")
        return value

    @model_validator(mode="after")
    def check_order(self):
        if self.from_date and self.to_date and self.from_date > self.to_date:
            raise ValueError("The start date must not be after the end date.")
        return self


@router.get("/{entity_id}")
def generate_wordcloud(entity_id: int):
    return generate_wordcloud_for_period(entity_id, PublicationPeriod())


@router.post("/{entity_id}")
def generate_wordcloud_for_period(entity_id: int, period: PublicationPeriod):
    """
    Generate a word cloud image from the records for the requested entity.
    """
    try:
        word_cloud_width = 1280
        word_cloud_height = 720
        max_words = 100

        url = f"{SLOPE_COLLECTOR_URL}/entities/{entity_id}/records"
        dates = period.model_dump(mode="json", by_alias=True, exclude_none=True)
        if dates:
            url += "?" + urlencode(dates)
        records_response = requests.get(url=url)
        records = records_response.json()["records"]
        if not records:
            raise HTTPException(status_code=422, detail="No articles in this period.")

        analysis_text = ""
        for record in records:
            body = remove_html_tag(record["body"])
            title = html.unescape(record["title"])
            # Keep fields separate because Sudachi could merge words across direct joins.
            analysis_text += body + " " + title + " "

        analysis_text = prepare_analysis_text(analysis_text)

        word_cloud_text = build_word_cloud_text(analysis_text)
        if not word_cloud_text.strip():
            raise HTTPException(status_code=422, detail="No words in this period.")

        word_cloud = WordCloud(
            width=word_cloud_width,
            height=word_cloud_height,
            background_color=BACKGROUND_COLOR,
            font_path=WORD_CLOUD_FONT_PATH,
            max_words=max_words,
            stopwords=STOP_WORDS,
            colormap=COLOR_MAP,
            regexp=WORD_CLOUD_PATTERN,
            collocations=False,
        )
        word_cloud.generate(word_cloud_text)
        return to_png_response(word_cloud)

    except Exception as e:
        raise e


@router.post("/frame-file/{entity_id}")
async def generate_frame_file_wordcloud(
    entity_id: int, image_file: UploadFile = File(...)
):
    """
    Generate a word cloud image using the uploaded frame file as its mask.
    """
    try:
        if image_file.size > 10 * 1024 * 1024:
            raise HTTPException(status_code=402, detail="file size limit")

        # WordCloud requires its mask as a NumPy array, so decode the uploaded bytes first.
        uploaded_image_bytes = await image_file.read()
        with Image.open(io.BytesIO(uploaded_image_bytes)) as uploaded_image:
            mask_array = np.array(uploaded_image)

        records_response = requests.get(
            url=f"{SLOPE_COLLECTOR_URL}/entities/{entity_id}/records"
        )

        analysis_text = ""

        for records in records_response.json().values():
            for record in records:
                body = remove_html_tag(record["body"])
                title = html.unescape(record["title"])
                # Keep fields separate because Sudachi could merge words across direct joins.
                analysis_text += body + " " + title + " "

        analysis_text = prepare_analysis_text(analysis_text)

        word_cloud_text = build_word_cloud_text(analysis_text)

        word_cloud = WordCloud(
            background_color=BACKGROUND_COLOR,
            font_path=WORD_CLOUD_FONT_PATH,
            stopwords=STOP_WORDS,
            colormap=COLOR_MAP,
            regexp=WORD_CLOUD_PATTERN,
            collocations=False,
            mask=mask_array,
        )
        word_cloud.generate(word_cloud_text)
        return to_png_response(word_cloud)

    except Exception as e:
        raise e
