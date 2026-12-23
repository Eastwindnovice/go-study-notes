# 值接收器
方法接收结构体的副本而非指针。使用 func (v Type) methodName() 语法。适用于方法不会修改接收者，或结构体体量较小的场景。可在值和指针上调用，Go 会自动进行解引用。

使用指针接收器有两个原因。第一个是为了让该方法能够修改其接收点所指向的值。第二点是避免在每个方法调用中复制值。例如，如果接收者为大型结构体，这可能会更高效。在这个示例中， Scale 和 Abs 都是具有接收者类型为 *Vertex 的方法，尽管 Abs 方法无需修改其接收者。一般来说，给定类型的所有方法都应具有值或指针接收者，而不应同时具备两者。
```
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func (v *Vertex) Scale(f float64) {
	v.X = v.X * f
	v.Y = v.Y * f
}

func (v *Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := &Vertex{3, 4}
	fmt.Printf("Before scaling: %+v, Abs: %v\n", v, v.Abs())
	v.Scale(5)
	fmt.Printf("After scaling: %+v, Abs: %v\n", v, v.Abs())
}
```