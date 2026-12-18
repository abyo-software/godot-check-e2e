extends GutTest


func test_add() -> void:
	var s: Node = load("res://score.gd").new()
	assert_eq(s.add(2), 2)
	assert_eq(s.add(3), 5)
	s.free()
