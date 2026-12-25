import asyncio
from io import BytesIO
from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from PIL import Image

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
        if url.endswith("/sources"):
            return FakeResponse({"sources": [{"name": "Group42Unit7"}]})
        if url.endswith("/entities/all"):
            return FakeResponse({"entities": [{"name": "Example Entity"}]})
        return FakeResponse(
            {
                "records": [
                    {
                        "body": "本文 Group42Unit7 ExampleEntity 保護語 ファン名 https://example.com",
                        "title": "見出し",
                    }
                ]
            }
        )

    class FakeTokenizer:
        def tokenize(self, text, mode):
            return [
                FakeMorpheme("名詞", "有効語"),
                FakeMorpheme("助詞", "除外語"),
                FakeMorpheme("名詞", "あ"),
            ]

    monkeypatch.setattr(route_module.requests, "get", fake_get)
    monkeypatch.setattr(
        route_module.dictionary,
        "Dictionary",
        lambda config_path: SimpleNamespace(tokenizer=lambda: FakeTokenizer()),
    )
    monkeypatch.setattr(route_module, "WordCloud", FakeWordCloud)
    monkeypatch.setattr(route_module, "O_MEET_PROTECTION_WORD", "保護語")
    monkeypatch.setattr(route_module, "R_MEET_PROTECTION_WORD", "")
    monkeypatch.setattr(route_module, "MEET_PROTECTION_WORD", "")
    monkeypatch.setattr(route_module, "H_FANNAME", "ファン名", raising=False)
    FakeWordCloud.instances.clear()
    return requested_urls


def test_entity_image_handler_returns_png_without_writing_a_file(monkeypatch):
    requested_urls = prepare_generation(monkeypatch, image_by_entity)

    response = image_by_entity.generate_wordcloud(entity_id=19)

    assert requested_urls == [
        f"{image_by_entity.SLOPE_COLLECTOR_URL}/sources",
        f"{image_by_entity.SLOPE_COLLECTOR_URL}/entities/all",
        f"{image_by_entity.SLOPE_COLLECTOR_URL}/entities/19/records",
    ]
    wordcloud = FakeWordCloud.instances[0]
    assert (
        wordcloud.generated_text == "有効語 Group42Unit7 ExampleEntity 保護語 ファン名"
    )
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
    assert (
        wordcloud.generated_text == "有効語 Group42Unit7 ExampleEntity 保護語 ファン名"
    )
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
