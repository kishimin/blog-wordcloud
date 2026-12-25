import shutil
import subprocess
import sys
from pathlib import Path

import sudachidict_core

import analyze


def test_ohisama_is_a_proper_noun_from_the_shared_dictionary(tmp_path, monkeypatch):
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
    monkeypatch.setattr(analyze, "SERVICE_DIRECTORY", tmp_path)
    words = analyze.create_tokenizer().tokenize("おひさま")
    assert len(words) == 1
    assert words[0].dictionary_id() == 1
    assert words[0].part_of_speech()[:2] == ("名詞", "固有名詞")
