from analyze import create_tokenizer


def test_ohisama_is_a_proper_noun_from_the_shared_dictionary():
    words = create_tokenizer().tokenize("おひさま")
    assert len(words) == 1
    assert words[0].dictionary_id() == 1
    assert words[0].part_of_speech()[:2] == ("名詞", "固有名詞")
