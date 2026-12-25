"""Run with: python3 -m unittest discover tests"""
import copy
import json
import unittest

from check_data import ROOT, check

SAMPLE = json.loads((ROOT / "tests/sample-plants.json").read_text(encoding="utf-8"))


class CheckData(unittest.TestCase):
    def setUp(self):
        self.data = copy.deepcopy(SAMPLE)
        self.plant = self.data["plants"][0]

    def assert_problem(self, text):
        self.assertTrue(any(text in p for p in check(self.data)), check(self.data))

    def test_sample_is_valid(self):
        self.assertEqual(check(self.data), [])

    def test_sourced_without_source(self):
        self.plant["bloom"]["sourceIds"] = []
        self.assert_problem("lists no source")

    def test_unlisted_source(self):
        self.plant["bloom"]["sourceIds"] = ["nope"]
        self.assert_problem("unlisted source")

    def test_unknown_with_value(self):
        self.plant["heightCm"] = {"value": 40, "status": "unknown", "sourceIds": []}
        self.assert_problem("unknown but has a value")

    def test_bad_date(self):
        self.plant["bloom"]["value"][0]["start"] = "13-late"
        self.assert_problem("bad start date")

    def test_duplicate_id(self):
        self.data["plants"][1]["id"] = self.plant["id"]
        self.assert_problem("duplicate id")

    def test_missing_artwork(self):
        self.plant["art"]["symbol"] = "art/none.svg"
        self.assert_problem("missing artwork")


if __name__ == "__main__":
    unittest.main()
