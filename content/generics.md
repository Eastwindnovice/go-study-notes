# 泛型
该特性在 Go 1.18 中引入，允许函数和类型在保持类型安全的前提下适配不同数据类型，在不牺牲性能的前提下实现代码复用，需使用类型参数（方括号形式）与约束，可在保留强类型的同时减少代码重复。

## 为什么是泛型？
在 Go 1.18 中引入，用于在处理多种类型时避免代码重复。在泛型出现之前：按类型分别编写函数、空接口（失去类型安全）或代码生成。启用类型安全的、可复用的代码，并具备编译时检查功能。

## 泛型函数
编写能够处理多种类型的函数，使用方括号中的类型参数，例如 func FunctionName[T any](param T) T。启用可复用的算法，同时保持类型安全性。特别适用于不依赖于特定类型的工具函数和数据处理。

## 泛型类型/接口
创建可重用的数据结构与接口定义，使其能够处理多种类型。使用类型参数进行定义，例如 type Container[T any] struct { value T }。启用类型安全的容器、泛型切片、映射以及自定义结构，同时保留 Go 的强类型特性。下面的例子定义了一个泛型结构体 Box[T] 和泛型接口 Getter[T]。它们可以复用于不同类型，同时保持类型安全：
```
package main

import "fmt"

// Getter 是泛型接口：Get 方法返回类型 T。
type Getter[T any] interface {
	Get() T
}

// Box 是泛型结构体：可以存储任意类型的值。
type Box[T any] struct {
	value T
}

// Box[T] 实现了 Getter[T] 接口。
func (b Box[T]) Get() T {
	return b.value
}

func main() {
	var number Getter[int] = Box[int]{value: 42}
	var text Getter[string] = Box[string]{value: "Hello, Go"}

	fmt.Println(number.Get()) // 42
	fmt.Println(text.Get())   // Hello, Go
}
```
这里的 T 是类型参数，any 表示它可以是任意类型。Getter[int] 和 Getter[string] 分别要求 Get 方法返回 int 和 string，因此编译器能检查类型是否匹配。

### 详细解释一下any和interface{}
首先，any 与 interface{} 完全等价：any 是空接口 interface{} 的预声明类型别名。在我之前的例子里，Box[T any] 和 Box[T interface{}] 的含义完全一样。需要注意的是：**在泛型类型参数中，any 用作类型约束；在普通变量中，它表示变量的接口类型。**虽然写的是同一个类型，但它们在代码中扮演的角色不同。

#### any 和 interface{} 到底是什么关系？
Go 语言的预声明定义可以理解为：`type any = interface{}` 。注意这里的 = 这表示 类型别名，不是定义了一个全新的类型。因此，下面两种写法是完全等价的：
```
var a any = 123
var b interface{} = 123
```
这两种写法中的变量类型都是空接口类型。Go 1.18 引入 any，主要是提供一个更简洁的名字，特别适合用在泛型代码中。
空接口不要求类型实现任何方法，所以 所有类型都实现了空接口。例如，int、string、切片和自定义结构体都可以作为 any 使用。

#### 在泛型中：any 是类型约束
回到之前的代码：
```
type Box[T any] struct {
	value T
}
```
这里可以拆开理解：
* T：类型参数，代表将来使用 Box 时传入的某个类型。
* any：对 T 的约束，表示 T 可以是任意类型。
* value T：value 字段的类型是 T。

所以它等价于：
```
type Box[T interface{}] struct {
	value T
}
```
例如：
```
intBox := Box[int]{value: 42}
stringBox := Box[string]{value: "hello"}
```
在这两个例子中：
```
intBox.value    // 类型是 int
stringBox.value // 类型是 string
```
这里有一个关键区别：字段 value 的类型不是 any，而是具体传入的 T。例如，Box[int] 中的 value 是 int，不能随便存入字符串：
```
intBox := Box[int]{value: 42}

// 编译错误：不能将字符串赋给 int 类型的字段。
// intBox.value = "hello"
```
可以把 [T any] 理解为：声明一个类型参数 T，并允许它使用任意类型。同样，之前的泛型接口：
```
type Getter[T any] interface {
	Get() T
}
```
也等价于：
```
type Getter[T interface{}] interface {
	Get() T
}
```
其中 Getter[int] 要求 Get 方法返回 int；Getter[string] 则要求返回 string。

#### 作为普通接口类型：保存不同类型的值
在非泛型场景中，any 可以作为变量的类型：
```
package main

import "fmt"

func main() {
	var value any

	value = 100
	fmt.Println(value) // 100

	value = "hello"
	fmt.Println(value) // hello

	value = true
	fmt.Println(value) // true
}
```
这里 value 的静态类型始终是 any，但它在运行过程中可以持有不同类型的值。例如，赋值为 100 时，接口中保存的动态类型是 int；赋值为 "hello" 后，动态类型变为 string。

这与 Box[T] 有所不同：
```
var value any = 42

box := Box[int]{value: 42}
```
* value 的静态类型是 any，之后可以存入字符串。
* box.value 的静态类型是 int，不能存入字符串。

#### 作为函数参数：接收各种类型的值
当函数需要接收不同类型的数据时，可以使用 any：
```
package main

import "fmt"

func PrintValue(value any) {
	fmt.Printf("值：%v，实际类型：%T\n", value, value)
}

func main() {
	PrintValue(123)
	PrintValue("Go")
	PrintValue(true)
}
```
输出：
```
值：123，实际类型：int
值：Go，实际类型：string
值：true，实际类型：bool
```
这里 PrintValue 接收的是接口值，因此一个函数可以接收不同类型的实参。标准库中也有类似用法，例如 fmt.Println 可以接收多个不同类型的值。

#### 作为容器元素：存放不同类型的数据
any 还可以用在切片、映射或结构体中，让同一个容器保存不同类型的值：
```
package main

import "fmt"

func main() {
	values := []any{42, "Go", true}

	for _, value := range values {
		fmt.Printf("%v：%T\n", value, value)
	}

	user := map[string]any{
		"name":   "Alice",
		"age":    25,
		"active": true,
	}

	fmt.Println(user["name"]) // Alice
	fmt.Println(user["age"])  // 25
}
```
这里的 []any 是一个元素类型为 any 的切片；map[string]any 是一个值类型为 any 的映射。它们适合表达类型不固定的数据，比如处理结构不确定的 JSON。但如果数据结构固定，通常优先使用明确的结构体字段类型，这样编译器能帮你发现更多类型错误。但如果数据结构固定，通常优先使用明确的结构体字段类型，这样编译器能帮你发现更多类型错误。

一个常见误区：[]int 不能直接赋值给 []any。 即使每个 int 都可以赋值给 any，[]int 和 []any 仍然是不同的切片类型，需要逐个转换元素：
```
numbers := []int{1, 2, 3}
values := make([]any, len(numbers))

for i, number := range numbers {
	values[i] = number
}
```

#### 取出 any 中的具体类型
因为 any 本身不声明任何方法，编译器不能直接把它当成其中的具体类型操作：
```
var value any = 10

// 编译错误：value 的静态类型是 any，不能直接和整数相加。
// result := value + 5
```
如果你知道其中保存的是 int，可以使用类型断言：
```
value := any(10)

number, ok := value.(int)
if ok {
	fmt.Println(number + 5) // 15
}
```
value.(int) 尝试取出其中的 int：

* 如果动态类型是 int，ok 为 true。
* 否则，ok 为 false，number 得到 int 的零值 0。

也可以使用类型断言 number := value.(int)，但如果断言失败，程序会发生 panic。不确定类型时，通常使用带 ok 的形式更安全。需要处理多种类型时，可以使用类型分支：
```
func Describe(value any) {
	switch v := value.(type) {
	case int:
		fmt.Println("整数：", v+1)
	case string:
		fmt.Println("字符串长度：", len(v))
	case bool:
		fmt.Println("布尔值：", v)
	default:
		fmt.Printf("其他类型：%T\n", v)
	}
}
```

#### any 作为泛型约束时，也不是“什么操作都能做
虽然 [T any] 允许传入任意类型，但正因为它可能是任意类型，泛型代码只能使用对所有允许类型都成立的操作。例如：
```
func Add[T any](a, b T) T {
	// 编译错误：并不是所有类型都支持 +。
	// return a + b
}
```
int 和 string 支持 +，但切片和结构体不一定支持。因此，编译器不能允许对约束为 any 的 T 直接使用 +。应该给 T 设置更具体的约束，例如：
```
type Addable interface {
	~int | ~int64 | ~float64 | ~string
}

func Add[T Addable](a, b T) T {
	return a + b
}

func main() {
	fmt.Println(Add(1, 2))         // 3
	fmt.Println(Add("Go", "语言")) // Go语言
}
```
这里约束只允许列出的底层类型，而这些类型都支持 +。其中 ~int 等写法还允许底层类型为对应类型的自定义类型。类似地，如果需要用 == 比较类型参数，可以考虑使用 comparable 约束。结合你之前问过的可比较类型，有个细节值得注意：接口值本身可以参与比较，但如果其中的动态值不可比较，运行时比较会发生 panic。因此，允许使用 == 不意味着所有接口值的比较都一定安全。

> 补充：`~T` 是 Go 泛型里的**近似类型（type approximation）**。

> `int`：只允许类型字面就是 `int` 

> `~int`：允许**底层类型（underlying type）是 int** 的所有类型，包括自定义类型

对比例子
```
type MyInt int

func f[T int](v T) {}
func g[T ~int](v T) {}

func main() {
    f(10)        // ✔
    var m MyInt = 20
    f(m)         // × MyInt ≠ int
    g(m)         // ✔ 底层类型是 int，~int 放行
}
```

#### 容易忽略的两个细节
any 的零值是 nil，但“装着空指针的接口”不等于 nil。
```
var value any
fmt.Println(value == nil) // true

var p *int = nil
value = p

fmt.Println(value == nil) // false
```
第二次比较为 false，因为 value 虽然持有一个值为 nil 的指针，但接口中仍有动态类型 *int。只有接口的动态类型和值都为空时，接口本身才等于 nil。

any 是预声明标识符，不是关键字。理论上可以在局部作用域中声明同名标识符，遮蔽原来的 any；但这样容易引起误解，实际开发中应避免。最重要的是区分你这次问到的两种位置：var x any 让 x 成为接口值；[T any] 则是允许类型参数 T 使用任意类型。 两处的 any 都是同一个 interface{} 别名，但 T 不会因此自动变成接口类型。

## 类型约束
指定哪些类型可以作为泛型类型的参数。这些类型通过带有方法签名或类型集合的接口来定义。常见的约束包括 any 、 comparable 以及自定义约束。支持编写能够安全处理类型参数的泛型代码。

## 类型推断
使编译器能够根据函数参数或上下文自动确定泛型类型参数。在保持类型安全性的同时，减少了显式类型指定的需求。通过消除冗余的类型指定，使泛型函数更简洁、更易读。

## 为你的代码创建一个文件夹
首先，为你要编写的代码创建一个文件夹。比如现在这个内容是关于泛型的，就叫做generics文件夹，然后存放到当前目录下面，然后使用`go mod init 自定义模块路径` 创建属于自己的go.mod文件，注意自定义模块路径的创建需要符合你的需求，想知道自己需求对应什么模块路径设置，请看：`https://go.dev/doc/modules/managing-dependencies` 。如下图所示：
![generics-path](images/generics-path.png)

## 添加非通用函数
在这一步中，你将添加两个函数，这两个函数分别将map中的数值相加并返回总和。你声明了两个函数而不是一个，因为你处理的是两种不同类型的映射：一种存储 int64 值的映射，另一种存储 float64 值的映射。

### 编写代码
使用文本编辑器，在 generics 目录下创建一个名为 main.go 的文件。你将在该文件中编写你的 Go 代码。

将以下包声明粘贴到 main.go 文件的顶部。
`package main`

独立程序（与库相对）始终位于包 main 中。

在包声明下方粘贴以下两个函数声明。
```
// SumInts adds together the values of m.
func SumInts(m map[string]int64) int64 {
    var s int64
    for _, v := range m {
        s += v
    }
    return s
}

// SumFloats adds together the values of m.
func SumFloats(m map[string]float64) float64 {
    var s float64
    for _, v := range m {
        s += v
    }
    return s
}
```
在此代码中，你将：声明两个函数，用于将地图的值相加并返回该和。
* SumFloats 将 string 的map转换为 float64 值。
* SumInts 将 string 的map转换为 int64 值。

在 main.go 的顶部，package声明下方粘贴以下 main 函数，用于初始化这两个映射，并在调用前一步中声明的函数时将其作为参数使用。
在此代码中，你将：
* 初始化一个 float64 值的映射和一个 int64 值的映射，每个都包含两个条目。
* 调用之前声明的这两个函数，以获取每个映射的值之和。
* 打印结果。

在 main.go 的顶部附近，就在包声明下方，导入你需要用来支持你刚刚编写的代码的那一个包。第一行代码应该如下所示：
```
package main

import "fmt"
```

保存 main.go。

### 运行代码
从包含 main.go 的目录中的命令行中运行代码。`go run .` 使用泛型，你可以在这里只写一个函数，而不是两个。接下来，你将添加一个针对包含整数或浮点数值的映射的单一泛型函数。

## 添加一个通用函数来处理多种类型
在本节中，你将添加一个通用的函数，该函数可以接收包含整数或浮点数值的映射，从而实际上用一个函数替换了你刚刚写的两个函数。

为了支持这两种类型的值，该单一函数需要有一种方式来声明其所支持的类型。另一方面，调用代码则需要一种方式来指定其是否调用的是整数或浮点数map。

为了支持这一点，你将编写一个函数，该函数在普通函数参数之外还声明类型参数。这些类型参数使该函数具有泛型性，使其能够处理不同类型的参数。你将使用类型参数和普通的函数参数来调用该函数。

每个类型参数都有一个类型约束，它充当该类型参数的一种元类型。每个类型约束指定了调用代码可用于相应类型参数的允许类型参数。

虽然类型参数的约束通常代表一组类型，但在编译时，类型参数指代的是单一类型——即被调用代码作为类型参数提供的类型。如果类型参数的类型不符合类型参数的约束要求，那么代码将无法编译。

请记住，类型参数必须支持泛型代码对其执行的所有操作。例如，如果该函数代码试图对约束包含数值类型的类型参数执行 string 操作（如索引操作），那么代码将无法编译。

在你即将编写的代码中，你将使用一种允许整数或浮点数类型的约束。

### 编写代码
在您之前添加的两个函数下方，粘贴以下通用函数。
```
// SumIntsOrFloats sums the values of map m. It supports both int64 and float64
// as types for map values.
func SumIntsOrFloats[K comparable, V int64 | float64](m map[K]V) V {
    var s V
    for _, v := range m {
        s += v
    }
    return s
}
```
在此代码中，你将：
* 声明一个带有两个类型参数（位于方括号内）的 SumIntsOrFloats 函数，参数为 K 和 V ，以及一个使用这些类型参数的参数 m ，其类型为 map[K]V 。该函数返回类型为 V 的值。
* 为 K 类型参数指定类型约束 comparable 。 comparable 约束专门用于此类情况，在 Go 中已被预先声明。它允许任何类型，其值可作为比较运算符 == 和 != 的操作数使用。Go 要求映射键是可比较的。因此，将 K 声明为 comparable 是必要的，以便您可以将 K 用作映射变量中的键。它还确保调用代码使用适用于映射键的类型。
* 为 V 类型参数指定一个约束条件，该约束条件是两种类型的联合： int64 和 float64 。使用 | 指定这两种类型的联合，这意味着该约束条件允许任一类型。这两种类型都将被编译器允许作为调用代码中的参数。
* 指定 m 参数类型为 map[K]V ，其中 K 和 V 是已为类型参数所指定的类型。请注意，我们知道 map[K]V 是有效的映射类型，因为 K 是可比较类型。如果我们没有声明 K 为可比较的，编译器将会拒绝对 map[K]V 的引用。

在 main.go 文件中，在你已有的代码下方粘贴以下代码。
```
fmt.Printf("Generic Sums: %v and %v\n",
    SumIntsOrFloats[string, int64](ints),
    SumIntsOrFloats[string, float64](floats))
```
在此代码中，你将：
* 调用你刚刚声明的通用函数，传入你创建的每一个映射。
* 指定类型参数——即方括号内的类型名称——以便明确应替换你所调用函数的类型参数的类型。
* 在函数调用中，你通常可以省略类型参数。Go 通常可以从你的代码中推断出它们。
* 打印该函数返回的求和结果。

### 运行代码
从包含 main.go 的目录中的命令行中运行代码。`go run .` 查看终端结果。为了运行你的代码，在每次调用中，编译器都会用该调用中指定的具体类型替换类型参数。

在调用你编写的泛型函数时，你指定了类型参数，这些参数告诉编译器应使用哪些类型来替代函数的类型参数。正如下一节中将看到的那样，在许多情况下，你可以省略这些类型参数，因为编译器可以自行推断它们。

## 调用泛型函数时移除类型参数
在本节中，你将添加对通用函数调用的修改版本，对调用代码进行小幅调整以简化代码。你将移除类型参数，因为在此情况下它们并非必需。

当 Go 编译器能够推断出你想要使用的类型时，在调用代码中可以省略类型参数。编译器会根据函数参数的类型来推断类型参数。

请注意，这并不总是可行。例如，如果你需要调用一个没有参数的通用函数，那么就需要在函数调用中包含类型参数。

### 编写代码
在 main.go 文件中，在你已有的代码下方粘贴以下代码。
```
fmt.Printf("Generic Sums, type parameters inferred: %v and %v\n",
    SumIntsOrFloats(ints),
    SumIntsOrFloats(floats))
```
在此代码中，你将：
* 调用通用函数，省略类型参数。

### 运行代码
从包含 main.go 的目录中的命令行中运行代码。使用`go run .`

接下来，你将进一步简化该函数，通过将整数和浮点数的并运算封装为一个可重复使用的类型约束，例如来自其他代码中的约束。

## 声明类型约束
在最后这一节中，你将把之前定义的约束移至其独立的界面中，以便能在多个地方重复使用它。以这种方式声明约束有助于简化代码，例如在约束较为复杂时。

你**将类型约束声明为接口。** 该约束允许任何实现该接口的类型。例如，如果你声明一个包含三个方法的类型约束接口，那么将其与泛型函数中的类型参数一起使用；调用该函数所使用的类型参数必须具备所有这些方法。

约束接口也可以指代特定类型，正如您在本节中将会看到的。

### 编写代码
就在 main 上方，紧接在导入语句之后，粘贴以下代码以声明类型约束。
```
type Number interface {
    int64 | float64
}
```
在此代码中，你将：
* 声明 Number 接口类型，用作类型约束。
* 在接口内声明 int64 和 float64 的联合。
* 本质上，你是将联合体从函数声明中移到了一个新的类型约束中。这样一来，当你想要将类型参数限定为 int64 或 float64 时，就可以使用这个 Number 类型约束，而不是手动写出 int64 | float64 。

在你已有的函数下方粘贴以下通用 SumNumbers 函数。
```
// SumNumbers sums the values of map m. It supports both integers
// and floats as map values.
func SumNumbers[K comparable, V Number](m map[K]V) V {
    var s V
    for _, v := range m {
        s += v
    }
    return s
}
```
在此代码中，你将：
* 声明一个泛型函数，其逻辑与之前声明的泛型函数相同，但将新的接口类型作为类型约束，而不是联合类型。和之前一样，使用类型参数来表示参数和返回类型的类型。

在 main.go 文件中，在你已有的代码下方粘贴以下代码。
```
fmt.Printf("Generic Sums with Constraint: %v and %v\n",
    SumNumbers(ints),
    SumNumbers(floats))
```
在此代码中，你将：
* 对每个映射调用 SumNumbers ，打印每个映射值的总和。
* 如同前一节所述，在对泛型函数的调用中，你可以省略类型参数（方括号中的类型名称）。Go 编译器可以从其他参数中推断出类型参数。

### 运行代码
从包含 main.go 的目录中的命令行中运行代码。使用`go run .` 命令。

## 结论
你刚刚完成了go语言当中的泛型操作。

[Go Tour](https://go.dev/tour/) 是对 Go 基础知识的绝佳循序渐进介绍。

您可以在[《Effective Go》](https://go.dev/doc/effective_go)和[《How to write Go code》](https://go.dev/doc/code)中找到有用的 Go 最佳实践。

> 上述过程当中的完整代码链接在文件夹generics文件夹模块中：https://github.com/Eastwindnovice/go-study-notes-learning-code



