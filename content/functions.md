# 函数
Go 语言中的一等公民。使用 func 关键字声明，支持参数和返回值。可以赋值给变量、作为参数传递、从其他函数中返回。支持多返回值、命名返回值以及可变参数。是模块化代码的基础构建单元。

函数可以接受零个或多个参数。在此示例中， add 接受两个类型为 int 的参数。请注意，类型位于变量名称之后。
```
package main

import "fmt"

func add(x int, y int) int {
	return x + y
}

func main() {
	fmt.Println(add(42, 13))
}
```

## 函数基础
使用 func 关键字声明的可复用代码块。支持参数、返回值、多返回值。属于一等公民——可赋值给变量、可作为参数传递。是组织代码逻辑的基础构建单元。

## 可变参数函数
可接受相同类型可变数量参数的函数。语法：func name(args ...Type)。在函数内部，参数会被当作切片处理。调用时可传入多个参数，也可配合 ... 操作符传入切片。在 fmt.Printf() 和 append() 这类函数中十分常见。

下面用一个求和函数，演示选中内容中的 Go 可变参数函数。
```
package main

import "fmt"

// numbers 可以接收任意数量的 int 参数
func sum(numbers ...int) int {
    total := 0
    for _, n := range numbers {
        total += n
    }
    return total
}

func main() {
    fmt.Println(sum())          // 0：不传参数
    fmt.Println(sum(10))        // 10：传一个参数
    fmt.Println(sum(10, 20, 30)) // 60：传多个参数
}
```

numbers ...int 表示接收零个或多个 int。在函数内部，numbers 的类型是 []int，所以可以像切片一样遍历。

传入已有的切片。
```
values := []int{10, 20, 30}

fmt.Println(sum(values...)) // 60
```
注意：这里要写 values...，不能直接写 sum(values)，因为函数接收的是若干个 int 参数。

与普通参数一起使用。
```
func greet(prefix string, names ...string) {
    for _, name := range names {
        fmt.Println(prefix, name)
    }
}

func main() {
    greet("你好，", "小明", "小红")
    // 你好， 小明
    // 你好， 小红
}
```
prefix 是普通参数，names 是可变参数。可变参数必须放在参数列表的最后。​

> 这边小小的补充一个数组和切片区别：**`[N]T`、`[...]T` 是数组类型**，长度是类型的一部分。   `var a [5]int`、`a := [...]int{1,2,3}` → 数组。切片是没有在[]中有数字或者...的

> **数组**
> * 长度属于类型：`[2]int` 和 `[3]int` 是完全不同两种类型
> * 值类型：赋值、传参时会完整拷贝全部元素，开销随长度变大
> * 长度不能改，没有追加 `append`

> **切片**
> * 类型只关心元素类型，不固定长度
> * 是引用视图（结构体：指针 + 长度 len + 容量 cap）
> * 赋值、传参拷贝的是这个切片头，不是底层数组；多个切片可以共享同一个底层数组
> * 支持 `append` 动态扩容


## 多返回值
Go 语言的函数可以返回多个值，这一特性通常用于同时返回结果与错误。语法格式为：func name() (Type1, Type2)。调用方可以接收所有返回值，也可以使用空白标识符 _ 来忽略不需要的返回值。这是 Go 语言中处理错误的惯用模式。

```
package main

import "fmt"

// 返回两个值：商和余数
func divide(a, b int) (int, int) {
    return a / b, a % b
}

func main() {
    quotient, remainder := divide(10, 3)
    fmt.Println(quotient, remainder) // 3 1

    quotient, _ = divide(10, 3) // 用 _ 忽略余数
    fmt.Println(quotient)       // 3
}
```
(int, int) 表示函数返回两个整数；调用时可以用 _ 忽略不需要的返回值。这个例子假设除数 b 不为零。

## 匿名函数
未声明名称的函数，也称为函数字面量或 lambda 表达式。可赋值给变量、作为参数传递，或立即执行。适用于简短操作、回调、goroutine 及闭包场景，可访问外层作用域变量，在事件处理程序和函数式编程模式中十分常用。

下面的例子将匿名函数赋值给变量，再通过变量调用它：
```
package main

import "fmt"

func main() {
    greeting := "你好"

    // 定义一个没有函数名的函数，并赋值给 sayHello
    sayHello := func(name string) {
        fmt.Println(greeting, name)
    }

    sayHello("小明") // 输出：你好 小明
    sayHello("小红") // 输出：你好 小红
}
```
这里的 func(name string) { ... } 就是匿名函数：它没有像 func sayHello(...) 那样声明函数名，而是作为一个值赋给了变量 sayHello。它还访问了外层的变量 greeting。当匿名函数引用外层变量时，就形成了一个闭包。

## 闭包
闭包是指能够捕获其所在外层作用域变量的函数，即使外层函数已执行返回，这些变量仍可被访问。它通过“闭包”外部变量的方式，实现专用函数、回调函数与状态维护，适用于事件处理、迭代器及函数编程场景，是编写灵活、可复用代码的重要特性。

Go 语言中的函数可以是闭包。闭包是一种函数值，它会引用函数体外部的变量。该函数可以访问这些被引用的变量并为其赋值；从这个意义上来说，该函数与这些变量是“绑定”的。例如， adder 函数返回一个闭包。每个闭包都绑定到其自身的 sum 变量。
```
package main

import "fmt"

func adder() func(int) int {
	sum := 0
	return func(x int) int {
		sum += x
		return sum
	}
}

func main() {
	pos, neg := adder(), adder()
	for i := 0; i < 10; i++ {
		fmt.Println(
			pos(i),
			neg(-2*i),
		)
	}
}
```

## 命名返回值
函数的返回参数可以被命名，并在函数内部当作变量使用，初始化为零值。不带参数的 return 语句会返回已命名参数的当前值。该特性可提升代码可读性、简化重构，但请谨慎使用。
```
package main

import "fmt"

// quotient 和 remainder 是有名字的返回值
func divide(a, b int) (quotient int, remainder int) {
    quotient = a / b
    remainder = a % b
    return // 返回 quotient 和 remainder 的当前值
}

func main() {
    q, r := divide(10, 3)
    fmt.Println(q, r) // 3 1
}
```
quotient 和 remainder 在函数内可以像普通变量一样使用，初始值都是 0。单独写 return 时，Go 会按照声明顺序返回它们的当前值；也可以明确写成 return quotient, remainder。这个例子假设除数 b 不为零。对于较长的函数，明确写出返回值通常更容易阅读。

## 按值调用
Go 在向函数传参时会创建值的副本，而非原始值的引用。这一规则适用于结构体、数组在内的所有类型。该特性虽能保障安全性，但处理大型数据时可能产生较高开销。如需引用语义，可使用指针、切片、映射。这一点对性能优化至关重要。

