import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import sudachidict_core

import analyze


@pytest.fixture(scope="module")
def shared_tokenizer(tmp_path_factory):
    tmp_path = tmp_path_factory.mktemp("dictionary")
    source = analyze.SERVICE_DIRECTORY
    shutil.copy(source / "sudachi.json", tmp_path)
    output = tmp_path / "dict" / "user_dict.dic"
    output.parent.mkdir()
    system = Path(sudachidict_core.__file__).parent / "resources/system.dic"
    subprocess.run(
        [
            Path(sys.executable).with_name("sudachipy" + Path(sys.executable).suffix),
            "ubuild",
            "-s",
            system,
            "-o",
            output,
            source / "dict/user_dict.csv",
        ],
        check=True,
    )
    with pytest.MonkeyPatch.context() as patch:
        patch.setattr(analyze, "SERVICE_DIRECTORY", tmp_path)
        return analyze.create_tokenizer()


@pytest.mark.parametrize(
    "term", ["おひさま", "オンラインミート&グリート", "リアルミート&グリート", "ミート&グリート"]
)
def test_shared_dictionary_keeps_each_name_as_one_proper_noun(shared_tokenizer, term):
    words = shared_tokenizer.tokenize(term + "に参加")
    assert words[0].surface() == term
    assert words[0].dictionary_id() == 1
    assert words[0].part_of_speech()[:2] == ("名詞", "固有名詞")
