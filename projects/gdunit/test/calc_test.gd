extends GdUnitTestSuite


func test_add() -> void:
	assert_int(Calc.add(1, 2)).is_equal(3)
