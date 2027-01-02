import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import sudachidict_core

import analyze


TERMS = ["架空語", "赤組テスト&サンプル", "青組テスト&サンプル", "テスト&サンプル"]


@pytest.fixture(scope="module")
def shared_tokenizer(tmp_path_factory):
    tmp_path = tmp_path_factory.mktemp("dictionary")
    source = analyze.SERVICE_DIRECTORY
    shutil.copy(source / "sudachi.json", tmp_path)
    output = tmp_path / "dict" / "user_dict.dic"
    output.parent.mkdir()
    csv = tmp_path / "terms.csv"
    csv.write_text(
        (source / "dict/user_dict.csv").read_text(encoding="utf-8").rstrip()
        + "\n"
        + "".join(
            f"{term},4786,4786,5000,{term},名詞,固有名詞,一般,*,*,*,テスト,{term},*,*,*,*,*\n"
            for term in TERMS
        ),
        encoding="utf-8",
    )
    system = Path(sudachidict_core.__file__).parent / "resources/system.dic"
    subprocess.run(
        [
            Path(sys.executable).with_name("sudachipy" + Path(sys.executable).suffix),
            "ubuild",
            "-s",
            system,
            "-o",
            output,
            csv,
        ],
        check=True,
    )
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(analyze, "SERVICE_DIRECTORY", tmp_path)
        return analyze.create_tokenizer()


@pytest.mark.parametrize("term", TERMS)
def test_shared_dictionary_keeps_each_name_as_one_proper_noun(shared_tokenizer, term):
    words = shared_tokenizer.tokenize(term + "に参加")
    assert words[0].surface() == term
    assert words[0].dictionary_id() == 1
    assert words[0].part_of_speech()[:2] == ("名詞", "固有名詞")


@pytest.mark.parametrize(
    "group", ["ひなた坂", "ひなた坂46", "ひらがなけやき", "けやき坂", "けやき坂46"]
)
def test_hiragana_group_name_stays_intact(shared_tokenizer, group):
    word = shared_tokenizer.tokenize(group + "のライブ")[0]
    assert word.surface() == group
    assert word.dictionary_id() == 1


def test_shared_dictionary_includes_group_names_with_short_forms():
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    names = {
        row.split(",")[0] for row in source.read_text(encoding="utf-8").splitlines()
    }
    groups = {name for name in names if name.endswith("坂46")}
    assert {"日向坂46", "櫻坂46", "欅坂46", "乃木坂46"} <= groups
    assert all(group[:-2] in names for group in groups)


def test_person_entries_use_compact_names_and_proper_noun_tags():
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    rows = [line.split(",") for line in source.read_text(encoding="utf-8").splitlines()]
    people = [row for row in rows if row[7] == "人名"]
    assert people
    for row in people:
        assert row[0] == row[4].lower()
        assert row[4] == row[12]
        assert not any(char.isspace() for char in row[0])
        assert row[8] in {"一般", "名", "姓"}
        assert row[5:8] == ["名詞", "固有名詞", "人名"]


def test_hashtags_stay_intact_in_blog_text(shared_tokenizer):
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    tags = [
        line.split(",")[4]
        for line in source.read_text(encoding="utf-8").splitlines()
        if line.startswith("#")
    ]
    assert tags
    assert len(tags) == len(set(tags))
    for tag in tags:
        word = shared_tokenizer.tokenize(tag + "で感想を送る")[0]
        assert word.surface() == tag
        assert word.dictionary_id() == 1
        assert word.part_of_speech()[:3] == ("名詞", "固有名詞", "一般")


def test_given_names_and_full_names_stay_intact(shared_tokenizer):
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    rows = [line.split(",") for line in source.read_text(encoding="utf-8").splitlines()]
    people = [row for row in rows if row[7] == "人名"]
    readings = {row[11] for row in people if row[8] == "一般"}
    assert len(people) == len({row[0] for row in people})
    for category in ("姓", "名"):
        parts = [row for row in people if row[8] == category]
        assert any(all("ぁ" <= c <= "ゖ" for c in row[0]) for row in parts)
        for row in parts:
            if category == "姓":
                assert any(
                    full != row[11] and full.startswith(row[11]) for full in readings
                )
            elif all("ぁ" <= c <= "ゖ" for c in row[0]):
                assert any(
                    full != row[11] and full.endswith(row[11]) for full in readings
                )
            else:
                assert any(
                    full[8] == "一般" and full[0] != row[0] and full[0].endswith(row[0])
                    for full in people
                )
    entries = {row[4]: row for row in people}
    for name, row in entries.items():
        words = shared_tokenizer.tokenize(name + "さん")
        expected = entries.get(name + "さん", row)
        word = words[0]
        assert word.surface() == expected[4]
        assert word.dictionary_id() == 1
        assert word.part_of_speech()[3] == expected[8]


def test_dictionary_registers_both_ampersand_widths(shared_tokenizer):
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    entries = {
        line.split(",")[0] for line in source.read_text(encoding="utf-8").splitlines()
    }
    terms = {term for term in entries if "&" in term}
    assert terms
    for term in terms:
        full_width = term.replace("&", "＆")
        assert full_width in entries
        for spelling in (term, full_width):
            word = shared_tokenizer.tokenize(spelling + "に参加")[0]
            assert word.surface() == spelling
            assert word.dictionary_id() == 1
