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
        "".join(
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


def test_shared_dictionary_includes_four_group_names_with_short_forms():
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    names = {
        row.split(",")[0] for row in source.read_text(encoding="utf-8").splitlines()
    }
    groups = {name for name in names if name.endswith("坂46")}
    assert len(groups) == 4
    assert all(group[:-2] in names for group in groups)


def test_person_entries_use_compact_names_and_proper_noun_tags():
    source = analyze.SERVICE_DIRECTORY / "dict/user_dict.csv"
    rows = [line.split(",") for line in source.read_text(encoding="utf-8").splitlines()]
    people = [row for row in rows if row[7] == "人名"]
    assert people
    for row in people:
        assert row[0] == row[4] == row[12]
        assert not any(char.isspace() for char in row[0])
        assert row[5:9] == ["名詞", "固有名詞", "人名", "一般"]
