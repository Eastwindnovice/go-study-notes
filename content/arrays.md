# 数组
由相同类型元素组成的固定长度序列。长度是类型的组成部分，因此长度不同即为不同类型。声明时需指定长度，元素会初始化为零值。属于值类型（赋值/传参时会被复制）。由于灵活性更高，切片的使用更为普遍。是理解 Go 类型系统的基础。

类型 [n]T 是类型为 T 的 n 值的数组。表达式`var a [10]int`。将变量 a 声明为十个整数的数组。数组的长度是其类型的一部分，因此数组无法调整大小。这似乎有些局限，不过别担心；Go 语言提供了一种方便的方式来处理数组。
```
package main

import "fmt"

func main() {
	var a [2]string
	a[0] = "Hello"
	a[1] = "World"
	fmt.Println(a[0], a[1])
	fmt.Println(a)

	primes := [6]int{2, 3, 5, 7, 11, 13}
	fmt.Println(primes)
}

// output:
// Hello World
// [Hello World]
// [2 3 5 7 11 13]
```

