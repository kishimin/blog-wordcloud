import asyncio
from io import BytesIO
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from PIL import Image
from wordcloud import WordCloud

from main import app
import analyze as image_by_entity
import analyze as image_by_frame_file


class FakeMorpheme:
    def __init__(self, part_of_speech, surface):
        self._part_of_speech = (part_of_speech,)
        self._surface = surface

    def part_of_speech(self):
        return self._part_of_speech

    def surface(self):
        return self._surface


class FakeResponse:
    def __init__(self, payload):
        self.payload = payload

    def json(self):
        return self.payload


class FakeWordCloud:
    instances = []

    def __init__(self, **options):
        self.options = options
        self.generated_text = None
        self.__class__.instances.append(self)

    def generate(self, text):
        self.generated_text = text

    def to_image(self):
        return Image.new(
            "RGB", (self.options.get("width", 4), self.options.get("height", 3))
        )

    def to_file(self, filename):
        raise AssertionError("Word cloud images must not be written to disk")


def png_bytes(size):
    buffer = BytesIO()
    Image.new("RGB", size).save(buffer, format="PNG")
    return buffer.getvalue()


def decode_png(body):
    with Image.open(BytesIO(body)) as image:
        return image.format, image.size


def prepare_generation(monkeypatch, route_module):
    requested_urls = []

    def fake_get(url):
        requested_urls.append(url)
        return FakeResponse(
            {
                "records": [
                    {
                        "body": (
                            "<p>❤︎<br/><br>#exampletag</p>"
                            "本文&lt;Group42Unit7 ExampleEntity https://example.com"
                            " &amp;lt; ミート<span>&amp;</span>グリート"
                        ),
                        "title": "見出し&gt;A&amp;B",
                    }
                ]
            }
        )

    class FakeTokenizer:
        def tokenize(self, text, mode):
            assert "❤︎\n\n#exampletag" in text
            assert "&lt; ミート&グリート" in text
            assert "本文<Group42Unit7 ExampleEntity" in text
            assert "見出し>A&B" in text
            return [
                FakeMorpheme("名詞", "ExampleEntity"),
                FakeMorpheme("名詞", "有効語"),
                FakeMorpheme("助詞", "除外語"),
                FakeMorpheme("名詞", "あ"),
                FakeMorpheme("名詞", "A"),
                FakeMorpheme("名詞", "z"),
                FakeMorpheme("名詞", "Ａ"),
                FakeMorpheme("名詞", "ｚ"),
                FakeMorpheme("名詞", "AI"),
                FakeMorpheme("名詞", "A型"),
                FakeMorpheme("名詞", "46"),
                FakeMorpheme("名詞", "空"),
            ]

    monkeypatch.setattr(route_module.requests, "get", fake_get)
    monkeypatch.setattr(
        route_module.dictionary,
        "Dictionary",
        lambda config_path: SimpleNamespace(tokenizer=lambda: FakeTokenizer()),
    )
    monkeypatch.setattr(route_module, "WordCloud", FakeWordCloud)
    FakeWordCloud.instances.clear()
    return requested_urls


def test_word_counts_keep_internal_ampersands_and_leading_hashtags():
    cloud = WordCloud(regexp=image_by_entity.WORD_CLOUD_PATTERN, collocations=False)
    assert cloud.process_text(
        "ミート&グリート オンラインミート＆グリート ミート&グリート & ＆ #テスト〜投稿"
    ) == {
        "ミート&グリート": 2,
        "オンラインミート＆グリート": 1,
        "#テスト〜投稿": 1,
    }


@pytest.mark.parametrize(
    ("period", "suffix"),
    [
        ({}, ""),
        ({"from": "2026-10-01"}, "?from=2026-10-01"),
        ({"to": "2026-10-07"}, "?to=2026-10-07"),
        ({"from": "2026-10-01", "to": "2026-10-07"}, "?from=2026-10-01&to=2026-10-07"),
        ({"from": "2026-10-07", "to": "2026-10-07"}, "?from=2026-10-07&to=2026-10-07"),
    ],
)
def test_wordcloud_requests_the_selected_publication_period(
    monkeypatch, period, suffix
):
    urls = prepare_generation(monkeypatch, image_by_entity)
    response = TestClient(app).post("/images/19", json=period)

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert urls == [
        f"{image_by_entity.SLOPE_COLLECTOR_URL}/entities/19/records{suffix}"
    ]


@pytest.mark.parametrize(
    "period",
    [
        {"from": "2026-02-29"},
        {"to": "invalid"},
        {"from": "2026-10-08", "to": "2026-10-07"},
        {"from": "0001-01-01"},
        {"from": 0},
        {"start": "2026-10-01"},
    ],
)
def test_invalid_dates_are_rejected_before_collecting_records(monkeypatch, period):
    urls = prepare_generation(monkeypatch, image_by_entity)
    response = TestClient(app).post("/images/19", json=period)

    assert response.status_code == 422
    assert urls == []


def test_period_with_no_articles_returns_a_validation_error(monkeypatch):
    monkeypatch.setattr(
        image_by_entity.requests, "get", lambda url: FakeResponse({"records": []})
    )
    response = TestClient(app).post("/images/19", json={"from": "2026-10-01"})

    assert response.status_code == 422


def test_period_with_only_excluded_words_returns_a_validation_error(monkeypatch):
    prepare_generation(monkeypatch, image_by_entity)
    monkeypatch.setattr(image_by_entity, "build_word_cloud_text", lambda text: "")
    response = TestClient(app).post("/images/19", json={"to": "2026-10-07"})

    assert response.status_code == 422


def test_entity_image_handler_returns_png_without_writing_a_file(monkeypatch):
    requested_urls = prepare_generation(monkeypatch, image_by_entity)

    response = image_by_entity.generate_wordcloud(entity_id=19)

    assert requested_urls == [
        f"{image_by_entity.SLOPE_COLLECTOR_URL}/entities/19/records",
    ]
    wordcloud = FakeWordCloud.instances[0]
    assert wordcloud.generated_text == "ExampleEntity 有効語 AI A型 46 空"
    assert WordCloud(**wordcloud.options).process_text("#テスト〜投稿 #tag #tag") == {
        "#テスト〜投稿": 1,
        "#tag": 2,
    }
    assert "ᶻᶻᶻ" in wordcloud.options["stopwords"]
    assert wordcloud.options["width"] == 1280
    assert wordcloud.options["height"] == 720
    assert response.media_type == "image/png"
    assert decode_png(response.body) == ("PNG", (1280, 720))


@pytest.mark.parametrize("upload_size", [0, 10 * 1024 * 1024])
def test_frame_file_handler_uses_uploaded_mask_and_returns_png_without_a_file(
    monkeypatch, upload_size
):
    requested_urls = prepare_generation(monkeypatch, image_by_frame_file)

    class FakeUpload:
        size = upload_size

        async def read(self):
            return png_bytes((5, 2))

    response = asyncio.run(
        image_by_frame_file.generate_frame_file_wordcloud(
            entity_id=19, image_file=FakeUpload()
        )
    )

    assert requested_urls[-1].endswith("/entities/19/records")
    wordcloud = FakeWordCloud.instances[0]
    assert wordcloud.options["mask"].shape == (2, 5, 3)
    assert wordcloud.generated_text == "ExampleEntity 有効語 AI A型 46 空"
    assert WordCloud(**wordcloud.options).process_text("#テスト〜投稿 #tag #tag") == {
        "#テスト〜投稿": 1,
        "#tag": 2,
    }
    assert "ᶻᶻᶻ" in wordcloud.options["stopwords"]
    assert response.media_type == "image/png"
    assert decode_png(response.body)[0] == "PNG"


def test_frame_file_handler_rejects_oversized_upload_before_reading():
    class OversizedUpload:
        size = 10 * 1024 * 1024 + 1

        async def read(self):
            raise AssertionError("Oversized uploads must not be read")

    with pytest.raises(HTTPException) as error:
        asyncio.run(
            image_by_frame_file.generate_frame_file_wordcloud(
                entity_id=19, image_file=OversizedUpload()
            )
        )

    assert error.value.status_code == 402
    assert error.value.detail == "file size limit"
