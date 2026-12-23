# 方法与函数
方法是带有接收者参数的函数，在类型声明外部定义。它让类型具备类似对象的行为。函数是独立存在的，而方法归属于特定类型。方法可以采用值接收者或指针接收者，两者都可以接收参数并返回值。

Go 没有类。不过，你可以在类型上定义方法。方法是一个带有特殊接收者参数的函数。接收器会出现在其自身的参数列表中，位于 func 关键字与方法名之间。在此示例中， Abs 方法有一个类型为 Vertex 的接收者，名为 v 。
```
package main

import (
	"fmt"
	"math"
)

type Vertex struct {
	X, Y float64
}

func (v Vertex) Abs() float64 {
	return math.Sqrt(v.X*v.X + v.Y*v.Y)
}

func main() {
	v := Vertex{3, 4}
	fmt.Println(v.Abs())
}
```

