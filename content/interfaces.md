# 接口
定义接口时只需声明方法签名，无需提供具体实现。类型只要实现了接口要求的所有方法，就隐式满足该接口的约束。这一特性支持多态，实现了代码的松散耦合。空接口 interface{} 可以接收任意类型，它是 Go 类型系统与组合模式的基础。

Go 接口定义“能做什么”，类型只要实现了相应方法，就会自动满足这个接口。​例如，我们希望不同的动物都能发出声音：
```
package main

import "fmt"

// Speaker 定义了一个契约：需要有 Speak 方法，返回 string
type Speaker interface {
	Speak() string
}

type Dog struct{}

// Dog 实现了 Speak 方法，因此自动满足 Speaker 接口
func (d Dog) Speak() string {
	return "汪汪"
}

type Cat struct{}

// Cat 也实现了 Speak 方法，因此也自动满足 Speaker 接口
func (c Cat) Speak() string {
	return "喵喵"
}

// 只要传入的值满足 Speaker 接口，就可以调用这个函数
func makeSound(s Speaker) {
	fmt.Println(s.Speak())
}

func main() {
	makeSound(Dog{}) // 输出：汪汪
	makeSound(Cat{}) // 输出：喵喵
}
```
这里的关键是 Dog 和 Cat 没有显式声明自己实现了 Speaker。Go 会检查它们的方法：只要有签名匹配的 Speak() string，就可以作为 Speaker 使用。makeSound 也不需要知道传入的是狗还是猫，只关心它能否调用 Speak。以后增加其他动物时，只要实现这个方法，就可以复用 makeSound，这就是接口带来的多态和松耦合。还有空接口 interface{}。它没有要求任何方法，因此可以接收任意类型的值：
```
var value interface{}

value = 42
fmt.Println(value) // 42

value = "你好"
fmt.Println(value) // 你好
```
在现代 Go 中，any 是 interface{} 的别名，所以也可以写成 var value any。

## 接口基础
通过方法签名定义契约。类型只要实现了所需方法，就会自动满足接口要求。使用 `type InterfaceName interface{}` 语法进行声明。该特性支持多态，可实现灵活、易测试的代码，让代码依赖行为而非具体类型。

## 空接口
空接口 interface{} 可以容纳任意类型的值，因为所有类型都至少实现了零个方法。它在 Go 1.18 引入泛型之前被用于泛型编程，需要通过类型断言或类型分支来访问其底层值，常见于处理未知数据类型的 API 中。空接口仍适合用于事先不知道具体类型的数据，例如解析结构不固定的 JSON。

## 嵌入接口
通过组合现有接口创建新接口，提升代码的组合性与可复用性；嵌入的接口方法会自动被包含在内，可基于更简洁、单一职责的接口构建接口层级，支持以组合替代继承，实现模块化、可扩展的系统。接口嵌入就是把多个小接口组合成一个新接口。下面的例子将 Reader 和 Writer 组合成 ReadWriter：
```
package main

import "fmt"

// Reader 只要求具备读取能力
type Reader interface {
    // 这里存的是方法
	Read() string
}

// Writer 只要求具备写入能力
type Writer interface {
    // 这里存的是方法
	Write(data string)
}

// ReadWriter 嵌入两个接口，因此同时要求 Read 和 Write 方法
type ReadWriter interface {
	Reader
	Writer
}

type Document struct {
	content string
}

func (d *Document) Read() string {
	return d.content
}

func (d *Document) Write(data string) {
	d.content = data
}

// 这个函数只关心对象是否同时具备读写能力
func updateAndShow(rw ReadWriter) {
	rw.Write("Hello, Go!")
	fmt.Println(rw.Read())
}

func main() {
	doc := &Document{}
	updateAndShow(doc)
}
```
运行后输出：`Hello, Go!`。ReadWriter 嵌入了 Reader 和 Writer，因此包含两者要求的方法。*Document 实现了 Read 和 Write，就自动满足 ReadWriter，不需要显式声明“实现了该接口”。这样可以让小接口各自保持专一：只需要读取的函数可以接收 Reader，同时需要读写的函数则可以接收 ReadWriter。这就是文中所说的通过组合复用接口。

这里进行一个比较深入的讲解，关于上面的代码片段。接口类型（`ReadWriter`、`Reader`、`Writer`）本身**不是指针类型**；但是：**只要某个类型实现了接口要求的全部方法，这个类型的值（或者这个类型的指针）就可以赋值给这个接口变量**。在这段代码里：是 `*Document`（Document 的指针类型）实现了 `Reader`、`Writer`，自然也就实现了嵌入后的 `ReadWriter`。

**区分两件东西：方法接收器** 
```
func (d *Document) Read() string
func (d *Document) Write(data string)
```
接收器是 `*Document`：含义是：**只有 `Document` 的指针类型，拥有这两个方法**。`Document` 值类型（不是指针）没有这两个方法。

规则：如果方法是指针接收器：只有 `*T` 实现该接口；`T` 不实现。如果是值接收器：`T` 和 `*T` 都可以（指针会自动解引用调用）。

这里：`Read`、`Write` 都是 `*Document` 接收器。

所以：
- `var r Reader = &Document{}`  合法，`*Document` 实现 Reader
- `var r Reader = Document{}`  不合法，单纯 Document 值没有 Read 方法


**接口嵌入是什么效果**
```
type ReadWriter interface {
    Reader
    Writer
}
```
接口嵌入 ≠ 把变量合并，等价于：
```
type ReadWriter interface {
    Read() string
    Write(data string)
}
```
意思是：**想要满足 ReadWriter，必须同时拥有 Read 和 Write 两个方法**。既然 `*Document` 同时拥有这两个方法，那么 `*Document` 就实现了 `ReadWriter`。

**`updateAndShow(rw ReadWriter)` 里的 rw 是什么？**

`rw` 的静态类型是 `ReadWriter`（接口类型）。接口变量底层存两块信息：
1. 类型信息：当前存的是什么底层类型（这里是 `*Document`）
2. 值：底层的值（这里就是那个 Document 指针）

不是说 `rw` 本身是指针！
`rw` 是一个接口包装壳，壳里面装的内容，刚好是一个 `*Document` 指针。

```
doc := &Document{}
// doc 的类型是 *Document
updateAndShow(doc)
```
传参的时候：Go 校验 `*Document` 是否实现 `ReadWriter` → 是的，于是把这个指针放进接口变量 `rw` 里面。

**梳理整条调用链路**
1. `doc := &Document{}` → `doc` 变量类型：`*Document`（指针）
2. 传入 `updateAndShow(doc)`，形参 `rw ReadWriter`
   - Go 检查：`*Document` 是否具备 Read ()、Write ()？是
   - 把 `*Document` 打包进接口变量 `rw`
3. `rw.Write("Hello, Go!")`
   - 接口根据内部记录的类型，找到 `(*Document).Write` 方法执行
   - 拿到的接收器就是原来那个指针，修改同一个结构体内容
4. `rw.Read()` 同理

**容易混淆的对比**
- `var rw ReadWriter`：rw 是接口变量，可以装任何实现 ReadWriter 的东西（这里是 `*Document`）
- `var p *Document`：p 是结构体指针变量，不是接口
- `type ReadWriter interface { ... }`：只是方法契约，不规定里面必须放指针，只是在这个例子里，满足契约的刚好是指针类型

接口只是一份 “方法清单”，不限制里面一定是指针或者值；
你的 Read、Write 用了指针接收器，导致只有 `*Document` 满足这份清单；
所以你传 `&Document{}` 进去，这个指针被包装进接口变量 `rw` 中，函数就可以通过接口调用对应的指针方法。

## 类型断言
从接口中提取底层具体值。语法格式为：value.(Type)，或使用安全断言形式 value, ok := value.(Type)。若未使用带 ok 的形式且类型断言失败，会触发 panic。这是处理接口与空接口的必备操作。

类型断言提供了对接口值的底层具体值的访问。`t := i.(T)`。该声明断言接口值 i 持有具体类型 T ，并将底层 T 值赋给变量 t 。如果 i 不包含 T ，该语句将会引发恐慌。为了测试接口值是否持有特定类型，类型断言可以返回两个值：底层值以及一个布尔值，该布尔值表示该断言是否成功。`t, ok := i.(T)`。如果 i 持有 T ，那么 t 将成为底层值，且 ok 将为真。如果不是， ok 将为假，而 t 将是类型为 T 的零值，且不会发生恐慌。请注意该语法与从map中读取的语法之间的相似性。

```
package main

import "fmt"

func main() {
	var i interface{} = "hello"

	s := i.(string)
	fmt.Println(s)

	s, ok := i.(string)
	fmt.Println(s, ok)

	f, ok := i.(float64)
	fmt.Println(f, ok)

	f = i.(float64) // panic
	fmt.Println(f)
}
// outputs
// hello
// hello true
// 0 false
// panic: interface conversion: interface {} is string, not float64

// goroutine 1 [running]:
// main.main()
//  /tmp/sandbox1621001494/src/prog.go:17 +0x13f
```

## 类型切换
一种特殊形式的 switch 语句，它基于类型而非值进行操作。语法为：switch v := i.(type)。该语句可与接口配合使用，以确定其底层的具体类型。每个 case 子句指定要匹配的类型，是处理 interface{} 以及多态代码的关键。

类型切换是一种构造，允许多个类型断言串联。类型 switch 类似于普通的 switch 语句，但类型 switch 中的 case 指定的是类型（而非值），并且这些值与由给定接口值所持有的值的类型进行比较。
```
switch v := i.(type) {
case T:
    // here v has type T
case S:
    // here v has type S
default:
    // no match; here v has the same type as i
}
```

类型切换中的声明具有与类型断言 i.(T) 相同的语法，但具体类型 T 会被关键字 type 替换。这个 switch 语句用于测试接口值 i 是否持有一个类型为 T 或 S 的值。在 T 和 S 的每一种情况下，变量 v 的类型分别为 T 或 S ，并持有由 i 所持有的值。在默认情况（即没有匹配时），变量 v 具有与 i 相同的接口类型和值。

```
package main

import "fmt"

func do(i interface{}) {
	switch v := i.(type) {
	case int:
		fmt.Printf("Twice %v is %v\n", v, v*2)
	case string:
		fmt.Printf("%q is %v bytes long\n", v, len(v))
	default:
		fmt.Printf("I don't know about type %T!\n", v)
	}
}

func main() {
	do(21)
	do("hello")
	do(true)
}

// outputs
// Twice 21 is 42
// "hello" is 5 bytes long
// I don't know about type bool!
```



