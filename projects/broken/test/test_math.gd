extends GutTest


func test_adds() -> void:
	assert_eq(1 + 1, 2)


func test_fails_on_purpose() -> void:
	assert_eq(1 + 1, 3, "this test fails on purpose")
